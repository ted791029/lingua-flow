// 結果與沒有卡片時的說明（frontend/dsl.md 模組「複習」能力「結果」）。
import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { reviewStatus, textOf } from './ReviewPage'

export async function assertResult(
  world: World,
  reviewed: number,
  forgotten: number,
): Promise<void> {
  const page = await websitePageOf(world)
  const result = page.getByTestId('web-review-result')
  await expect(result).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('web-review-result-reviewed')).toHaveText(
    textOf('website.review.result.reviewed', { count: reviewed }),
  )
  await expect(page.getByTestId('web-review-result-forgotten')).toHaveText(
    textOf('website.review.result.forgotten', { count: forgotten }),
  )
  await expect(result).not.toContainText('下次複習')
}

export async function assertRemaining(
  world: World,
  count: number,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-result-remaining')).toHaveText(
    textOf('website.review.result.remaining', { count }),
    { timeout: UI_TIMEOUT_MS },
  )
  const status = await reviewStatus(world)
  expect(status.dueCount + status.newCount).toBe(count)
}

export async function assertNothingToday(
  world: World,
  message: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-nothing-today')).toHaveText(
    message,
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-review-page')).not.toContainText(
    '下次複習',
  )
  await expect(page.getByTestId('web-review-card')).toHaveCount(0)
  const status = await reviewStatus(world)
  expect(status).toMatchObject({
    dueCount: 0,
    newCount: 0,
    hasMemorizingEntries: true,
  })
}

export async function assertNoLearning(
  world: World,
  message: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-no-learning')).toHaveText(message, {
    timeout: UI_TIMEOUT_MS,
  })
  const open = page.getByTestId('web-review-open-settings')
  await expect(open).toBeVisible()
  await expect(open).toHaveAttribute('href', '/settings')
  await expect(page.getByTestId('web-review-card')).toHaveCount(0)
  await expect(page.getByTestId('web-review-progress')).toHaveCount(0)
  expect((await api.settings()).learningLanguage).toBeNull()
}

export async function assertEmpty(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-empty')).toHaveText(
    textOf('website.review.empty.title'),
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-review-empty-detail')).toHaveText(
    textOf('website.review.empty.detail'),
  )
  await expect(page.getByTestId('web-review-card')).toHaveCount(0)
  expect((await reviewStatus(world)).hasMemorizingEntries).toBe(false)
}
