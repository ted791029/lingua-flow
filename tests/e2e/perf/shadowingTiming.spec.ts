import type { Page } from '@playwright/test'
import { openShadowing } from '../drivers/modules/跟讀/ShadowingSwitchDriver'
import { writeSwitch } from '../drivers/modules/字幕/SwitchDriver'
import { controlMicrophone, saySpeech } from '../drivers/shared/PluginControl'
import { openVideo, videoPageOf } from '../drivers/shared/VideoDriver'
import { loadVideoByTitle } from '../support/fakeYoutube'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-001：最後一個字說完後 300 毫秒內停下的句子佔 95% 以上，連續 20 句漏停 0 次
// SC-002：按下按鈕或按鍵後 200 毫秒內反應；開始播放到按「對答案」之間不顯示原文或翻譯
// SC-003：按「對答案」後原文 200 毫秒內、沒辨識到的字與聽到的內容 2 秒內顯示
const SENTENCES = 20
const STOP_LIMIT_MS = 300
const STOP_SHARE = 0.95
const REACTION_LIMIT_MS = 200
const COMPARISON_LIMIT_MS = 2000
/** 固定資料每句最後一個字在句首後 1500 毫秒開始，4 個字母以內估計 400 毫秒。 */
const SPEECH_END_OFFSET_MS = 1900
const STOP_TIMEOUT_MS = 10_000

type Condition = 'playing' | 'result' | 'recording' | 'stopped' | 'heard'

/** 在頁面內開始計時，執行操作後回傳條件成立花的毫秒數（含送出操作的時間）。 */
async function reactionMs(
  page: Page,
  condition: Condition,
  act: () => Promise<void>,
): Promise<number> {
  await page.evaluate((wanted) => {
    const deep = (
      window as unknown as { __lfDeep(selector: string): Element | null }
    ).__lfDeep
    const media = document.querySelector<HTMLVideoElement>(
      'video.html5-main-video',
    )!
    const met: Record<string, () => boolean> = {
      playing: () => !media.paused,
      result: () => deep('[data-testid="ext-shadowing-result"]') !== null,
      recording: () => deep('[data-testid="ext-recording"]') !== null,
      stopped: () => deep('[data-testid="ext-recording"]') === null,
      heard: () => deep('[data-testid="ext-shadowing-heard"]') !== null,
    }
    const started = performance.now()
    ;(window as unknown as { __lfReaction: Promise<number> }).__lfReaction =
      new Promise((resolve) => {
        const check = () => {
          const elapsed = performance.now() - started
          if (met[wanted]?.() === true || elapsed > 5000) {
            resolve(elapsed)
          } else {
            requestAnimationFrame(check)
          }
        }
        check()
      })
  }, condition)
  await act()
  return page.evaluate(
    () => (window as unknown as { __lfReaction: Promise<number> }).__lfReaction,
  )
}

/** 等影片因跟讀停下，回傳停下位置（毫秒）。 */
async function waitForStop(page: Page): Promise<number> {
  await page.waitForFunction(
    () => {
      const deep = (
        window as unknown as { __lfDeep(selector: string): Element | null }
      ).__lfDeep
      return (
        document.querySelector<HTMLVideoElement>('video.html5-main-video')!
          .paused && deep('[data-testid="ext-shadowing-actions"]') !== null
      )
    },
    undefined,
    { timeout: STOP_TIMEOUT_MS },
  )
  return page.evaluate(
    () =>
      document.querySelector<HTMLVideoElement>('video.html5-main-video')!
        .currentTime * 1000,
  )
}

/** 開始記錄畫面上出現原文或翻譯的次數。 */
async function watchLeaks(page: Page): Promise<void> {
  await page.evaluate(() => {
    const deep = (
      window as unknown as { __lfDeep(selector: string): Element | null }
    ).__lfDeep
    const state = window as unknown as {
      __lfLeaks: number
      __lfWatching: boolean
    }
    state.__lfLeaks ??= 0
    state.__lfWatching = true
    let shown = false
    const check = () => {
      if (!state.__lfWatching) {
        return
      }
      const now =
        deep('[data-testid="ext-subtitle-original"]') !== null ||
        deep('[data-testid="ext-subtitle-translation"]') !== null ||
        deep('[data-testid="ext-shadowing-result"]') !== null
      // 只有跟讀開著時出現才算（打開跟讀之前本來就顯示平常的字幕）
      const open =
        deep('[data-testid="ext-shadowing-switch"]')?.getAttribute(
          'aria-checked',
        ) === 'true'
      if (now && !shown && open) {
        state.__lfLeaks += 1
      }
      shown = now
      requestAnimationFrame(check)
    }
    check()
  })
}

async function stopWatching(page: Page): Promise<number> {
  return page.evaluate(() => {
    const state = window as unknown as {
      __lfLeaks: number
      __lfWatching: boolean
    }
    state.__lfWatching = false
    return state.__lfLeaks
  })
}

test('連續跟讀 20 句的停下時間與反應時間', async ({ world }) => {
  test.setTimeout(600_000)
  await startFrom(world, '設定完成')
  const video = loadVideoByTitle('Shadowing Drill')
  const events = video.captions['en'] ?? []
  await writeSwitch(world, true)
  await openVideo(world, 'Shadowing Drill')
  const page = videoPageOf(world)
  await installDeepQuery(page)
  await controlMicrophone(page, 'allow')

  const stopDelays: number[] = []
  const reactions: number[] = []
  const originals: number[] = []
  const comparisons: number[] = []
  let leaks = 0
  const press = async (key: string, condition: Condition) => {
    const elapsed = await reactionMs(page, condition, () =>
      page.keyboard.press(key),
    )
    reactions.push(elapsed)
    return elapsed
  }

  await watchLeaks(page)
  await openShadowing(world)
  for (let index = 0; index < SENTENCES; index += 1) {
    const event = events[index]!
    const stoppedAt = await waitForStop(page)
    stopDelays.push(stoppedAt - (event.startMs + SPEECH_END_OFFSET_MS))
    await press('Space', 'playing')
    await waitForStop(page)
    await press('q', 'recording')
    await saySpeech(page, event.text)
    await press('q', 'stopped')
    leaks = await stopWatching(page)
    const pressedAt = Date.now()
    originals.push(await press('r', 'result'))
    await page.getByTestId('ext-shadowing-heard').waitFor()
    comparisons.push(Date.now() - pressedAt)
    await press('s', 'playing')
    await watchLeaks(page)
  }
  leaks = await stopWatching(page)

  const onTime =
    stopDelays.filter((delay) => delay <= STOP_LIMIT_MS).length /
    stopDelays.length
  report('SC-001 停下時間與最後一個字說完的差', {
    sentences: stopDelays.length,
    withinLimitShare: Number(onTime.toFixed(2)),
    p95: Math.round(percentile(stopDelays, 0.95)),
    limit: STOP_LIMIT_MS,
  })
  report('SC-002 按鍵後的反應時間與原文翻譯出現次數', {
    presses: reactions.length,
    p95: Math.round(percentile(reactions, 0.95)),
    max: Math.round(Math.max(...reactions)),
    leaks,
  })
  report('SC-003 對答案後原文與聽到的內容', {
    originalMax: Math.round(Math.max(...originals)),
    comparisonMax: Math.round(Math.max(...comparisons)),
  })
  expect(stopDelays).toHaveLength(SENTENCES)
  expect(onTime).toBeGreaterThanOrEqual(STOP_SHARE)
  expect(Math.max(...reactions)).toBeLessThanOrEqual(REACTION_LIMIT_MS)
  expect(leaks).toBe(0)
  expect(Math.max(...originals)).toBeLessThanOrEqual(REACTION_LIMIT_MS)
  expect(Math.max(...comparisons)).toBeLessThanOrEqual(COMPARISON_LIMIT_MS)
})
