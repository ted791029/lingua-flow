import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { FIXED_NOW } from '../../shared/PluginControl'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 秒數四捨五入到分鐘（滿 30 秒進位，UI-05「總學習時數」「成功」）。 */
function minutesOf(durationMs: number): number {
  return Math.floor((durationMs + 30_000) / 60_000)
}

/** 分鐘數依 UI-05 的格式：滿 60 分鐘「N 小時 M 分鐘」，整數小時「N 小時」，不到 60 分鐘「M 分鐘」。 */
function totalText(durationMs: number): string {
  const minutes = minutesOf(durationMs)
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) {
    return `${rest} 分鐘`
  }
  return rest === 0 ? `${hours} 小時` : `${hours} 小時 ${rest} 分鐘`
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

/** 點「前一個期間」，等標題改為前一個期間且學習時間載入完成。 */
export async function viewPreviousPeriod(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const label = page.getByTestId('web-period-label')
  const before = (await label.textContent()) ?? ''
  await page.getByTestId('web-period-prev').click()
  await expect(label).not.toHaveText(before, { timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 從 `web-period-label` 讀出目前期間的起訖日期（YYYY-MM-DD）。 */
export async function currentRange(
  page: Page,
): Promise<{ from: string; to: string }> {
  const label = (await page.getByTestId('web-period-label').textContent()) ?? ''
  const pad = (n: string) => n.padStart(2, '0')
  const days = [...label.matchAll(/(\d+)年(\d+)月(\d+)日/g)].map(
    (m) => `${m[1]}-${pad(m[2] ?? '')}-${pad(m[3] ?? '')}`,
  )
  if (days.length > 0) {
    return { from: days[0] ?? '', to: days[days.length - 1] ?? '' }
  }
  const month = /(\d+)年(\d+)月/.exec(label)
  if (month === null) {
    throw new Error(`讀不出期間的標題：${label}`)
  }
  const year = Number(month[1])
  const index = Number(month[2])
  const last = new Date(year, index, 0).getDate()
  return {
    from: `${year}-${pad(String(index))}-01`,
    to: `${year}-${pad(String(index))}-${pad(String(last))}`,
  }
}

interface Summary {
  readonly language: string | null
  readonly hasRecords: boolean
  readonly durationMs: number
  readonly totalDurationMs: number
}

async function readSummary(from: string, to: string): Promise<Summary> {
  const result = await api.get(`/api/study-time?from=${from}&to=${to}`)
  expect(result.status).toBe(200)
  return result.body as Summary
}

async function assertSingleItem(
  page: Page,
  period: string,
  prefix: RegExp,
  time: string,
): Promise<void> {
  await expect(page.getByTestId(periodButton(period))).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-period-label')).toHaveText(prefix)
  const items = page.getByTestId('web-time-card').getByTestId('web-time-item')
  await expect(items).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(items.first().getByTestId('web-time-value')).toHaveText(time)
  // 再讀確認：以網站分頁目前期間的起訖呼叫
  const { from, to } = await currentRange(page)
  const summary = await readSummary(from, to)
  expect(summary.language).toBe((await api.settings()).learningLanguage)
  expect(`${minutesOf(summary.durationMs)} 分鐘`).toBe(time)
}

/** 首頁以 `每天` 顯示今天的學習時間：按鈕按下、標題「今天：」、卡片恰有一個時間項。 */
export async function assertHomeTimeToday(
  world: World,
  period: string,
  time: string,
): Promise<void> {
  expect(period).toBe('每天')
  const page = await websitePageOf(world)
  await assertSingleItem(page, period, /^今天：/, time)
}

/** 首頁以 `每週` 顯示本週（星期一到星期日）的學習時間：標題「本週：」。 */
export async function assertHomeTimeThisWeek(
  world: World,
  period: string,
  time: string,
): Promise<void> {
  expect(period).toBe('每週')
  const page = await websitePageOf(world)
  await assertSingleItem(page, period, /^本週：/, time)
}

/** 首頁顯示期間沒有學習紀錄的說明。 */
export async function assertHomeEmpty(
  world: World,
  hint: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const empty = page.getByTestId('web-time-empty')
  await expect(empty).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(empty).toHaveText(hint)
  const { from, to } = await currentRange(page)
  expect((await readSummary(from, to)).hasRecords).toBe(false)
}

/** 學習時間卡片的總學習時數：文字等於時間，並再讀 `totalDurationMs` 依格式換算確認。 */
export async function assertHomeTotal(
  world: World,
  time: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const total = page.getByTestId('web-time-card').getByTestId('web-time-total')
  await expect(total).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(total).toHaveText(time)
  const { from, to } = await currentRange(page)
  const summary = await readSummary(from, to)
  expect(summary.language).toBe((await api.settings()).learningLanguage)
  expect(totalText(summary.totalDurationMs)).toBe(time)
}

function localDateOf(daysAgo: number): string {
  const base = new Date(FIXED_NOW)
  const day = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() - daysAgo,
  )
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}

function daysAgoOf(text: string): number {
  if (text === '今天') {
    return 0
  }
  if (text === '昨天') {
    return 1
  }
  const match = /^(\d+) 天前$/.exec(text)
  if (match === null) {
    throw new Error(`尚未支援的日期：${text}`)
  }
  return Number(match[1])
}

function durationOf(text: string): number {
  const match = /^(\d+) (分鐘|秒)$/.exec(text)
  if (match === null) {
    throw new Error(`尚未支援的時間：${text}`)
  }
  return Number(match[1]) * (match[2] === '分鐘' ? 60_000 : 1_000)
}

function offsetText(date: Date): string {
  const minutes = -date.getTimezoneOffset()
  const sign = minutes >= 0 ? '+' : '-'
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0')
  return `${sign}${pad(minutes / 60)}:${pad(minutes % 60)}`
}

/** 以一次 `POST /api/study-time/records` 送出表格的每一列，每一筆都必須被收下。 */
export async function submitStudyRecords(
  rows: ReadonlyArray<Record<string, string>>,
  languageTag: (name: string) => string,
): Promise<void> {
  const records = rows.map((row) => {
    const localDate = localDateOf(daysAgoOf(row['日期'] ?? ''))
    const [year, month, day] = localDate.split('-').map(Number)
    const startedAt = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1, 8)
    const pad = (n: number) => String(n).padStart(2, '0')
    return {
      id: crypto.randomUUID(),
      language: languageTag(row['語言'] ?? ''),
      localDate,
      startedAt: `${localDate}T${pad(startedAt.getHours())}:00:00${offsetText(startedAt)}`,
      durationMs: durationOf(row['時間'] ?? ''),
    }
  })
  const result = await api.post('/api/study-time/records', { records })
  expect(result.status).toBe(200)
  const receipts = (result.body as { receipts: { accepted: boolean }[] })
    .receipts
  expect(receipts).toHaveLength(records.length)
  for (const receipt of receipts) {
    expect(receipt.accepted).toBe(true)
  }
}
