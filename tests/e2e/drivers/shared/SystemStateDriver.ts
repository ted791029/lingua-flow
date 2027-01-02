import { expect } from '@playwright/test'
import { clearUserData, restoreInterfaceTexts } from '../../support/db'
import { control } from '../../support/control'
import { api } from './ApiClient'
import { ensureTranslation } from './entries'
import { localDateTime } from './testClock'
import { openVideo, videoPageOf, UI_TIMEOUT_MS } from './VideoDriver'
import { BUILT_IN_TRANSLATIONS } from './interfaceTranslations'
import { resetShadowingFakes } from './PluginControl'
import { writeSwitch } from '../modules/字幕/SwitchDriver'
import { loadVideoByTitle } from '../../support/fakeYoutube'
import type { World } from './World'

// 預設值來源：specs/truth/features/frontend 各 feature 起點句上方的 `# 預設值：` 註解。
const DEFAULT_NATIVE_LANGUAGE = 'zh-Hant'
const DEFAULT_LEARNING_LANGUAGE = 'en'
const DEFAULT_VIDEO_TITLE = 'Morning Talk'

async function putOk(path: string, body: unknown): Promise<void> {
  const result = await api.put(path, body)
  if (result.status !== 200) {
    throw new Error(`建立起點時 PUT ${path} 回應 ${result.status}`)
  }
}

interface ServiceSetup {
  /** 母語；false 為尚未設定母語。 */
  readonly native?: boolean
  /** 當前學習語言；false 為尚未選擇學習語言。 */
  readonly learning?: boolean
}

/** 清空使用者資料、還原介面翻譯、重設假服務，再以 API 建立設定。 */
async function prepareService(setup: ServiceSetup = {}): Promise<void> {
  await clearUserData()
  await restoreInterfaceTexts(BUILT_IN_TRANSLATIONS)
  await control.resetClaude()
  await control.setClaudeMode('success')
  await control.startService()
  await control.setServiceDelay(0)
  await control.setInterfaceTextsFault({ kind: 'none' })
  await control.setTranscriptionFault(false)
  await control.clearRelayRequests()
  if (setup.native !== false) {
    await putOk('/api/settings/native-language', {
      nativeLanguage: DEFAULT_NATIVE_LANGUAGE,
    })
  }
  if (setup.learning !== false) {
    await putOk('/api/settings/learning-language', {
      learningLanguage: DEFAULT_LEARNING_LANGUAGE,
    })
  }
}

/** 「已有單字」的單字庫（設定 feature 的 `# 預設值：` 註解）；加入的語言必須是當前學習語言，所以先加日文再回到英文。 */
async function addVocabulary(world: World): Promise<void> {
  const add = async (
    text: string,
    type: string,
    language: string,
    status: string,
    original: string,
    translation: string,
  ) => {
    const result = await api.post('/api/vocabulary', {
      text,
      type,
      language,
      status,
      example: { original },
      now: localDateTime(world.testNow),
    })
    if (result.status !== 201) {
      throw new Error(`建立起點時加入 ${text} 回應 ${result.status}`)
    }
    await ensureTranslation(text, translation)
  }
  await putOk('/api/settings/learning-language', { learningLanguage: 'ja' })
  await add(
    '行きました',
    'word',
    'ja',
    'memorizing',
    '映画を見に行きました。',
    '去',
  )
  await putOk('/api/settings/learning-language', {
    learningLanguage: DEFAULT_LEARNING_LANGUAGE,
  })
  await add(
    'home',
    'word',
    'en',
    'mastered',
    'So long story short, we stayed home.',
    '家',
  )
  await add(
    'call it a day',
    'phrase',
    'en',
    'memorizing',
    "Let's call it a day.",
    '今天到此為止',
  )
  await add(
    'apple',
    'word',
    'en',
    'memorizing',
    'I ate an apple this morning.',
    '蘋果',
  )
}

/** 設定完成：不寫入開關，先開啟一次假 YouTube 頁面讓插件取得一次設定，再前往空白頁。 */
async function settleSettings(world: World): Promise<void> {
  const requestsBefore = await control.relayRequestCount()
  await openVideo(world, DEFAULT_VIDEO_TITLE)
  await expect
    .poll(() => control.relayRequestCount(), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(requestsBefore)
  await videoPageOf(world).goto('about:blank')
}

/** 觀看英文影片：開關為開啟，開啟影片從頭播放。 */
async function watchEnglishVideo(world: World): Promise<void> {
  await world.youtube.install(world.browser.context, [
    loadVideoByTitle(DEFAULT_VIDEO_TITLE),
  ])
  await writeSwitch(world, true)
  await openVideo(world, DEFAULT_VIDEO_TITLE)
  await resetShadowingFakes(videoPageOf(world))
  await expect(videoPageOf(world).getByTestId('ext-subtitle')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

export async function setUpState(world: World, state: string): Promise<void> {
  const setup: ServiceSetup =
    state === '尚未選擇學習語言'
      ? { learning: false }
      : state === '尚未設定母語'
        ? { native: false }
        : {}
  await prepareService(setup)
  if (state === '已有單字') {
    await addVocabulary(world)
  }
  await world.launch()
  switch (state) {
    case '設定完成':
      await settleSettings(world)
      break
    case '已有單字':
      // 停在空白頁：不開啟影片，停在複習的時間不會計入看影片的時間
      await writeSwitch(world, true)
      break
    case '觀看英文影片':
    case '尚未選擇學習語言':
    case '尚未設定母語':
      await watchEnglishVideo(world)
      break
    default:
      throw new Error(`尚未支援的前置狀態：${state}`)
  }
}
