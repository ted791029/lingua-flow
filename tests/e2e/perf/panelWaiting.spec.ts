import type { Page } from '@playwright/test'
import { clickWord, closePanel } from '../drivers/modules/查詢解釋/PanelDriver'
import {
  advancePluginClock,
  configurePluginSpeech,
  pluginSpeechRecords,
} from '../drivers/shared/PluginControl'
import {
  settleFrames,
  userPausesVideo,
  userPlaysVideo,
  videoPageOf,
} from '../drivers/shared/VideoDriver'
import type { World } from '../drivers/shared/World'
import { control } from '../support/control'
import { expect, report, startFrom, test } from './support'

// 20261230-233556/NFR-006、SC-001：AI 解釋晚回來、滑鼠在外面時面板不提早關閉；廣告後正片自己接著播放不算使用者按播放（R-05）

const ROUNDS = 10
const AI_DELAY_MS = 3_000
/** 插件自動關閉的時限是 300 毫秒：推進這麼久，有排定的關閉一定到期。 */
const CLOCK_STEP_MS = 1_000
const MAIN_VIDEO = 'video.html5-main-video'

test.afterEach(async () => {
  await control.resetClaude()
})

/** 暫停在第一句字幕（有 apple）的開頭，點選 apple 開啟面板。 */
async function openPanel(world: World): Promise<void> {
  await videoPageOf(world).evaluate((selector) => {
    const media = document.querySelector<HTMLVideoElement>(selector)!
    media.pause()
    media.currentTime = 0.2
  }, MAIN_VIDEO)
  await clickWord(world, 'apple')
}

/** 以鍵盤按「請 AI 解釋」（滑鼠不回到面板上），滑鼠先移到面板與字幕以外。 */
async function askWithMouseOutside(page: Page): Promise<void> {
  await page.mouse.move(5, 5, { steps: 3 })
  await page.getByTestId('ext-panel-ai-request').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ext-panel-ai-loading')).toBeVisible()
}

/** 等 AI 解釋回來，期間一直推進插件的時鐘；面板在回來之前關閉時回傳 false。 */
async function waitForExplanation(page: Page): Promise<boolean> {
  const deadline = Date.now() + AI_DELAY_MS + 7_000
  while (Date.now() < deadline) {
    await advancePluginClock(page, CLOCK_STEP_MS)
    await settleFrames(page)
    if ((await page.getByTestId('ext-panel-ai-result').count()) > 0) {
      return true
    }
    if ((await page.getByTestId('ext-panel').count()) === 0) {
      return false
    }
    await page.waitForTimeout(100)
  }
  throw new Error('AI 解釋沒有回來')
}

/** 影片播放中開啟面板並請 AI 解釋。 */
async function askWhilePlaying(world: World): Promise<void> {
  const page = videoPageOf(world)
  await openPanel(world)
  const box = (await page.getByTestId('ext-panel').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + 8, { steps: 3 })
  await userPlaysVideo(world)
  await askWithMouseOutside(page)
}

/** 假頁面插入廣告，廣告在播放中。 */
async function startPlayingAd(world: World): Promise<void> {
  const page = videoPageOf(world)
  await world.youtube.setAdShowing(page, true)
  await page.evaluate(async (selector) => {
    const media = document.querySelector<HTMLVideoElement>(selector)!
    media.pause()
    await media.play()
  }, MAIN_VIDEO)
  await page.waitForTimeout(200)
}

/** 廣告結束，正片自己接著播放（播放事件在廣告標記移除之後）。 */
async function endAdAndResume(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.evaluate((selector) => {
    document.querySelector<HTMLVideoElement>(selector)!.pause()
  }, MAIN_VIDEO)
  await settleFrames(page)
  await page.evaluate(async (selector) => {
    document.querySelector('#movie_player')!.classList.remove('ad-showing')
    await document.querySelector<HTMLVideoElement>(selector)!.play()
  }, MAIN_VIDEO)
  await settleFrames(page)
}

async function expectStillWaiting(page: Page): Promise<void> {
  await expect(page.getByTestId('ext-panel')).toHaveCount(1)
  await expect(page.getByTestId('ext-panel-ai-loading')).toBeVisible()
}

test('AI 解釋 3 秒後回來、滑鼠在外面，重複 10 次', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  await control.setClaudeDelay(AI_DELAY_MS)
  const page = videoPageOf(world)
  // 念的語音與內容由測試指定與讀取，不依賴電腦裝了哪些語音
  await configurePluginSpeech(page, {
    voices: [
      {
        name: '量測語音',
        voiceURI: 'perf-voice',
        lang: 'en-US',
        local: true,
        isDefault: false,
      },
    ],
    durationMs: 300,
    onlineSilent: false,
    offline: false,
  })
  let closedEarly = 0
  let seen = 0
  const waits: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    await openPanel(world)
    const spoken = (await pluginSpeechRecords(page)).length
    await page.getByTestId('ext-panel-speak').click()
    await expect
      .poll(async () => (await pluginSpeechRecords(page)).length)
      .toBe(spoken + 1)
    const record = (await pluginSpeechRecords(page)).at(-1)
    expect(record?.text).toBe('apple')
    expect(record?.voice?.name).toBe('量測語音')

    const askedAt = Date.now()
    await askWithMouseOutside(page)
    if (!(await waitForExplanation(page))) {
      closedEarly += 1
      continue
    }
    waits.push(Date.now() - askedAt)
    // 回來之後滑鼠沒有進過面板，仍不自動關閉
    await advancePluginClock(page, CLOCK_STEP_MS)
    await settleFrames(page)
    seen += await page.getByTestId('ext-panel-ai-result').count()
    await closePanel(world)
  }
  report('SC-001 等待 AI 解釋時的解釋面板', {
    rounds: ROUNDS,
    closedEarly,
    seen,
  })
  expect(closedEarly).toBe(0)
  expect(seen).toBe(ROUNDS)
  // AI 解釋回來的時間由測試指定
  expect(Math.min(...waits)).toBeGreaterThanOrEqual(AI_DELAY_MS - 100)
})

test('請求時正在播放：廣告後正片自己接著播放，面板維持開啟', async ({
  world,
}) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)

  // 一、廣告結束後一直等到 AI 解釋回來
  await control.setClaudeDelay(AI_DELAY_MS)
  await askWhilePlaying(world)
  await startPlayingAd(world)
  await endAdAndResume(world)
  await expectStillWaiting(page)
  expect(await waitForExplanation(page)).toBe(true)
  await closePanel(world)

  // 二、正片接著播放之後，使用者暫停再播放就關閉
  await control.setClaudeDelay(12_000)
  await askWhilePlaying(world)
  await startPlayingAd(world)
  await endAdAndResume(world)
  await expectStillWaiting(page)
  await userPausesVideo(world)
  await userPlaysVideo(world)
  await expect(page.getByTestId('ext-panel')).toHaveCount(0)

  // 三、廣告結束時沒有播放事件：正片已有進度之後，使用者暫停再播放照常關閉
  await askWhilePlaying(world)
  await startPlayingAd(world)
  await world.youtube.setAdShowing(page, false)
  await page.waitForTimeout(1_000)
  await expectStillWaiting(page)
  await userPausesVideo(world)
  await userPlaysVideo(world)
  await expect(page.getByTestId('ext-panel')).toHaveCount(0)
})

test('請求時影片是暫停的，播放後立即關閉', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  await control.setClaudeDelay(12_000)
  const page = videoPageOf(world)
  await openPanel(world)
  await askWithMouseOutside(page)
  await userPlaysVideo(world)
  await expect(page.getByTestId('ext-panel')).toHaveCount(0)
})
