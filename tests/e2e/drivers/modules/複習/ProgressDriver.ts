// 以服務建立複習進度、在另一個瀏覽器做選擇與張數斷言（frontend/dsl.md 模組「複習」能力「進度」）。
import { randomUUID } from 'node:crypto'
import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { entryOfAnyLanguage } from '../../shared/entries'
import { localDateTime } from '../../shared/testClock'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { reviewNext, reviewStatus, textOf } from './ReviewPage'

/** 第 n 次記得後的間隔天數（20261225-153844/FR-005）。 */
function intervalDays(times: number): number {
  return [1, 3, 7, 14, 30, 60][Math.min(times, 6) - 1] as number
}

interface Answer {
  readonly entryId: number
  readonly remembered: boolean
  readonly answerCount: number
  readonly at: number
  readonly now: number
}

async function answer(input: Answer): Promise<Record<string, unknown>> {
  const result = await api.post('/api/review/answers', {
    id: randomUUID(),
    entryId: input.entryId,
    remembered: input.remembered,
    answerCount: input.answerCount,
    answeredAt: localDateTime(input.at),
    now: localDateTime(input.now),
  })
  expect(result.status).toBe(200)
  return result.body as Record<string, unknown>
}

/** 讓這一筆已連續記得指定次數，到期日是今天加上 `dueInDays` 天（負數是已過期幾天）。 */
export async function seedStreak(
  world: World,
  text: string,
  times: number,
  dueInDays: number,
): Promise<void> {
  const entry = await entryOfAnyLanguage(text)
  const day = new Date(world.testNow)
  day.setHours(10, 0, 0, 0)
  day.setDate(day.getDate() + dueInDays)
  const days: number[] = []
  for (let streak = times; streak >= 1; streak -= 1) {
    day.setDate(day.getDate() - intervalDays(streak))
    days.unshift(day.getTime())
  }
  for (const [index, at] of days.entries()) {
    const body = await answer({
      entryId: entry.id,
      remembered: true,
      answerCount: index,
      at,
      now: at,
    })
    expect(body.counted).toBe(true)
    expect(body.streak).toBe(index + 1)
  }
}

export async function answerElsewhere(
  world: World,
  text: string,
  choice: string,
): Promise<void> {
  const entry = await entryOfAnyLanguage(text)
  const { nextCard } = await reviewNext(world)
  expect(nextCard?.entry.text).toBe(text)
  const body = await answer({
    entryId: entry.id,
    remembered: choice === textOf('website.review.remembered'),
    answerCount: nextCard?.answerCount ?? 0,
    at: world.testNow,
    now: world.testNow,
  })
  expect(body.counted).toBe(true)
}

export async function assertCounts(
  world: World,
  due: number,
  fresh: number,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-due')).toHaveText(
    textOf('website.review.due', { count: due }),
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-review-new')).toHaveText(
    textOf('website.review.new', { count: fresh }),
  )
  const status = await reviewStatus(world)
  expect([status.dueCount, status.newCount]).toEqual([due, fresh])
}

export async function assertNavCount(
  world: World,
  count: number | null,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-nav-review-label')).toBeVisible()
  const badge = page.getByTestId('web-nav-review-count')
  if (count === null) {
    await expect(page.getByTestId('web-review-progress')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
    await expect(badge).toHaveCount(0)
  } else {
    await expect(badge).toBeVisible({ timeout: UI_TIMEOUT_MS })
    await expect(badge).toHaveText(String(count))
    await expect(page.getByTestId('web-nav-review')).toHaveAttribute(
      'aria-label',
      textOf('website.nav.reviewWithDue', { count }),
    )
  }
  expect((await reviewStatus(world)).dueCount).toBe(count ?? 0)
}
