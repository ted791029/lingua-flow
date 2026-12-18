import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { gotoWebsite, websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 開啟網站的統計頁並等到學習時間與詞彙量載入完成。 */
export async function openStatsPage(world: World): Promise<void> {
  const page = await gotoWebsite(world, '/stats')
  await expect(page.getByTestId('web-stats-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-count-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 秒數四捨五入到分鐘（滿 30 秒進位，UI-07「成功」）。 */
function minutesOf(durationMs: number): number {
  return Math.floor((durationMs + 30_000) / 60_000)
}

/** 統計頁以 `每天` 顯示今天的學習時間：期間按鈕為按下、標題以「今天：」開頭，每列的語言與時間與表格相同。 */
export async function assertTimeToday(
  world: World,
  period: string,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-period-day')).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
  expect(period).toBe('每天')
  await expect(page.getByTestId('web-period-label')).toHaveText(/^今天：/)
  const items = page.getByTestId('web-time-item')
  await expect(items).toHaveCount(rows.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, row] of rows.entries()) {
    await expect(items.nth(index).getByTestId('web-time-language')).toHaveText(
      row['項目'],
    )
    await expect(items.nth(index).getByTestId('web-time-value')).toHaveText(
      row['時間'],
    )
  }
  // 再讀確認：以網站分頁時鐘的今天為起訖
  const today = await page.evaluate(() => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  })
  const result = await api.get(`/api/study-time?from=${today}&to=${today}`)
  expect(result.status).toBe(200)
  const body = result.body as { language: string | null; durationMs: number }
  for (const row of rows) {
    expect(body.language).toBe(languageTag(row['項目']).split('-')[0])
    expect(`${minutesOf(body.durationMs)} 分鐘`).toBe(row['時間'])
  }
}

const PERIOD_BUTTONS = {
  每天: 'web-period-day',
  每週: 'web-period-week',
} as const

function periodButton(period: string): string {
  const testId = PERIOD_BUTTONS[period as keyof typeof PERIOD_BUTTONS]
  if (testId === undefined) {
    throw new Error(`尚未支援的統計期間：${period}`)
  }
  return testId
}

/** 把統計期間切換為每天或每週，等按鈕被按下且學習時間載入完成。 */
export async function switchPeriod(
  world: World,
  period: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId(periodButton(period)).click()
  await expect(page.getByTestId(periodButton(period))).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 統計頁以 `每週` 顯示本週（星期一到星期日）的學習時間：標題以「本週：」開頭，每列的語言與時間與表格相同。 */
export async function assertTimeThisWeek(
  world: World,
  period: string,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId(periodButton(period))).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
  expect(period).toBe('每週')
  await expect(page.getByTestId('web-period-label')).toHaveText(/^本週：/)
  const items = page.getByTestId('web-time-item')
  await expect(items).toHaveCount(rows.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, row] of rows.entries()) {
    await expect(items.nth(index).getByTestId('web-time-language')).toHaveText(
      row['項目'],
    )
    await expect(items.nth(index).getByTestId('web-time-value')).toHaveText(
      row['時間'],
    )
  }
  // 再讀確認：以網站分頁時鐘的本週第一天（星期一）與最後一天（星期日）呼叫
  const { from, to } = await page.evaluate(() => {
    const pad = (n: number) => String(n).padStart(2, '0')
    const format = (date: Date) =>
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    const now = new Date()
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - ((now.getDay() + 6) % 7),
    )
    const sunday = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + 6,
    )
    return { from: format(monday), to: format(sunday) }
  })
  const result = await api.get(`/api/study-time?from=${from}&to=${to}`)
  expect(result.status).toBe(200)
  const body = result.body as { language: string | null; durationMs: number }
  for (const row of rows) {
    expect(body.language).toBe(languageTag(row['項目']).split('-')[0])
    expect(`${minutesOf(body.durationMs)} 分鐘`).toBe(row['時間'])
  }
}

/** 統計頁顯示期間沒有學習紀錄的說明。 */
export async function assertTimeEmpty(
  world: World,
  hint: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const empty = page.getByTestId('web-time-empty')
  await expect(empty).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(empty).toHaveText(hint)
  // 再讀確認：以網站分頁目前期間的起訖呼叫
  const label = (await page.getByTestId('web-period-label').textContent()) ?? ''
  expect(label).toMatch(/^今天：/)
  const today = await page.evaluate(() => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  })
  const result = await api.get(`/api/study-time?from=${today}&to=${today}`)
  expect((result.body as { hasRecords: boolean }).hasRecords).toBe(false)
}
