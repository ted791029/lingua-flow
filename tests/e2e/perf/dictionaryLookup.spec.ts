import { videoPageOf } from '../drivers/shared/VideoDriver'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-004：點選單字到辭典解釋顯示，95% 在 1 秒內
const LIMIT_MS = 1000
const ROUNDS = 15

test('點選單字到辭典解釋顯示的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await installDeepQuery(page)
  const times: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    const words = page.getByTestId('ext-subtitle-word')
    await expect(words.first()).toBeVisible()
    const texts = await words.allTextContents()
    const index = texts.findIndex(
      (word) => word.replace(/[,.!?]+$/u, '').trim() === 'apple',
    )
    expect(
      index,
      `字幕中沒有 apple（現有：${texts.join(' | ')}）`,
    ).toBeGreaterThanOrEqual(0)
    const handle = await words.nth(index).elementHandle()
    const elapsed = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const started = performance.now()
          const check = () => {
            const dictionary = (
              window as unknown as { __lfDeep(s: string): Element | null }
            ).__lfDeep('[data-testid="ext-panel-dictionary"]')
            if (dictionary !== null && (dictionary.textContent ?? '') !== '') {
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
    )
    await handle!.click()
    times.push(await elapsed)
    await page.getByTestId('ext-panel-close').click()
    await expect(page.getByTestId('ext-panel')).toHaveCount(0)
  }
  const p95 = percentile(times, 0.95)
  report('SC-004 點選單字到辭典解釋顯示 p95 (ms)', {
    p95: Math.round(p95),
    limit: LIMIT_MS,
    rounds: ROUNDS,
  })
  expect(p95).toBeLessThanOrEqual(LIMIT_MS)
})
