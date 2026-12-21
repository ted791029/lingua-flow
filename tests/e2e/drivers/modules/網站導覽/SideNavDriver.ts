import { expect, type Page } from '@playwright/test'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

type SitePage = '首頁' | '單字庫' | '設定'

interface PageInfo {
  readonly route: string
  readonly navTestId: string
  readonly pageTestId: string
  readonly loadingTestIds: readonly string[]
  readonly title: string
}

const PAGES: Readonly<Record<SitePage, PageInfo>> = {
  首頁: {
    route: '/',
    navTestId: 'web-nav-home',
    pageTestId: 'web-stats-page',
    loadingTestIds: ['web-time-loading', 'web-count-loading'],
    title: '首頁｜LinguaFlow',
  },
  單字庫: {
    route: '/vocabulary',
    navTestId: 'web-nav-vocabulary',
    pageTestId: 'web-vocab-page',
    loadingTestIds: ['web-vocab-loading'],
    title: '單字庫｜LinguaFlow',
  },
  設定: {
    route: '/settings',
    navTestId: 'web-nav-settings',
    pageTestId: 'web-settings-page',
    loadingTestIds: ['web-settings-loading'],
    title: '設定｜LinguaFlow',
  },
}

function infoOf(name: string): PageInfo {
  const info = PAGES[name as SitePage]
  if (info === undefined) {
    throw new Error(`網站沒有這一頁：${name}`)
  }
  return info
}

function pathOf(page: Page): string {
  return new URL(page.url()).pathname
}

/** 等到網址是該頁的路由、該頁出現且載入中提示都不存在。 */
async function waitForPage(page: Page, info: PageInfo): Promise<void> {
  await expect
    .poll(() => pathOf(page), { timeout: UI_TIMEOUT_MS })
    .toBe(info.route)
  await expect(page.getByTestId(info.pageTestId)).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  for (const testId of info.loadingTestIds) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
}

/** 點側邊選單的連結，等到切換到該頁。 */
export async function clickNav(world: World, name: string): Promise<void> {
  const info = infoOf(name)
  const page = await websitePageOf(world)
  await page.getByTestId(info.navTestId).click()
  await waitForPage(page, info)
}

/** 依表格順序逐一點側邊選單的連結。 */
export async function clickNavInOrder(
  world: World,
  names: readonly string[],
): Promise<void> {
  for (const name of names) {
    await clickNav(world, name)
  }
}

/** 不使用滑鼠：從頁面開頭反覆按 Tab 直到該連結取得焦點，再按 Enter。 */
export async function chooseNavByKeyboard(
  world: World,
  name: string,
): Promise<void> {
  const info = infoOf(name)
  const page = await websitePageOf(world)
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  })
  const link = page.getByTestId(info.navTestId)
  let focused = false
  for (let presses = 0; presses < 20 && !focused; presses += 1) {
    await page.keyboard.press('Tab')
    focused = await link.evaluate(
      (element) => element === document.activeElement,
    )
  }
  expect(focused, `按 20 次 Tab 仍沒有取得焦點：「${name}」`).toBe(true)
  await page.keyboard.press('Enter')
  await waitForPage(page, info)
}

async function assertShowing(page: Page, name: string): Promise<void> {
  const info = infoOf(name)
  await expect
    .poll(() => pathOf(page), { timeout: UI_TIMEOUT_MS })
    .toBe(info.route)
  await expect(page.getByTestId(info.pageTestId)).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  for (const [other, otherInfo] of Object.entries(PAGES)) {
    if (other !== name) {
      await expect(page.getByTestId(otherInfo.pageTestId)).toHaveCount(0)
    }
  }
  await expect(page).toHaveTitle(info.title)
}

/** 網站顯示該頁：路由、頁面元素與分頁標題；重新整理後仍相同。 */
export async function assertSiteShows(
  world: World,
  name: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await assertShowing(page, name)
  await page.reload()
  await assertShowing(page, name)
}

async function assertCurrentNav(page: Page, name: string): Promise<void> {
  const info = infoOf(name)
  await expect(page.getByTestId('web-nav')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  for (const other of Object.values(PAGES)) {
    const link = page.getByTestId(other.navTestId)
    if (other === info) {
      await expect(link).toHaveAttribute('aria-current', 'page', {
        timeout: UI_TIMEOUT_MS,
      })
      await expect(link).toHaveText(name)
    } else {
      await expect(link).not.toHaveAttribute('aria-current', 'page')
    }
  }
}

/** 側邊選單只有該頁的連結標示為目前頁；重新整理後仍相同。 */
export async function assertNavCurrent(
  world: World,
  name: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await assertCurrentNav(page, name)
  await page.reload()
  await assertCurrentNav(page, name)
}

async function assertNavAboveContent(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0))
  const nav = page.getByTestId('web-nav')
  await expect(nav).toBeVisible({ timeout: UI_TIMEOUT_MS })
  let content = page.getByTestId('web-stats-page')
  for (const testId of [
    'web-stats-page',
    'web-vocab-page',
    'web-settings-page',
  ]) {
    const candidate = page.getByTestId(testId)
    if ((await candidate.count()) > 0) {
      content = candidate
    }
  }
  await expect(content).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const navBox = await nav.boundingBox()
  const contentBox = await content.boundingBox()
  expect(navBox).not.toBeNull()
  expect(contentBox).not.toBeNull()
  if (navBox === null || contentBox === null) {
    return
  }
  expect(navBox.y + navBox.height).toBeLessThanOrEqual(contentBox.y + 0.5)
}

/** 窄視窗時側邊選單排在內容上方，兩者沒有重疊；重新整理後仍相同。 */
export async function assertNavAbove(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await assertNavAboveContent(page)
  await page.reload()
  await assertNavAboveContent(page)
}
