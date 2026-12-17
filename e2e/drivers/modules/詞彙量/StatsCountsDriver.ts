import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 統計頁的詞彙量表格列與表格相同，並再讀 GET /api/vocabulary-counts 確認。 */
export async function assertCounts(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePageOf(world)
  const shown = page.getByTestId('web-count-row')
  await expect(shown).toHaveCount(rows.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, row] of rows.entries()) {
    const line = shown.nth(index)
    await expect(line.getByTestId('web-count-language')).toHaveText(row['語言'])
    await expect(line.getByTestId('web-count-total')).toHaveText(row['總數'])
    await expect(line.getByTestId('web-count-mastered')).toHaveText(
      row['已熟練'],
    )
    await expect(line.getByTestId('web-count-memorizing')).toHaveText(
      row['記憶中'],
    )
  }
  // 再讀確認
  const result = await api.get('/api/vocabulary-counts')
  expect(result.status).toBe(200)
  const body = result.body as {
    language: string | null
    total: number
    mastered: number
    memorizing: number
  }
  for (const row of rows) {
    expect(body.language).toBe(languageTag(row['語言']).split('-')[0])
    expect(body.total).toBe(Number(row['總數']))
    expect(body.mastered).toBe(Number(row['已熟練']))
    expect(body.memorizing).toBe(Number(row['記憶中']))
  }
}
