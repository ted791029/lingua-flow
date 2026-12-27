// 複習頁各 driver 共用的定位、介面文字與服務查詢。
import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { builtInTranslation } from '../../shared/interfaceTranslations'
import { localDateTime } from '../../shared/testClock'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

export interface ReviewNextBody {
  readonly status: ReviewStatusBody
  readonly nextCard: {
    readonly entry: {
      readonly id: number
      readonly text: string
      readonly translation: string | null
    }
    readonly reading: string | null
    readonly answerCount: number
  } | null
}

export interface ReviewStatusBody {
  readonly dueCount: number
  readonly newCount: number
  readonly hasMemorizingEntries: boolean
}

/** zh-Hant 的介面文字，代入變動內容。 */
export function textOf(
  code: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  let text = builtInTranslation('zh-Hant')[code]
  if (text === undefined) {
    throw new Error(`沒有介面文字：${code}`)
  }
  for (const [name, value] of Object.entries(values)) {
    text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

const nowQuery = (world: World) =>
  `now=${encodeURIComponent(localDateTime(world.testNow))}`

async function getOk<T>(path: string): Promise<T> {
  const result = await api.get(path)
  if (result.status !== 200) {
    throw new Error(`GET ${path} 回應 ${result.status}`)
  }
  return result.body as T
}

export function reviewNext(world: World): Promise<ReviewNextBody> {
  return getOk(`/api/review?${nowQuery(world)}`)
}

export function reviewStatus(world: World): Promise<ReviewStatusBody> {
  return getOk(`/api/review/status?${nowQuery(world)}`)
}

/** 服務下一張卡片的文字是這個。 */
export async function expectNextCard(
  world: World,
  text: string,
): Promise<void> {
  expect((await reviewNext(world)).nextCard?.entry.text).toBe(text)
}

export interface Card {
  readonly page: Page
  readonly side: 'front' | 'back'
}

/** 網站分頁目前停在這個文字的卡片的指定面。 */
export async function expectCard(
  world: World,
  side: 'front' | 'back',
  text: string,
): Promise<Page> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    side,
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-review-text')).toHaveText(text, {
    timeout: UI_TIMEOUT_MS,
  })
  return page
}
