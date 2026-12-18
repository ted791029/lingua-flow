import { clickWord } from '../drivers/modules/查詢解釋/PanelDriver'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import { expect, installDeepQuery, report, startFrom, test } from './support'

// SC-005：加入或切換狀態到字幕標色更新，1 秒內
const LIMIT_MS = 1000

test('加入或切換狀態到標色更新的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await installDeepQuery(page)
  await clickWord(world, 'apple')
  await expect(page.getByTestId('ext-panel-dictionary')).toBeVisible()

  const mark = async (
    status: string,
    click: () => Promise<unknown>,
  ): Promise<number> => {
    const watcher = page.evaluate(
      ([expected]) =>
        new Promise<number>((resolve) => {
          const started = performance.now()
          const check = () => {
            const word = (
              window as unknown as { __lfDeepAll(s: string): Element[] }
            )
              .__lfDeepAll('[data-testid="ext-subtitle-word"]')
              .find(
                (node) =>
                  (node.textContent ?? '').replace(/[,.!?]+$/u, '').trim() ===
                  'apple',
              )
            if (word?.getAttribute('data-status') === expected) {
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
      [status] as const,
    )
    await click()
    return watcher
  }

  const added = await mark('memorizing', () =>
    page.getByTestId('ext-panel-add-memorizing').click(),
  )
  await expect(page.getByTestId('ext-panel-vocab-status')).toHaveAttribute(
    'data-status',
    'memorizing',
  )
  const toggled = await mark('mastered', () =>
    page.getByTestId('ext-panel-toggle-status').click(),
  )
  report('SC-005 加入到標色更新 (ms)', {
    value: Math.round(added),
    limit: LIMIT_MS,
  })
  report('SC-005 切換狀態到標色更新 (ms)', {
    value: Math.round(toggled),
    limit: LIMIT_MS,
  })
  expect(added).toBeLessThanOrEqual(LIMIT_MS)
  expect(toggled).toBeLessThanOrEqual(LIMIT_MS)
})
