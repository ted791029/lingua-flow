import { expect, type Page } from '@playwright/test'
import { BACKEND_URL } from '../../support/env'
import { UI_TIMEOUT_MS } from './VideoDriver'
import type { World } from './World'

/** 網站分頁：沒有時在同一個瀏覽器情境開新分頁，之後的網站步驟都在這個分頁執行。 */
export async function websitePageOf(world: World): Promise<Page> {
  let page = world.websitePage
  if (page === undefined || page.isClosed()) {
    page = await newWebsitePage(world)
    world.websitePage = page
  }
  return page
}

/** 同一個瀏覽器情境的新分頁；時鐘是測試時刻（與插件測試版同一刻），「今天」「本週」才與插件記下的觀看當天一致。 */
async function newWebsitePage(world: World): Promise<Page> {
  const page = await world.browser.context.newPage()
  await page.clock.setFixedTime(world.testNow)
  return page
}

/** 跨視角確認：另開一個網站分頁前往 `path` 做檢查後關閉；目前的網站分頁不受影響。 */
export async function inAnotherWebsitePage(
  world: World,
  path: string,
  check: (page: Page) => Promise<void>,
): Promise<void> {
  const page = await newWebsitePage(world)
  try {
    await page.goto(`${BACKEND_URL}${path}`)
    await check(page)
  } finally {
    await page.close()
  }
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

/** 側邊選單四個連結的頁名，依畫面順序；複習讀頁名那一段，連結內另有到期的張數。 */
export async function navTexts(page: Page): Promise<string[]> {
  const links = page.getByTestId('web-nav').getByRole('link')
  await expect(links).toHaveCount(4, { timeout: UI_TIMEOUT_MS })
  return links.evaluateAll((elements) =>
    elements.map(
      (element) =>
        (
          element.querySelector('[data-testid="web-nav-review-label"]') ??
          element
        ).textContent ?? '',
    ),
  )
}
