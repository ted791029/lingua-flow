import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { gotoWebsite, websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

async function openAndWait(world: World, path: string): Promise<void> {
  world.nativeChange = undefined
  const page = await gotoWebsite(world, path)
  await expect(page.getByTestId('web-nav')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-count-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 在網站分頁前往 `/`，等到側邊選單出現且首頁的載入中提示消失。 */
export async function openWebsite(world: World): Promise<void> {
  await openAndWait(world, '/')
}

/** 前往網站中沒有對應頁面的路徑，等到側邊選單出現且載入中提示消失。 */
export async function openUnknownWebsitePath(world: World): Promise<void> {
  await openAndWait(world, '/no-such-page')
}

/** 頁首顯示當前學習語言的整段文字，並再讀 GET /api/settings 確認。 */
export async function assertHeaderLanguage(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const header = page.getByTestId('web-header-language')
  await expect(header).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(header).toHaveText(text)
  const settings = await api.settings()
  const match = /^學習語言：(.+)$/.exec(text)
  expect(settings.learningLanguage).toBe(
    match === null ? null : languageTag(match[1] ?? '').split('-')[0],
  )
}

/** 首頁的詞彙量卡片恰有一個摘要，三個數字與表格相同，並再讀 GET /api/vocabulary-counts 確認。 */
export async function assertHomeCounts(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  expect(rows).toHaveLength(1)
  const row = rows[0] as Record<string, string>
  const page = await websitePageOf(world)
  const summary = page
    .getByTestId('web-count-card')
    .getByTestId('web-count-summary')
  await expect(summary).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(summary.getByTestId('web-count-total')).toHaveText(
    row['總數'] ?? '',
  )
  await expect(summary.getByTestId('web-count-mastered')).toHaveText(
    row['已熟練'] ?? '',
  )
  await expect(summary.getByTestId('web-count-memorizing')).toHaveText(
    row['記憶中'] ?? '',
  )
  const result = await api.get('/api/vocabulary-counts')
  expect(result.status).toBe(200)
  const body = result.body as {
    language: string | null
    total: number
    mastered: number
    memorizing: number
  }
  expect(body.language).toBe((await api.settings()).learningLanguage)
  expect(body.total).toBe(Number(row['總數']))
  expect(body.mastered).toBe(Number(row['已熟練']))
  expect(body.memorizing).toBe(Number(row['記憶中']))
}
