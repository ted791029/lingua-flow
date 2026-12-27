import { expect, type Locator, type Page } from '@playwright/test'
import { BACKEND_URL } from '../../../support/env'
import { findBuiltInText } from '../../shared/interfaceTranslations'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { navTexts, websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

interface PageInfo {
  readonly route: string
  readonly navCode: NavCode
  readonly navTestId: string
  readonly pageTestId: string
  readonly loadingTestIds: readonly string[]
}

type NavCode =
  | 'website.nav.home'
  | 'website.nav.vocabulary'
  | 'website.nav.review'
  | 'website.nav.settings'

const PAGES: readonly PageInfo[] = [
  {
    route: '/',
    navCode: 'website.nav.home',
    navTestId: 'web-nav-home',
    pageTestId: 'web-stats-page',
    loadingTestIds: ['web-time-loading', 'web-count-loading'],
  },
  {
    route: '/vocabulary',
    navCode: 'website.nav.vocabulary',
    navTestId: 'web-nav-vocabulary',
    pageTestId: 'web-vocab-page',
    loadingTestIds: ['web-vocab-loading'],
  },
  {
    route: '/review',
    navCode: 'website.nav.review',
    navTestId: 'web-nav-review',
    pageTestId: 'web-review-page',
    loadingTestIds: ['web-review-loading'],
  },
  {
    route: '/settings',
    navCode: 'website.nav.settings',
    navTestId: 'web-nav-settings',
    pageTestId: 'web-settings-page',
    loadingTestIds: ['web-settings-loading'],
  },
]

/** 側邊選單的文字所指的頁面，任何一種內建語言的文字都可以。 */
function infoOf(name: string): PageInfo {
  const { code } = findBuiltInText(
    name,
    PAGES.map((page) => page.navCode),
  )
  const info = PAGES.find((page) => page.navCode === code)
  if (info === undefined) {
    throw new Error(`網站沒有這一頁：${name}`)
  }
  return info
}

/** 分頁標題：和頁面名稱同一種語言的寫法。 */
function titleOf(name: string): string {
  const { translation } = findBuiltInText(
    name,
    PAGES.map((page) => page.navCode),
  )
  return (translation['website.documentTitle'] ?? '').replace('{page}', name)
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

/** 連結上的頁名：複習讀頁名那一段，連結內另有到期的張數。 */
function navNameOf(page: Page, info: PageInfo): Locator {
  return info.route === '/review'
    ? page.getByTestId('web-nav-review-label')
    : page.getByTestId(info.navTestId)
}

/** 複習頁載入完成後的幾種畫面。 */
async function waitForReviewContent(page: Page): Promise<void> {
  await expect(
    page
      .getByTestId('web-review-card')
      .or(page.getByTestId('web-review-no-learning'))
      .or(page.getByTestId('web-review-empty'))
      .or(page.getByTestId('web-review-nothing-today'))
      .or(page.getByTestId('web-review-load-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
}

/** 點側邊選單的連結，等到切換到該頁。 */
export async function clickNav(world: World, name: string): Promise<void> {
  const info = infoOf(name)
  const page = await websitePageOf(world)
  // 還沒開啟網站時（包括重新開啟瀏覽器之後）先到首頁
  if (!page.url().startsWith(BACKEND_URL)) {
    await page.goto(`${BACKEND_URL}/`)
    await expect(page.getByTestId('web-nav')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
  }
  const link = page.getByTestId(info.navTestId)
  await expect(navNameOf(page, info)).toHaveText(name, {
    timeout: UI_TIMEOUT_MS,
  })
  world.nativeChange = undefined
  const review = info.route === '/review'
  // 已在複習頁時等這次的回應，避免讀到上一次的畫面
  const reloaded =
    review && pathOf(page) === info.route
      ? page.waitForResponse(
          (response) => new URL(response.url()).pathname === '/api/review',
          { timeout: UI_TIMEOUT_MS },
        )
      : undefined
  await link.click()
  await reloaded
  await waitForPage(page, info)
  if (review) {
    await waitForReviewContent(page)
  }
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
  for (const other of PAGES) {
    if (other !== info) {
      await expect(page.getByTestId(other.pageTestId)).toHaveCount(0)
    }
  }
  await expect(page).toHaveTitle(titleOf(name))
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
  for (const other of PAGES) {
    const link = page.getByTestId(other.navTestId)
    if (other === info) {
      await expect(link).toHaveAttribute('aria-current', 'page', {
        timeout: UI_TIMEOUT_MS,
      })
      await expect(navNameOf(page, other)).toHaveText(name)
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
    'web-review-page',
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

/** 側邊選單由上而下的頁名；重新整理後仍相同。 */
export async function assertNavOrder(
  world: World,
  names: readonly string[],
): Promise<void> {
  const page = await websitePageOf(world)
  expect(await navTexts(page)).toEqual(names)
  await page.reload()
  await expect.poll(() => navTexts(page)).toEqual(names)
}
