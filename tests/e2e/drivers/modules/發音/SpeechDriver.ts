// 語音清單、按下發音與念了什麼的斷言（frontend/dsl.md 模組「發音」）。
import { expect, type Page } from '@playwright/test'
import {
  configureFakeSpeech,
  DEFAULT_SPEECH,
  realNow,
  speechRecords,
  type FakeSpeechConfig,
  type FakeVoice,
  type SpeechRecord,
} from '../../../support/fakeSpeech'
import { twoFrames } from '../../../support/pageTiming'
import { captureUi } from '../../../support/uiCapture'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import {
  configurePluginSpeech,
  pluginSpeechNow,
  pluginSpeechRecords,
} from '../../shared/PluginControl'
import { captionState, videoPageOf } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { reviewNext, textOf } from '../複習/ReviewPage'

/** 開始念失敗的時限（20261225-153844/UI-02「發音失敗」），再多留畫面更新的時間。 */
const SPEECH_ERROR_TIMEOUT_MS = 8_000
/** 語音清單的判定時限。 */
const VOICES_TIMEOUT_MS = 3_000

async function configure(
  world: World,
  change: Partial<FakeSpeechConfig>,
): Promise<void> {
  world.speech = { ...world.speech, ...change }
  await configureFakeSpeech(world.browser.context, world.speech)
  const video = world.videoPage
  if (
    video !== undefined &&
    !video.isClosed() &&
    video.url().startsWith('https://www.youtube.com/')
  ) {
    await configurePluginSpeech(video, world.speech)
  }
}

/** 語音的語言與地區（frontend/dsl.md「假的發音」）。 */
const VOICE_LANGS: Readonly<Record<string, string>> = {
  '英文（美國）': 'en-US',
  '英文（英國）': 'en-GB',
  英文: 'en-US',
  日文: 'ja-JP',
  法文: 'fr-FR',
}

export interface VoiceRow {
  readonly name: string
  readonly language: string
  readonly kind: string
}

function fakeVoiceOf(row: VoiceRow, isDefault: boolean): FakeVoice {
  const lang = VOICE_LANGS[row.language]
  if (lang === undefined || !['本機語音', '線上語音'].includes(row.kind)) {
    throw new Error(`無法建立語音：${row.name}、${row.language}、${row.kind}`)
  }
  return { name: row.name, lang, local: row.kind === '本機語音', isDefault }
}

/** 語音清單換成表格的語音，第一個是預設。 */
export function useVoices(
  world: World,
  rows: readonly VoiceRow[],
): Promise<void> {
  return configure(world, {
    voices: rows.map((row, index) => fakeVoiceOf(row, index === 0)),
  })
}

export function removeVoice(world: World, name: string): Promise<void> {
  const voices = world.speech.voices.filter((voice) => voice.name !== name)
  if (voices.length === world.speech.voices.length) {
    throw new Error(`語音清單沒有 ${name}`)
  }
  return configure(world, { voices })
}

/** 加裝的語音到重新開啟瀏覽器時才加入清單。 */
export function installVoices(world: World, rows: readonly VoiceRow[]): void {
  world.pendingVoices = [
    ...world.pendingVoices,
    ...rows.map((row) => fakeVoiceOf(row, false)),
  ]
}

function voiceOf(language: string, local: boolean): FakeVoice {
  const lang = DEFAULT_SPEECH.voices.find(
    (voice) => voice.lang.split('-')[0] === languageTag(language),
  )?.lang
  return { lang: lang ?? languageTag(language), local, isDefault: false }
}

export function useLocalVoice(world: World, language: string): Promise<void> {
  return configure(world, { voices: [voiceOf(language, true)] })
}

export function useOnlineVoice(world: World, language: string): Promise<void> {
  return configure(world, { voices: [voiceOf(language, false)] })
}

/** 線上語音排在前面並是預設。 */
export function useBothVoices(world: World, language: string): Promise<void> {
  return configure(world, {
    voices: [
      { ...voiceOf(language, false), isDefault: true },
      voiceOf(language, true),
    ],
  })
}

export function useNoVoice(world: World, language: string): Promise<void> {
  const other = languageTag(language) === 'en' ? '日文' : '英文'
  return configure(world, { voices: [voiceOf(other, true)] })
}

export function setSpeechDuration(world: World, seconds: number) {
  return configure(world, { durationMs: seconds * 1000 })
}

export function cutOnlineSpeech(world: World): Promise<void> {
  return configure(world, { offline: true, onlineSilent: true })
}

export function silenceOnlineSpeech(world: World): Promise<void> {
  return configure(world, { onlineSilent: true })
}

/** 按發音（按鈕或按鍵）之前記下已有的筆數與時間。 */
export async function markSpeech(world: World, page: Page): Promise<void> {
  const count = (await speechRecords(page)).length
  world.speakMark = { count, clickedAt: await realNow(page) }
}

export async function pressSpeak(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await markSpeech(world, page)
  await page.getByTestId('web-review-speak').click()
  await twoFrames(page)
}

/** 插件的影片分頁沒有網站分頁保留的真實畫面更新函式。 */
export function videoFrames(page: Page): Promise<void> {
  return page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
}

/** 發音的分頁：最近一次按下發音的分頁，發音的斷言只讀它的紀錄。 */
async function speakingTab(world: World) {
  const video = world.speakMark?.tab === 'video'
  const page = video ? videoPageOf(world) : await websitePageOf(world)
  return {
    video,
    page,
    read: () => (video ? pluginSpeechRecords(page) : speechRecords(page)),
    frames: () => (video ? videoFrames(page) : twoFrames(page)),
    errorTestId: video ? 'ext-panel-speak-error' : 'web-review-speak-error',
  }
}

/** 按解釋面板的發音；之後的發音斷言讀影片分頁的紀錄。 */
export async function pressPanelSpeak(world: World): Promise<void> {
  const page = videoPageOf(world)
  const count = (await pluginSpeechRecords(page)).length
  const clickedAt = await pluginSpeechNow(page)
  world.speakMark = { count, clickedAt, tab: 'video' }
  await page.getByTestId('ext-panel-speak').click()
  await videoFrames(page)
}

/** 發音的分頁最後一筆紀錄以這個名稱的語音念出文字。 */
export async function assertSpokenWithVoice(
  world: World,
  voice: string,
  text: string,
): Promise<void> {
  const mark = world.speakMark
  if (mark === undefined) {
    throw new Error('斷言念出的內容之前沒有按過發音')
  }
  const { video, page, read } = await speakingTab(world)
  const records = await recordsWhen(read, startedLast)
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(last.voice?.name).toBe(voice)
  expect(records.length).toBe(mark.count + 1)
  if (video) {
    await expect(page.getByTestId('ext-panel-selected')).toHaveText(text)
  } else {
    expect((await reviewNext(world)).nextCard?.entry.text).toBe(text)
  }
}

/** 等到第 `index` 筆紀錄符合條件後回傳全部紀錄。 */
async function recordsWhen(
  read: () => Promise<SpeechRecord[]>,
  ready: (records: SpeechRecord[]) => boolean,
): Promise<SpeechRecord[]> {
  await expect
    .poll(async () => ready(await read()), {
      timeout: SPEECH_ERROR_TIMEOUT_MS,
    })
    .toBe(true)
  return read()
}

const startedLast = (records: SpeechRecord[]) =>
  records.at(-1)?.startedAt != null

const primary = (tag: string) => tag.split('-')[0]

export async function assertSpoken(
  world: World,
  language: string,
  text: string,
): Promise<void> {
  const mark = world.speakMark
  if (mark === undefined) {
    throw new Error('斷言念出的內容之前沒有按過發音')
  }
  const { video, page, read } = await speakingTab(world)
  const records = await recordsWhen(read, startedLast)
  const last = records.at(-1) as SpeechRecord
  const tag = languageTag(language)
  expect(last.text).toBe(text)
  expect(primary(last.lang)).toBe(tag)
  expect(primary(last.voice?.lang ?? '')).toBe(tag)
  expect(records.length).toBe(mark.count + 1)
  if (video) {
    await expect(page.getByTestId('ext-panel-selected')).toHaveText(text)
    expect(primary((await captionState(page)).language)).toBe(tag)
    return
  }
  expect((await api.settings()).learningLanguage).toBe(tag)
  expect((await reviewNext(world)).nextCard?.entry.text).toBe(text)
}

export async function assertSpokenByLocal(
  world: World,
  language: string,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(() => speechRecords(page), startedLast)
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(last.voice?.local).toBe(true)
  expect(primary(last.voice?.lang ?? '')).toBe(languageTag(language))
  expect(records.every((record) => record.voice?.local === true)).toBe(true)
}

export async function assertNothingSpoken(world: World): Promise<void> {
  // 已開啟的網站分頁與影片分頁都要沒有紀錄
  const website = world.websitePage
  const video = world.videoPage
  const opened = website ?? video
  if (opened === undefined) {
    throw new Error('沒有已開啟的分頁可以檢查發音')
  }
  await opened.waitForTimeout(1_000)
  if (website !== undefined && !website.isClosed()) {
    expect(await speechRecords(website)).toEqual([])
  }
  if (video !== undefined && !video.isClosed()) {
    expect(await pluginSpeechRecords(video)).toEqual([])
  }
}

export async function assertNothingMoreSpoken(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.waitForTimeout(1_000)
  expect((await speechRecords(page)).length).toBe(1)
}

export async function assertRestarted(
  world: World,
  text: string,
): Promise<void> {
  const { page, read, errorTestId } = await speakingTab(world)
  const records = await recordsWhen(
    read,
    (all) => all.length === 2 && startedLast(all),
  )
  const [first, second] = records as [SpeechRecord, SpeechRecord]
  expect([first.text, second.text]).toEqual([text, text])
  expect(first.endedAt).toBeNull()
  expect(first.cancelledAt).not.toBeNull()
  expect(first.cancelledAt as number).toBeLessThanOrEqual(
    second.startedAt as number,
  )
  expect(second.cancelledAt).toBeNull()
  expect(second.endedAt).toBeNull()
  await expect(page.getByTestId(errorTestId)).toHaveCount(0)
}

export async function assertStopped(world: World, text: string): Promise<void> {
  const { read, frames } = await speakingTab(world)
  const records = await recordsWhen(
    read,
    (all) => all.at(-1)?.cancelledAt != null,
  )
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(last.startedAt).not.toBeNull()
  expect(last.endedAt).toBeNull()
  await frames()
  expect((await read()).length).toBe(records.length)
}

export async function assertSpeechUnavailable(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const button = page.getByTestId('web-review-speak')
  await expect(button).toBeVisible()
  await expect(button).toHaveAttribute('aria-disabled', 'true', {
    timeout: VOICES_TIMEOUT_MS,
  })
  const why = page.getByTestId('web-review-speak-unavailable')
  const language = (await api.settings()).learningLanguage
  const name = { en: '英文', ja: '日文', fr: '法文', ko: '韓文' }[
    language ?? ''
  ]
  await expect(why).toHaveText(
    textOf('common.speech.unavailable', { language: name ?? '' }),
  )
  const id = await why.getAttribute('id')
  await expect(button).toHaveAttribute('aria-describedby', id ?? '')
  // aria-disabled 的按鈕 Playwright 視為停用，以 force 模擬使用者仍然點下去
  await button.click({ force: true })
  await page.keyboard.press('p')
  await twoFrames(page)
  expect(await speechRecords(page)).toEqual([])
}

export async function assertSpeechFailed(
  world: World,
  reason: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const error = page.getByTestId('web-review-speak-error')
  await expect(error).toBeVisible({ timeout: SPEECH_ERROR_TIMEOUT_MS })
  const language = (await api.settings()).learningLanguage
  const name = { en: '英文', ja: '日文', fr: '法文', ko: '韓文' }[
    language ?? ''
  ]
  const code = reason.includes('網路')
    ? 'common.speech.offline'
    : 'common.speech.failed'
  await expect(error).toHaveText(textOf(code, { language: name ?? '' }))
  await expect(error).toContainText(reason)
  expect((await error.textContent())?.startsWith('無法發音')).toBe(true)
  const button = page.getByTestId('web-review-speak')
  await expect(button).not.toHaveAttribute('aria-disabled', 'true')
  // 沒有改用其他語音：這次按下後沒有任何一筆已開始念
  const attempted = (await speechRecords(page)).slice(
    world.speakMark?.count ?? 0,
  )
  expect(attempted.filter((record) => record.startedAt !== null)).toEqual([])
  if (language === 'en' && code === 'common.speech.failed') {
    // 停在原型的發音失敗狀態時量測，下面的再按一次會離開這個狀態
    await captureUi(page, 'review@speech-error-en')
  }
  const before = (await speechRecords(page)).length
  await configure(world, { offline: false, onlineSilent: false })
  await button.click()
  await expect(error).toHaveCount(0)
  await recordsWhen(
    () => speechRecords(page),
    (all) => all.length === before + 1 && startedLast(all),
  )
}

export async function assertStartedWithin(
  world: World,
  seconds: number,
  text: string,
): Promise<void> {
  const { read } = await speakingTab(world)
  const records = await recordsWhen(read, startedLast)
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(
    (last.startedAt as number) - (world.speakMark?.clickedAt ?? 0),
  ).toBeLessThanOrEqual(seconds * 1000)
}

export async function assertOnlineReceivedOnly(
  world: World,
  text: string,
  language: string,
): Promise<void> {
  const { read } = await speakingTab(world)
  const records = await recordsWhen(read, (all) => all.length > 0)
  const online = records.filter((record) => record.voice?.local === false)
  expect(online).toHaveLength(1)
  expect(online[0]?.text).toBe(text)
  expect(primary(online[0]?.lang ?? '')).toBe(languageTag(language))
  expect(online[0]?.calledAt).toBeGreaterThanOrEqual(
    world.speakMark?.clickedAt ?? Infinity,
  )
}

/** 影片目前字幕語言的中文名稱。 */
async function captionLanguageName(page: Page): Promise<string> {
  const language = primary((await captionState(page)).language)
  const name = { en: '英文', ja: '日文', fr: '法文', ko: '韓文' }[
    language ?? ''
  ]
  if (name === undefined) {
    throw new Error(`沒有這個字幕語言的名稱：${language}`)
  }
  return name
}

export async function assertPanelSpeechUnavailable(
  world: World,
): Promise<void> {
  const page = videoPageOf(world)
  const button = page.getByTestId('ext-panel-speak')
  await expect(button).toBeVisible()
  await expect(button).toHaveAttribute('aria-disabled', 'true', {
    timeout: VOICES_TIMEOUT_MS,
  })
  const why = page.getByTestId('ext-panel-speak-unavailable')
  await expect(why).toBeVisible()
  await expect(why).toHaveText(
    textOf('common.speech.unavailable', {
      language: await captionLanguageName(page),
    }),
  )
  // aria-disabled 的按鈕 Playwright 視為停用，以 force 模擬使用者仍然點下去
  await button.click({ force: true })
  await videoFrames(page)
  expect(await pluginSpeechRecords(page)).toEqual([])
}

export async function assertPanelSpeechFailed(
  world: World,
  reason: string,
): Promise<void> {
  const page = videoPageOf(world)
  const error = page.getByTestId('ext-panel-speak-error')
  await expect(error).toBeVisible({ timeout: SPEECH_ERROR_TIMEOUT_MS })
  const code = reason.includes('網路')
    ? 'common.speech.offline'
    : 'common.speech.failed'
  await expect(error).toContainText(reason)
  await expect(error).toHaveText(
    textOf(code, { language: await captionLanguageName(page) }),
  )
  const button = page.getByTestId('ext-panel-speak')
  await expect(button).not.toHaveAttribute('aria-disabled', 'true')
  const read = () => pluginSpeechRecords(page)
  const startedCount = (records: SpeechRecord[]) =>
    records.filter((record) => record.startedAt !== null).length
  const attempted = (await read()).slice(world.speakMark?.count ?? 0)
  expect(startedCount(attempted)).toBe(0)
  // 再讀確認：恢復連上網路與正常回應後再按一次
  const before = startedCount(await read())
  await configure(world, { offline: false, onlineSilent: false })
  await button.click()
  await expect(error).toHaveCount(0)
  await recordsWhen(read, (all) => startedCount(all) === before + 1)
}
