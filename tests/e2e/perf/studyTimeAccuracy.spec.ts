import { control } from '../support/control'
import { api } from '../drivers/shared/ApiClient'
import {
  advanceClockForMinutes,
  currentPosition,
  openVideo,
  playForMinutes,
  videoPageOf,
} from '../drivers/shared/VideoDriver'
import { expect, report, startFrom, test } from './support'

// SC-007：計時誤差 2 秒內；SC-008：異常關閉遺失不超過 10 秒、補送重複計入 0 次；NFR-017：恢復連線後 1 分鐘內看得到
const ACCURACY_LIMIT_MS = 2000
const LOSS_LIMIT_MS = 10_000
const FIXED_DAY = '2026-12-16'

async function studyTimeMs(): Promise<number> {
  const result = await api.get(
    `/api/study-time?from=${FIXED_DAY}&to=${FIXED_DAY}`,
  )
  expect(result.status).toBe(200)
  return (result.body as { durationMs: number }).durationMs
}

test('連續播放 10 分鐘的計時誤差', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  await playForMinutes(world, 10)
  const counted = await studyTimeMs()
  const error = Math.abs(counted - 600_000)
  report('SC-007 播放 10 分鐘的計時誤差 (ms)', {
    counted,
    error,
    limit: ACCURACY_LIMIT_MS,
  })
  expect(error).toBeLessThanOrEqual(ACCURACY_LIMIT_MS)
})

test('播放中強制關閉瀏覽器後重新開啟，遺失不超過 10 秒且不重複計入', async ({
  world,
}) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  const start = await currentPosition(page)
  const playedSeconds = 295
  // 與補送的時間點錯開，關閉時還有尚未補送的暫存紀錄（不經過 playForMinutes 結尾的補送）
  await page.waitForTimeout(700)
  await page.evaluate(
    ([selector, from, count]) => {
      const media = document.querySelector<HTMLVideoElement>(selector as string)
      for (let second = 1; second <= (count as number); second += 1) {
        if (media !== null) {
          media.currentTime = (from as number) + second
        }
        document.dispatchEvent(
          new CustomEvent('linguaflow-test', {
            detail: JSON.stringify({
              target: 'clock',
              action: 'advance',
              ms: 1000,
            }),
          }),
        )
      }
    },
    ['video.html5-main-video', start, playedSeconds] as const,
  )
  // 真實使用時暫存每 5 秒才寫一次；這裡的迴圈瞬間完成，等排隊的暫存寫完再關閉
  await page.waitForTimeout(2000)
  await world.relaunch()
  await openVideo(world, 'Morning Talk')
  await expect
    .poll(studyTimeMs, { timeout: 15_000 })
    .toBeGreaterThanOrEqual(playedSeconds * 1000 - LOSS_LIMIT_MS)
  const counted = await studyTimeMs()
  report('SC-008 強制關閉後的結果 (ms)', {
    counted,
    played: playedSeconds * 1000,
    lossLimit: LOSS_LIMIT_MS,
  })
  // 補送重複計入 0 次：計入的時間不會超過實際播放的時間
  expect(counted).toBeLessThanOrEqual(playedSeconds * 1000)
})

test('服務恢復連線後 1 分鐘內看得到計入的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  await control.stopService()
  try {
    await playForMinutes(world, 5)
    expect(await studyTimeMs().catch(() => 0)).toBeLessThan(1000)
  } finally {
    await control.startService()
  }
  // 恢復連線後，插件時鐘過 1 分鐘（補送間隔 30 秒）
  await advanceClockForMinutes(world, 1)
  const counted = await studyTimeMs()
  report('NFR-017 恢復連線後 1 分鐘的結果 (ms)', { counted, expected: 300_000 })
  expect(Math.abs(counted - 300_000)).toBeLessThanOrEqual(ACCURACY_LIMIT_MS)
})

test('關閉所有影片分頁後，背景服務仍在 30 秒內送出暫存的時間', async ({
  world,
}) => {
  await startFrom(world, '觀看英文影片')
  await control.stopService()
  try {
    await playForMinutes(world, 1)
    const page = videoPageOf(world)
    // 等排隊的暫存寫完再關閉
    await page.waitForTimeout(2000)
    await page.close()
  } finally {
    await control.startService()
  }
  const closedAt = Date.now()
  // 鬧鐘每 30 秒一次；多留幾秒給送出本身
  await expect
    .poll(() => studyTimeMs().catch(() => 0), { timeout: 40_000 })
    .toBeGreaterThanOrEqual(60_000 - LOSS_LIMIT_MS)
  report('FR-033 沒有影片分頁時的補送 (ms)', {
    waited: Date.now() - closedAt,
    counted: await studyTimeMs(),
  })
})
