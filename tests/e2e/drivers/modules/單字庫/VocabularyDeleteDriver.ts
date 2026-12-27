import { expect } from '@playwright/test'
import { entryOf } from '../../shared/entries'
import { builtInTranslation } from '../../shared/interfaceTranslations'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 在網站的單字庫頁按某個單字或片語的「刪除」，等確認視窗出現。 */
export async function startDelete(world: World, text: string): Promise<void> {
  const page = await websitePageOf(world)
  const item = page.getByTestId('web-vocab-item').filter({
    has: page.getByTestId('web-vocab-text').getByText(text, { exact: true }),
  })
  await item.getByTestId('web-vocab-delete').click()
  await expect(page.getByTestId('web-delete-dialog')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  world.pendingDelete = text
}

/** 按確認視窗的「確認刪除」，等視窗關閉且被刪除的項目不在列表中。 */
export async function confirmDelete(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId('web-delete-confirm').click()
  await expect(page.getByTestId('web-delete-dialog')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  if (world.pendingDelete !== undefined) {
    await expect(
      page
        .getByTestId('web-vocab-text')
        .getByText(world.pendingDelete, { exact: true }),
    ).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
  }
}

/** 按確認視窗的「取消」，等視窗關閉。 */
export async function cancelDelete(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId('web-delete-cancel').click()
  await expect(page.getByTestId('web-delete-dialog')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function assertDeleteExplains(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-delete-dialog')).toBeVisible()
  await expect(page.getByTestId('web-delete-title')).toContainText(text)
  await expect(page.getByTestId('web-delete-detail')).toHaveText(
    builtInTranslation('zh-Hant')['website.vocabulary.delete.detail'] ?? '',
  )
  expect((await entryOf(text)).text).toBe(text)
}
