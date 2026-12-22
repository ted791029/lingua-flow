import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { currentRange } from '../學習時間/StatsPageDriver'

interface Summary {
  readonly language: string | null
  readonly count: number
  readonly totalCount: number
}

/** 以網站分頁目前查看的期間呼叫 `GET /api/shadowing`，語言要是當前學習語言。 */
async function readSummary(page: Page): Promise<Summary> {
  const { from, to } = await currentRange(page)
  const result = await api.get(`/api/shadowing?from=${from}&to=${to}`)
  expect(result.status).toBe(200)
  const summary = result.body as Summary
  expect(summary.language).toBe((await api.settings()).learningLanguage)
  return summary
}

export async function assertPeriodSentences(
  world: World,
  sentences: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const card = page.getByTestId('web-time-card')
  const item = card.getByTestId('web-shadowing-count')
  await expect(item).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(item.getByTestId('web-shadowing-count-value')).toHaveText(
    sentences,
    { timeout: UI_TIMEOUT_MS },
  )
  expect(`${(await readSummary(page)).count} 句`).toBe(sentences)
}

const PERIOD_BUTTONS: Readonly<Record<string, string>> = {
  每天: 'web-period-day',
  每週: 'web-period-week',
}

/** 期間種類已按下、標題是包含今天的期間，再比對該期間的跟讀句數。 */
export async function assertCurrentPeriodSentences(
  world: World,
  period: string,
  prefix: '今天：' | '本週：',
  sentences: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId(PERIOD_BUTTONS[period] ?? '')).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-period-label')).toHaveText(
    new RegExp(`^${prefix}`),
  )
  await assertPeriodSentences(world, sentences)
}

export async function assertTotalSentences(
  world: World,
  sentences: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const total = page
    .getByTestId('web-time-card')
    .getByTestId('web-shadowing-total')
  await expect(total).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(total).toHaveText(sentences)
  expect(`${(await readSummary(page)).totalCount} 句`).toBe(sentences)
}
