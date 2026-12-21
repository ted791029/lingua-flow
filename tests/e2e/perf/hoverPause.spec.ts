import { moveAwayFromSubtitle } from '../drivers/modules/字幕/MouseDriver'
import { isPaused, videoPageOf } from '../drivers/shared/VideoDriver'
import { expect, percentile, report, startFrom, test } from './support'

// SC-003：滑鼠移入字幕到影片暫停、移開到繼續播放，各在 200 毫秒內
const LIMIT_MS = 200
const ROUNDS = 15

test('滑鼠移入移開到暫停與繼續的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  const pauseTimes: number[] = []
  const resumeTimes: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    await moveAwayFromSubtitle(world)
    await expect.poll(() => isPaused(page)).toBe(false)
    const box = await page.getByTestId('ext-subtitle').boundingBox()
    expect(box).not.toBeNull()
    const target = {
      x: box!.x + box!.width / 2 + (round % 2),
      y: box!.y + box!.height / 2,
    }
    const pause = await timeUntil(page, true, () =>
      page.mouse.move(target.x, target.y),
    )
    const away = await page.locator('#movie_player').boundingBox()
    const resume = await timeUntil(page, false, () =>
      page.mouse.move(
        away!.x + away!.width * 0.5,
        away!.y + away!.height * 0.2,
      ),
    )
    pauseTimes.push(pause)
    resumeTimes.push(resume)
  }
  const pauseP95 = percentile(pauseTimes, 0.95)
  const resumeP95 = percentile(resumeTimes, 0.95)
  report('SC-003 移入到暫停 p95 (ms)', {
    p95: Math.round(pauseP95),
    limit: LIMIT_MS,
    rounds: ROUNDS,
  })
  report('SC-003 移開到繼續 p95 (ms)', {
    p95: Math.round(resumeP95),
    limit: LIMIT_MS,
    rounds: ROUNDS,
  })
  expect(pauseP95).toBeLessThanOrEqual(LIMIT_MS)
  expect(resumeP95).toBeLessThanOrEqual(LIMIT_MS)
})

/** 做完動作後，量影片的暫停狀態變成指定值花了多少毫秒（在頁面內以畫面更新檢查）。 */
async function timeUntil(
  page: import('@playwright/test').Page,
  paused: boolean,
  action: () => Promise<unknown>,
): Promise<number> {
  const watcher = page.evaluate(
    ([expected]) =>
      new Promise<number>((resolve) => {
        const media = document.querySelector<HTMLVideoElement>(
          'video.html5-main-video',
        )
        const started = performance.now()
        const check = () => {
          if (media !== null && media.paused === expected) {
            resolve(performance.now() - started)
            return
          }
          if (performance.now() - started > 5000) {
            resolve(Number.POSITIVE_INFINITY)
            return
          }
          requestAnimationFrame(check)
        }
        requestAnimationFrame(check)
      }),
    [paused] as const,
  )
  await action()
  return watcher
}
