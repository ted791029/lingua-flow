import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import {
  inAnotherWebsitePage,
  navTexts,
  websitePageOf,
} from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 儲存母語後網站換成新的介面語言的時限（20261225-153802/SC-003）。 */
const SWITCH_LIMIT_MS = 1_000

/** 網站介面語言.feature 的 `# 預設值：` 註解寫的今天。 */
const TODAY = '2026-12-16'

const NAV_CODES = [
  'website.nav.home',
  'website.nav.vocabulary',
  'website.nav.review',
  'website.nav.settings',
] as const

const LOADING_TEST_IDS = [
  'web-time-loading',
  'web-count-loading',
  'web-vocab-loading',
  'web-review-loading',
  'web-settings-loading',
]

declare global {
  interface Window {
    /** 這次載入期間側邊選單出現過的每一組文字。 */
    linguaflowNavTexts?: string[][]
  }
}

function splitNavTexts(text: string): string[] {
  return text.split('、')
}

/** 從文件開始就記下側邊選單每次改變後的文字；重複註冊時只留一份紀錄。 */
function recordNavTexts(): void {
  if (window.linguaflowNavTexts !== undefined) {
    return
  }
  const seen: string[][] = []
  window.linguaflowNavTexts = seen
  new MutationObserver(() => {
    const texts = [
      ...document.querySelectorAll('[data-testid="web-nav"] a'),
    ].map(
      (link) =>
        (link.querySelector('[data-testid="web-nav-review-label"]') ?? link)
          .textContent ?? '',
    )
    const isNew = JSON.stringify(texts) !== JSON.stringify(seen.at(-1))
    if (texts.some((text) => text !== '') && isNew) {
      seen.push(texts)
    }
  }).observe(document, { childList: true, characterData: true, subtree: true })
}

/** 重新整理網站分頁，記下這次載入期間側邊選單出現過的文字。 */
export async function reloadWebsite(world: World): Promise<void> {
  const page = await websitePageOf(world)
  world.nativeChange = undefined
  await page.addInitScript(recordNavTexts)
  await page.reload()
  await expect(page.getByTestId('web-nav')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  for (const testId of LOADING_TEST_IDS) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
}

async function expectNavTexts(
  page: Page,
  expected: readonly string[],
): Promise<void> {
  await expect
    .poll(() => navTexts(page), { timeout: UI_TIMEOUT_MS })
    .toEqual(expected)
}

/** 側邊選單的四個連結依序是這些文字；剛儲存母語而換了介面語言時，完成訊息出現當下就已換好，且沒有超過時限。 */
export async function assertNavTexts(
  world: World,
  text: string,
): Promise<void> {
  const expected = splitNavTexts(text)
  await expectNavTexts(await websitePageOf(world), expected)
  const change = world.nativeChange
  if (
    change?.completed !== undefined &&
    JSON.stringify(change.navTextsBefore) !== JSON.stringify(expected)
  ) {
    expect(change.completed.navTexts).toEqual(expected)
    expect(change.completed.elapsedMs).toBeLessThanOrEqual(SWITCH_LIMIT_MS)
  }
  await inAnotherWebsitePage(world, '/', (page) =>
    expectNavTexts(page, expected),
  )
}

interface InterfaceTextsBody {
  readonly layers: ReadonlyArray<{
    readonly texts: Readonly<Record<string, string>>
  }>
}

/** 重新整理期間側邊選單只出現過這些文字，並再讀 GET /api/interface-texts 確認。 */
export async function assertNavTextsFromFirstPaint(
  world: World,
  text: string,
): Promise<void> {
  const expected = splitNavTexts(text)
  const page = await websitePageOf(world)
  const seen = await page.evaluate(() => window.linguaflowNavTexts ?? [])
  expect(seen).toEqual([expected])
  await expectNavTexts(page, expected)
  const result = await api.get('/api/interface-texts')
  expect(result.status).toBe(200)
  const { layers } = result.body as InterfaceTextsBody
  expect(
    NAV_CODES.map(
      (code) => layers.find((layer) => code in layer.texts)?.texts[code],
    ),
  ).toEqual(expected)
}

/** 設定頁儲存母語後的整段說明，並再讀 GET /api/settings 確認。 */
export async function assertSettingsExplains(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-settings-message')).toHaveText(text, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-native-error')).toHaveCount(0)
  expect((await api.settings()).nativeLanguage).toBe(world.nativeChange?.tag)
}

/** 母語的選單中，表格列出的語言以自己的文字顯示並標示自己的語言。 */
export async function assertNativeOptions(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const check = async (page: Page) => {
    const select = page.getByTestId('web-native-select')
    await expect(select).toBeVisible({ timeout: UI_TIMEOUT_MS })
    for (const row of rows) {
      const tag = languageTag(row['語言'] ?? '')
      const option = select.locator(`option[value="${tag}"]`)
      await expect(option).toHaveCount(1)
      await expect(option).toHaveText(row['名稱'] ?? '')
      await expect(option).toHaveAttribute('lang', tag)
    }
  }
  await check(await websitePageOf(world))
  await inAnotherWebsitePage(world, '/settings', check)
}

/** 首頁目前期間的整段日期文字；網站分頁的今天必須是 feature 寫的那一天。 */
export async function assertHomeDate(
  world: World,
  text: string,
): Promise<void> {
  const check = async (page: Page) => {
    const today = await page.evaluate(() => {
      const now = new Date()
      const pad = (n: number) => String(n).padStart(2, '0')
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    })
    expect(today).toBe(TODAY)
    const label = page.getByTestId('web-period-label')
    await expect(label).toBeVisible({ timeout: UI_TIMEOUT_MS })
    // toHaveText 會把連續的空白合併成一個
    await expect(label).toHaveText(text)
  }
  await check(await websitePageOf(world))
  await inAnotherWebsitePage(world, '/', check)
}
