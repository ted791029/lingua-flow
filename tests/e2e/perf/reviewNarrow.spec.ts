import type { Page } from '@playwright/test'
import { gotoWebsite, openSettingsPage } from '../drivers/shared/WebsiteDriver'
import { walkReadingScreens, walkVoiceScreens } from './voiceScreens'
import { walkReviewScreens, walkTranslationScreen } from './reviewScreens'
import { expect, report, startFrom, test } from './support'

// 20261225-153844/NFR-007：720px 以下時，側邊選單的四項與每個按鈕都可見、能按、沒有被遮住

const WIDTHS = [720, 390] as const
const NAV = ['home', 'vocabulary', 'review', 'settings']

/** 這個畫面上超出視窗、被遮住或停用的操作。 */
async function problemsOf(page: Page): Promise<string[]> {
  for (const name of NAV) {
    await expect(page.getByTestId(`web-nav-${name}`)).toBeVisible()
  }
  return page.evaluate(() => {
    const problems: string[] = []
    if (document.documentElement.scrollWidth > window.innerWidth) {
      problems.push('頁面有水平捲軸')
    }
    for (const element of document.querySelectorAll<HTMLElement>(
      'a, button, input, select, summary',
    )) {
      const name =
        element.getAttribute('data-testid') ??
        `${element.tagName}「${element.textContent?.trim()}」`
      // 收合的 details 內容不顯示，但仍量得到大小
      if (!element.checkVisibility()) {
        continue
      }
      element.scrollIntoView({ block: 'center' })
      const box = element.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) {
        continue
      }
      if (box.left < -0.5 || box.right > window.innerWidth + 0.5) {
        problems.push(`${name} 超出視窗`)
        continue
      }
      const top = document.elementFromPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      )
      // 停用的元素不一定接收指標事件，只檢查它沒有超出視窗
      const disabled = (element as HTMLButtonElement).disabled === true
      if (!disabled && (top === null || !element.contains(top))) {
        problems.push(`${name} 被遮住`)
      }
    }
    window.scrollTo(0, 0)
    return problems
  })
}

test('窄視窗時網站的操作都能使用', async ({ world }) => {
  await startFrom(world, '已有單字')
  const problems: string[] = []
  let screens = 0
  for (const width of WIDTHS) {
    const check = async (page: Page, screen: string) => {
      await page.setViewportSize({ width, height: 720 })
      screens += 1
      const found = await problemsOf(page)
      problems.push(...found.map((one) => `${width}px ${screen}：${one}`))
    }
    for (const [path, screen] of [
      ['/', '首頁'],
      ['/vocabulary', '單字庫'],
    ] as const) {
      const page = await gotoWebsite(world, path)
      await page.waitForLoadState('networkidle')
      await check(page, screen)
    }
    await check(await openSettingsPage(world), '設定頁')
    await walkReviewScreens(world, check)
    await walkTranslationScreen(world, check)
  }
  report('20261225-153844/NFR-007', { screens, problems: problems.length })
  expect(problems).toEqual([])
})

test('窄視窗時語音設定與多種標音的操作都能使用', async ({ world }) => {
  await startFrom(world, '已有單字')
  const problems: string[] = []
  let screens = 0
  for (const width of WIDTHS) {
    const check = async (page: Page, screen: string) => {
      await page.setViewportSize({ width, height: 720 })
      screens += 1
      const found = await problemsOf(page)
      problems.push(...found.map((one) => `${width}px ${screen}：${one}`))
    }
    await walkVoiceScreens(world, check)
    await walkReadingScreens(world, check)
  }
  report('20261230-233556/NFR-005', { screens, problems: problems.length })
  expect(problems).toEqual([])
})
