import { expect, type Page } from '@playwright/test'
import { BACKEND_URL } from '../../support/env'
import { FIXED_NOW } from './PluginControl'
import { UI_TIMEOUT_MS } from './VideoDriver'
import type { World } from './World'

/** 網站分頁：沒有時在同一個瀏覽器情境開新分頁，之後的網站步驟都在這個分頁執行。 */
export async function websitePageOf(world: World): Promise<Page> {
  let page = world.websitePage
  if (page === undefined || page.isClosed()) {
    page = await world.browser.context.newPage()
    // 網站分頁的時鐘與插件測試版的時鐘同一刻，「今天」「本週」才與插件記下的觀看當天一致
    await page.clock.setFixedTime(FIXED_NOW)
    world.websitePage = page
  }
  return page
}

/** 在網站分頁前往 `path`。 */
export async function gotoWebsite(world: World, path: string): Promise<Page> {
  const page = await websitePageOf(world)
  await page.goto(`${BACKEND_URL}${path}`)
  return page
}

/** 前往設定頁並等到設定載入完成。 */
export async function openSettingsPage(world: World): Promise<Page> {
  const page = await gotoWebsite(world, '/settings')
  await expect(page.getByTestId('web-settings-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-settings-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  return page
}
