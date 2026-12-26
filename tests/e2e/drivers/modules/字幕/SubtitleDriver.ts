import { expect } from '@playwright/test'
import { expectedTranslation } from '../../shared/translations'
import { advancePluginClock } from '../../shared/PluginControl'
import { api } from '../../shared/ApiClient'
import { findBuiltInText } from '../../shared/interfaceTranslations'
import { languageTag } from '../../shared/languages'
import {
  captionState,
  currentPosition,
  isPaused,
  playToSentence,
  reloadVideoPage,
  seekTo,
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
  whilePaused,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

const ORIGINAL_CAPTION = '.ytp-caption-window-container'

/** 各提示的標題出現前要先推進插件時鐘（毫秒，0 為不用等）：沒有字幕內容的提示要等 5 秒（20261125-220826/UI-02「空狀態」）。 */
const NOTICE_WAITS = {
  'extension.notice.captionsOff': 0,
  'extension.notice.noContent': 5_000,
  'extension.notice.unreachable': 3_000,
} as const
const NOTICE_CODES = Object.keys(NOTICE_WAITS) as ReadonlyArray<
  keyof typeof NOTICE_WAITS
>

export async function assertOnlyOriginalCaption(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-subtitle')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.locator(ORIGINAL_CAPTION)).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  // 跨視角：重新整理影片分頁後，仍然只顯示 YouTube 原本的字幕
  const position = await currentPosition(page)
  await reloadVideoPage(world)
  await seekTo(page, position)
  await expect(page.getByTestId('ext-subtitle')).toHaveCount(0)
  await expect(page.locator(ORIGINAL_CAPTION)).toBeVisible()
}

export async function assertPluginCaptionOnly(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.locator(ORIGINAL_CAPTION)).toBeHidden({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-subtitle')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  // 跨視角：重新整理影片分頁後，插件字幕再次出現，YouTube 原本的字幕仍然隱藏
  await reloadVideoPage(world)
  await expect(page.getByTestId('ext-subtitle')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.locator(ORIGINAL_CAPTION)).toBeHidden()
}

export async function assertSubtitleContent(
  world: World,
  original: string,
  translation: string,
): Promise<void> {
  const page = videoPageOf(world)
  await whilePaused(page, async () => {
    await expect(page.getByTestId('ext-subtitle-original')).toHaveText(
      original,
      { timeout: UI_TIMEOUT_MS },
    )
    await expect(page.getByTestId('ext-subtitle-translation')).toHaveText(
      translation,
      { timeout: UI_TIMEOUT_MS },
    )
  })
  // 跨視角：另開一個分頁開啟同一部影片、選同一個字幕軌並播放到該原文，內容相同
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const { language } = await captionState(page)
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await world.youtube.setCaptions(tab, true, language)
    const previous = world.videoPage
    world.videoPage = tab
    try {
      await playToSentence(world, original)
    } finally {
      world.videoPage = previous
    }
    await whilePaused(tab, async () => {
      await expect(tab.getByTestId('ext-subtitle-original')).toHaveText(
        original,
        { timeout: UI_TIMEOUT_MS },
      )
      await expect(tab.getByTestId('ext-subtitle-translation')).toHaveText(
        translation,
        { timeout: UI_TIMEOUT_MS },
      )
    })
  } finally {
    await tab.close()
  }
}

export async function assertTranslationLanguage(
  world: World,
  language: string,
): Promise<void> {
  const page = videoPageOf(world)
  const tag = languageTag(language)
  const original =
    (await page
      .getByTestId('ext-subtitle-original')
      .textContent({ timeout: UI_TIMEOUT_MS })) ?? ''
  const translation = page.getByTestId('ext-subtitle-translation')
  await expect(translation).toHaveAttribute('lang', tag, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(translation).toHaveText(expectedTranslation(original, tag))
  // 再讀確認：伺服器保存的母語是該語言
  expect((await api.settings()).nativeLanguage).toBe(tag)
}

/** 等待提示時，每次輪詢推進插件時鐘的毫秒數（依 dsl.md 每次推進 1 秒）與輪詢的間隔、上限。 */
const CLOCK_STEP_MS = 1_000
const NOTICE_POLL_INTERVAL_MS = 200
const NOTICE_POLL_TIMEOUT_MS = 15_000

async function readNotice(world: World, title: string): Promise<void> {
  const wait = NOTICE_WAITS[findBuiltInText(title, NOTICE_CODES).code]
  const page = videoPageOf(world)
  const notice = page
    .getByTestId('ext-caption-notice-title')
    .or(page.getByTestId('ext-service-notice-title'))
  if (wait === 0) {
    await expect(notice).toHaveText(title, { timeout: UI_TIMEOUT_MS })
    return
  }
  // 插件在收到播放器狀態後才開始等待，所以邊推進時鐘邊讀，直到提示出現
  await expect
    .poll(
      async () => {
        await advancePluginClock(page, CLOCK_STEP_MS)
        return (await notice.count()) === 0 ? '' : await notice.textContent()
      },
      { intervals: [NOTICE_POLL_INTERVAL_MS], timeout: NOTICE_POLL_TIMEOUT_MS },
    )
    .toBe(title)
}

export async function assertNotice(world: World, title: string): Promise<void> {
  await readNotice(world, title)
  // 跨視角：重新整理影片分頁、依同樣的等待時間推進時鐘後，同一個提示再次出現
  await reloadVideoPage(world)
  await readNotice(world, title)
}

export async function assertVideoPlaybackState(
  world: World,
  state: string,
): Promise<void> {
  const page = videoPageOf(world)
  if (state === '暫停中') {
    await expect
      .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
      .toBe(true)
    return
  }
  if (state !== '播放中') {
    throw new Error(`不認識的播放狀態：${state}`)
  }
  await expect
    .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
  const before = await currentPosition(page)
  await advancePluginClock(page, 1_000)
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(before)
}
