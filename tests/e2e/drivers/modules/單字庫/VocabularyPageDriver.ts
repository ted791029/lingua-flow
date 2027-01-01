import { localDateTime } from '../../shared/testClock'
import { expect, type Locator, type Page } from '@playwright/test'
import { BACKEND_URL } from '../../../support/env'
import { api } from '../../shared/ApiClient'
import { withoutSpeakerMarks } from '../../shared/speakerMarks'
import { builtInTranslation } from '../../shared/interfaceTranslations'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { statusValue } from './VocabularyPanelDriver'

async function websitePage(world: World) {
  let page = world.websitePage
  if (page === undefined || page.isClosed()) {
    page = await world.browser.context.newPage()
    world.websitePage = page
  }
  return page
}

// ---------------------------------------------------------------------------------------------
// 分頁（單字／片語）：標籤、面板與等待
// ---------------------------------------------------------------------------------------------

const TAB_TESTIDS = {
  單字: 'web-vocab-tab-words',
  片語: 'web-vocab-tab-phrases',
} as const
const PANEL_TESTIDS = {
  單字: 'web-vocab-words',
  片語: 'web-vocab-phrases',
} as const
const TAB_TYPES = { 單字: 'word', 片語: 'phrase' } as const

type TabName = keyof typeof TAB_TESTIDS

function tabOf(name: string): TabName {
  if (name !== '單字' && name !== '片語') {
    throw new Error(`未知的單字庫分頁：${name}`)
  }
  return name
}

/** 目前選取的分頁（以標籤的 aria-selected 判斷）。 */
async function selectedTab(page: Page): Promise<TabName> {
  const words = page.getByTestId(TAB_TESTIDS.單字)
  await expect(words).toBeVisible({ timeout: UI_TIMEOUT_MS })
  return (await words.getAttribute('aria-selected')) === 'true'
    ? '單字'
    : '片語'
}

/** 等選取中的分頁面板出現內容：不再忙碌的列表、分頁空狀態或沒有符合。 */
async function waitForPanelContent(page: Page, name: TabName): Promise<void> {
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(
    panel
      .getByTestId('web-vocab-list')
      .or(panel.getByTestId('web-vocab-section-empty'))
      .or(panel.getByTestId('web-vocab-no-match'))
      .first(),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(
    panel.locator('[data-testid="web-vocab-list"][aria-busy="true"]'),
  ).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
}

/** 等整頁載入完成：有分頁標籤與選取中的面板內容，或整頁的空狀態、尚未選擇學習語言。 */
async function waitForVocabularyContent(page: Page): Promise<void> {
  const wholePage = page
    .getByTestId('web-vocab-empty')
    .or(page.getByTestId('web-vocab-no-learning'))
  await expect(
    page.getByTestId('web-vocab-tabs').or(wholePage).first(),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  if ((await wholePage.count()) > 0) {
    return
  }
  await waitForPanelContent(page, await selectedTab(page))
}

export async function openVocabularyPage(world: World): Promise<void> {
  const page = await websitePage(world)
  await page.goto(`${BACKEND_URL}/vocabulary`)
  await expect(page.getByTestId('web-vocab-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await waitForVocabularyContent(page)
}

interface ExpectedItem {
  readonly text: string
  readonly translation: string
  readonly status: string
  readonly examples: string[]
}

/** 表格整理成項目：原文不是空白的列開始一筆，之後原文留白的列是同一筆的下一句例句。 */
function expectedItems(
  rows: ReadonlyArray<Record<string, string>>,
): ExpectedItem[] {
  const items: ExpectedItem[] = []
  for (const row of rows) {
    if ((row['原文'] ?? '').trim() !== '') {
      items.push({
        text: row['原文'],
        translation: row['翻譯'] ?? '',
        status: row['狀態'],
        examples: [row['例句']],
      })
    } else {
      items[items.length - 1].examples.push(row['例句'])
    }
  }
  return items
}

async function textsOf(locator: Locator): Promise<string[]> {
  return (await locator.allTextContents()).map((text) => text.trim())
}

/** 等到頁面不再忙碌，並確認選取中的分頁面板有內容。 */
export async function settleVocabularyPage(world: World): Promise<void> {
  const page = await websitePage(world)
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await waitForVocabularyContent(page)
}

// ---------------------------------------------------------------------------------------------
// 篩選與搜尋：兩個分頁共用條件，條件改變後兩個分頁都重新讀取
// ---------------------------------------------------------------------------------------------

function isVocabularyListResponse(
  url: string,
  type: 'word' | 'phrase',
): boolean {
  return (
    /\/api\/vocabulary\?/.test(url) &&
    new URL(url).searchParams.get('type') === type
  )
}

/** 做一個會讓兩個分頁重新讀取的操作，等兩個請求都回來與分頁標籤的筆數更新。 */
async function relist(
  world: World,
  action: () => Promise<void>,
): Promise<void> {
  const page = await websitePage(world)
  const words = page.waitForResponse(
    (response) => isVocabularyListResponse(response.url(), 'word'),
    { timeout: UI_TIMEOUT_MS },
  )
  const phrases = page.waitForResponse(
    (response) => isVocabularyListResponse(response.url(), 'phrase'),
    { timeout: UI_TIMEOUT_MS },
  )
  await action()
  await Promise.all([words, phrases])
  await settleVocabularyPage(world)
  await expectTabCounts(world)
}

export async function filterByStatus(
  world: World,
  status: string,
): Promise<void> {
  const page = await websitePage(world)
  await relist(world, async () => {
    await page
      .getByTestId('web-vocab-filter-status')
      .selectOption({ label: status })
  })
}

export async function searchFor(world: World, text: string): Promise<void> {
  const page = await websitePage(world)
  await relist(world, async () => {
    const input = page.getByTestId('web-vocab-search')
    await input.fill(text)
    await input.press('Enter')
  })
}

/** 畫面目前的狀態篩選與搜尋文字，換成 GET /api/vocabulary 的查詢字串（不含 type 與 page）。 */
async function screenConditions(world: World): Promise<URLSearchParams> {
  const page = await websitePage(world)
  const params = new URLSearchParams()
  const filter = page.getByTestId('web-vocab-filter-status')
  if ((await filter.count()) > 0) {
    const label =
      (await filter.locator('option:checked').textContent())?.trim() ?? ''
    if (label === '記憶中') {
      params.set('status', 'memorizing')
    } else if (label === '已熟練') {
      params.set('status', 'mastered')
    }
  }
  const search = page.getByTestId('web-vocab-search')
  if ((await search.count()) > 0) {
    const value = (await search.inputValue()).trim()
    if (value !== '') {
      params.set('search', value)
    }
  }
  return params
}

interface ApiItem {
  readonly id: number
  readonly text: string
  readonly translation: string | null
  readonly status: string
  readonly examples: ReadonlyArray<{ readonly original: string }>
}

async function apiPage(
  type: 'word' | 'phrase',
  params: URLSearchParams,
  page = 1,
): Promise<{ items: ApiItem[]; total: number }> {
  const query = new URLSearchParams(params)
  query.set('type', type)
  query.set('page', String(page))
  const result = await api.get(`/api/vocabulary?${query.toString()}`)
  expect(result.status).toBe(200)
  return result.body as { items: ApiItem[]; total: number }
}

// ---------------------------------------------------------------------------------------------
// 分頁操作：切換分頁、換頁、清除條件、另外加入大量項目
// ---------------------------------------------------------------------------------------------

/** 點分頁標籤，等該分頁選取且面板有內容（已選取時不再點）。 */
async function activateTab(page: Page, name: TabName): Promise<void> {
  const tab = page.getByTestId(TAB_TESTIDS[name])
  await expect(tab).toBeVisible({ timeout: UI_TIMEOUT_MS })
  if ((await tab.getAttribute('aria-selected')) !== 'true') {
    await tab.click()
  }
  await expect(tab).toHaveAttribute('aria-selected', 'true', {
    timeout: UI_TIMEOUT_MS,
  })
  await waitForPanelContent(page, name)
}

export async function switchTab(world: World, name: string): Promise<void> {
  const page = await websitePage(world)
  await activateTab(page, tabOf(name))
}

export async function switchPage(
  world: World,
  pageNumber: number,
): Promise<void> {
  const page = await websitePage(world)
  const name = await selectedTab(page)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  await panel
    .getByTestId('web-vocab-page-select')
    .selectOption(String(pageNumber))
  await expect(panel.getByTestId('web-vocab-page-current')).toHaveText(
    new RegExp(`^第 ${pageNumber} 頁`),
    { timeout: UI_TIMEOUT_MS },
  )
  await waitForPanelContent(page, name)
}

export async function clearConditions(world: World): Promise<void> {
  const page = await websitePage(world)
  const name = await selectedTab(page)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  await panel.getByTestId('web-vocab-clear').click()
  await expect(page.getByTestId('web-vocab-search')).toHaveValue('', {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(panel.getByTestId('web-vocab-no-match')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await waitForPanelContent(page, name)
}

/** 另外加入多筆測試項目：單字為 `testwordNN`，片語為 `test phrase NN`，序號兩位數，都不在測試辭典中。 */
export async function addBulkEntries(
  world: World,
  status: string,
  count: number,
  language: string,
  type: 'word' | 'phrase',
): Promise<void> {
  const tag = languageTag(language)
  for (let index = 0; index < count; index += 1) {
    const serial = String(index + 1).padStart(2, '0')
    const text = type === 'word' ? `testword${serial}` : `test phrase ${serial}`
    const result = await api.post('/api/vocabulary', {
      text,
      type,
      language: tag,
      status: statusValue(status),
      example: { original: `This is ${text}.` },
      now: localDateTime(world.testNow),
    })
    if (result.status !== 201) {
      throw new Error(`另外加入 ${text} 回應 ${result.status}`)
    }
  }
}

// ---------------------------------------------------------------------------------------------
// 列表斷言
// ---------------------------------------------------------------------------------------------

/** 項目的狀態，與它在目前介面語言看得到的文字。 */
async function assertStatus(
  page: Page,
  row: Locator,
  status: string,
): Promise<void> {
  const value = statusValue(status)
  const label = row.getByTestId('web-vocab-status')
  await expect(label).toHaveAttribute('data-status', value)
  const interfaceLanguage = await page.evaluate(
    () => document.documentElement.lang,
  )
  await expect(label).toHaveText(
    builtInTranslation(interfaceLanguage)[`common.status.${value}`] ?? '',
  )
}

/** 比對一個分頁面板內的項目與表格（回應斷言）與同條件的 API 第 1 頁（再讀確認）。 */
async function assertPanelItems(
  world: World,
  name: TabName,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  const expected = expectedItems(rows)
  await settleVocabularyPage(world)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  const items = panel.getByTestId('web-vocab-item')
  await expect(items).toHaveCount(expected.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, item] of expected.entries()) {
    const row = items.nth(index)
    await expect(row.getByTestId('web-vocab-text')).toHaveText(item.text)
    await expect(row.getByTestId('web-vocab-translation')).toHaveText(
      item.translation,
    )
    await assertStatus(page, row, item.status)
    await expect(row.getByTestId('web-example-item')).toHaveCount(
      item.examples.length,
    )
    expect(await textsOf(row.getByTestId('web-example-original'))).toEqual(
      item.examples,
    )
  }
  // 再讀確認：切換狀態後該筆留在原位，即使不再符合狀態篩選，所以只以搜尋文字讀取，再取出畫面上的那幾筆
  const conditions = await screenConditions(world)
  conditions.delete('status')
  const shown = new Set(expected.map((item) => item.text))
  const stored = (await apiPage(TAB_TYPES[name], conditions)).items.filter(
    (item) => shown.has(item.text),
  )
  expect(
    stored.map((item) => ({
      text: item.text,
      translation: item.translation ?? '',
      status: item.status,
      examples: item.examples.map((example) => example.original),
    })),
  ).toEqual(
    expected.map((item) => ({
      text: item.text,
      translation: item.translation,
      status: statusValue(item.status),
      examples: item.examples,
    })),
  )
}

export async function assertVocabularyList(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  await settleVocabularyPage(world)
  await assertPanelItems(world, await selectedTab(page), rows)
}

export async function assertTab(
  world: World,
  tabName: string,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const name = tabOf(tabName)
  const page = await websitePage(world)
  await activateTab(page, name)
  await assertPanelItems(world, name, rows)
}

export async function assertTabCount(
  world: World,
  tabName: string,
  total: number,
  pageNumber: number,
): Promise<void> {
  const name = tabOf(tabName)
  const page = await websitePage(world)
  await activateTab(page, name)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  await expect(panel.getByTestId('web-vocab-total')).toHaveText(
    `共 ${total} 筆`,
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(panel.getByTestId('web-vocab-page-current')).toHaveText(
    new RegExp(`^第 ${pageNumber} 頁`),
    { timeout: UI_TIMEOUT_MS },
  )
  // 再讀確認
  const result = await apiPage(
    TAB_TYPES[name],
    await screenConditions(world),
    pageNumber,
  )
  expect(result.total).toBe(total)
  const first = await panel.getByTestId('web-vocab-text').first().textContent()
  expect(result.items[0]?.text).toBe(first?.trim())
}

/** 目前的分頁：標籤與面板的呈現，重新整理後仍是同一個分頁（目前的分頁記在網址）。 */
export async function assertCurrentTab(
  world: World,
  tabName: string,
): Promise<void> {
  const name = tabOf(tabName)
  const other: TabName = name === '單字' ? '片語' : '單字'
  const page = await websitePage(world)
  const check = async () => {
    await expect(page.getByTestId(TAB_TESTIDS[name])).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: UI_TIMEOUT_MS },
    )
    await expect(page.getByTestId(PANEL_TESTIDS[name])).toBeVisible()
    await expect(page.getByTestId(TAB_TESTIDS[other])).toHaveAttribute(
      'aria-selected',
      'false',
    )
    await expect(page.getByTestId(PANEL_TESTIDS[other])).toBeHidden()
  }
  await check()
  // 跨視角：重新整理後仍是同一個分頁
  await page.reload()
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await waitForVocabularyContent(page)
  await check()
}

/** 兩個分頁標籤的筆數等於符合目前條件的筆數（以 API 再讀確認）。 */
async function expectTabCounts(
  world: World,
  expected?: ReadonlyArray<{ tab: TabName; count: number }>,
): Promise<void> {
  const page = await websitePage(world)
  if ((await page.getByTestId('web-vocab-tabs').count()) === 0) {
    return
  }
  const conditions = await screenConditions(world)
  for (const name of ['單字', '片語'] as const) {
    const total =
      expected?.find((row) => row.tab === name)?.count ??
      (await apiPage(TAB_TYPES[name], conditions)).total
    await expect(
      page.getByTestId(TAB_TESTIDS[name]).getByTestId('web-vocab-tab-count'),
    ).toHaveText(String(total), { timeout: UI_TIMEOUT_MS })
  }
}

export async function assertTabCounts(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  await settleVocabularyPage(world)
  const tabs = page.getByTestId('web-vocab-tabs')
  const expected = rows.map((row) => ({
    tab: tabOf(row['分頁']),
    count: Number(row['筆數']),
  }))
  await expect(
    tabs.locator(
      '[data-testid="web-vocab-tab-words"], [data-testid="web-vocab-tab-phrases"]',
    ),
  ).toHaveCount(expected.length, { timeout: UI_TIMEOUT_MS })
  await expectTabCounts(world, expected)
  // 再讀確認
  const conditions = await screenConditions(world)
  for (const row of expected) {
    expect((await apiPage(TAB_TYPES[row.tab], conditions)).total).toBe(
      row.count,
    )
  }
}

function itemOf(page: Page, text: string): Locator {
  return page.getByTestId('web-vocab-item').filter({
    has: page.getByTestId('web-vocab-text').getByText(text, { exact: true }),
  })
}

/** 整份單字庫中同文字（不分大小寫）的一筆：id 與所在分頁的 type。 */
export async function locateEntry(
  text: string,
): Promise<{ id: number; type: 'word' | 'phrase' }> {
  const result = await api.get('/api/vocabulary/all')
  expect(result.status).toBe(200)
  const items = (
    result.body as {
      items: Array<{ id: number; text: string; type: 'word' | 'phrase' }>
    }
  ).items
  const found = items.find(
    (item) => item.text.toLowerCase() === text.toLowerCase(),
  )
  if (found === undefined) {
    throw new Error(`單字庫沒有：${text}`)
  }
  return found
}

export async function toggleItemStatus(
  world: World,
  text: string,
  status: string,
): Promise<void> {
  const page = await websitePage(world)
  const item = itemOf(page, text)
  await item.getByTestId('web-vocab-toggle-status').click()
  await expect(item.getByTestId('web-vocab-status')).toHaveAttribute(
    'data-status',
    statusValue(status),
    { timeout: UI_TIMEOUT_MS },
  )
}

/** `stripMarks`：預期存的例句帶有換人說話的符號時，比對前先去掉。 */
function describeItems(
  items: ReadonlyArray<ApiItem>,
  stripMarks: boolean,
): string[] {
  return items.map(
    (item) =>
      `${item.text}|${item.translation ?? ''}|${item.status}|${item.examples.map((e) => (stripMarks ? withoutSpeakerMarks(e.original) : e.original)).join('/')}`,
  )
}

export async function assertItem(
  world: World,
  text: string,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  const expected = expectedItems(rows)
  expect(expected).toHaveLength(1)
  const [item] = expected
  expect(item.text).toBe(text)
  const { type } = await locateEntry(text)
  await activateTab(page, type === 'word' ? '單字' : '片語')
  const row = itemOf(page, text)
  await expect(row).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(row.getByTestId('web-vocab-translation')).toHaveText(
    item.translation,
    { timeout: UI_TIMEOUT_MS },
  )
  await assertStatus(page, row, item.status)
  await expect(row.getByTestId('web-example-item')).toHaveCount(
    item.examples.length,
  )
  expect(await textsOf(row.getByTestId('web-example-original'))).toEqual(
    item.examples,
  )
  // 再讀確認
  const result = await apiPage(type, new URLSearchParams({ search: text }))
  const stored = result.items.find(
    (candidate) => candidate.text.toLowerCase() === text.toLowerCase(),
  )
  expect(stored).toBeDefined()
  expect(
    describeItems(
      stored === undefined ? [] : [stored],
      world.storedWithSpeakerMarks.has(text),
    ),
  ).toEqual([
    `${item.text}|${item.translation}|${statusValue(item.status)}|${item.examples.join('/')}`,
  ])
}

/**
 * 畫面上這一筆只有一句例句、顯示時不含換人說話的符號；存的例句原封不動。
 */
export async function assertStoredExample(
  world: World,
  text: string,
  example: string,
): Promise<void> {
  const page = await websitePage(world)
  const { type } = await locateEntry(text)
  await activateTab(page, type === 'word' ? '單字' : '片語')
  const row = itemOf(page, text)
  await expect(row).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(row.getByTestId('web-example-original')).toHaveText(
    [withoutSpeakerMarks(example)],
    { timeout: UI_TIMEOUT_MS },
  )
  // 再讀確認
  const result = await apiPage(type, new URLSearchParams({ search: text }))
  const stored = result.items.find(
    (candidate) => candidate.text.toLowerCase() === text.toLowerCase(),
  )
  expect(stored?.examples.map((item) => item.original)).toEqual([example])
}

export async function assertNotice(world: World, 提示: string): Promise<void> {
  const page = await websitePage(world)
  if (提示 === '單字庫還沒有內容') {
    await expect(page.getByTestId('web-vocab-empty')).toHaveText(提示, {
      timeout: UI_TIMEOUT_MS,
    })
    for (const testId of [
      'web-vocab-tabs',
      'web-vocab-words',
      'web-vocab-phrases',
      'web-vocab-pagination',
    ]) {
      await expect(page.getByTestId(testId)).toHaveCount(0)
    }
    // 再讀確認
    for (const type of ['word', 'phrase'] as const) {
      expect((await apiPage(type, new URLSearchParams())).total).toBe(0)
    }
    return
  }
  if (提示 === '翻譯不能是空白') {
    const error = page.getByTestId('web-vocab-translation-error')
    await expect(error).toBeVisible({ timeout: UI_TIMEOUT_MS })
    await expect(error).toHaveText(提示)
    await expect(page.getByTestId('web-vocab-translation-input')).toBeVisible()
    // 再讀確認
    const text = world.pendingTranslationText
    if (text === undefined || world.translationBefore === undefined) {
      throw new Error('還沒有修改過單字庫項目的翻譯')
    }
    const { type } = await locateEntry(text)
    const result = await apiPage(type, new URLSearchParams({ search: text }))
    const stored = result.items.find(
      (candidate) => candidate.text.toLowerCase() === text.toLowerCase(),
    )
    expect(stored?.translation ?? '').toBe(world.translationBefore)
    return
  }
  const name = await selectedTab(page)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  if (提示 === '沒有符合的單字' || 提示 === '沒有符合的片語') {
    await expect(panel.getByTestId('web-vocab-no-match')).toHaveText(提示, {
      timeout: UI_TIMEOUT_MS,
    })
    await expect(panel.getByTestId('web-vocab-clear')).toBeVisible()
  } else {
    // 分頁空狀態的說明
    await expect(panel.getByTestId('web-vocab-section-empty')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
    await expect(
      panel.getByTestId('web-vocab-section-empty-detail'),
    ).toContainText(提示)
    await expect(panel.getByTestId('web-vocab-item')).toHaveCount(0)
    await expect(panel.getByTestId('web-vocab-pagination')).toHaveCount(0)
    await expect(page.getByTestId('web-vocab-tabs')).toBeVisible()
  }
  // 再讀確認
  const result = await apiPage(TAB_TYPES[name], await screenConditions(world))
  expect(result.total).toBe(0)
}

/** 提示與清除條件的操作：沒有符合的提示、可按的清除鈕，面板內沒有項目與分頁，分頁標籤仍在。 */
export async function assertNoMatchWithClear(
  world: World,
  提示: string,
): Promise<void> {
  const page = await websitePage(world)
  await settleVocabularyPage(world)
  const name = await selectedTab(page)
  const panel = page.getByTestId(PANEL_TESTIDS[name])
  await expect(panel.getByTestId('web-vocab-no-match')).toHaveText(提示, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(panel.getByTestId('web-vocab-clear')).toBeEnabled()
  await expect(panel.getByTestId('web-vocab-item')).toHaveCount(0)
  await expect(panel.getByTestId('web-vocab-pagination')).toHaveCount(0)
  await expect(page.getByTestId('web-vocab-tabs')).toBeVisible()
  // 再讀確認
  const result = await apiPage(TAB_TYPES[name], await screenConditions(world))
  expect(result.total).toBe(0)
}

/** 把某一筆的翻譯改為新的翻譯：保存修改前畫面上的翻譯，等輸入框關閉或出現錯誤。 */
export async function editTranslation(
  world: World,
  text: string,
  translation: string,
): Promise<void> {
  const page = await websitePage(world)
  const item = itemOf(page, text)
  world.translationBefore =
    (await item.getByTestId('web-vocab-translation').textContent())?.trim() ??
    ''
  world.pendingTranslationText = text
  await item.getByTestId('web-vocab-translation-edit').click()
  const input = item.getByTestId('web-vocab-translation-input')
  await input.fill('')
  await input.fill(translation)
  await item.getByTestId('web-vocab-translation-save').click()
  await expect(
    input.or(page.getByTestId('web-vocab-translation-error')).first(),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  if (translation.trim() !== '') {
    await expect(input).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
  }
}

export { itemOf, websitePage as websitePageForVocabulary }

/** 選取中的分頁逐筆顯示的原文、翻譯與狀態文字，並再讀 GET /api/vocabulary 確認。 */
export async function assertVocabularyTexts(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  const name = await selectedTab(page)
  await waitForPanelContent(page, name)
  const items = page
    .getByTestId(PANEL_TESTIDS[name])
    .getByTestId('web-vocab-item')
  await expect(items).toHaveCount(rows.length, { timeout: UI_TIMEOUT_MS })
  const { items: saved } = await apiPage(TAB_TYPES[name], new URLSearchParams())
  expect(saved).toHaveLength(rows.length)
  for (const [index, row] of rows.entries()) {
    const item = items.nth(index)
    const status = item.getByTestId('web-vocab-status')
    await expect(item.getByTestId('web-vocab-text')).toHaveText(row['原文'])
    await expect(item.getByTestId('web-vocab-translation')).toHaveText(
      row['翻譯'],
    )
    await expect(status).toHaveText(row['狀態的文字'])
    expect(saved[index]).toMatchObject({
      text: row['原文'],
      translation: row['翻譯'],
      status: await status.getAttribute('data-status'),
    })
  }
}

/** 該分頁以介面語言寫出的整段筆數；還沒有選取時先切換過去。 */
export async function assertTotalText(
  world: World,
  tab: string,
  text: string,
): Promise<void> {
  const page = await websitePage(world)
  const name = tabOf(tab)
  await activateTab(page, name)
  await expect(
    page.getByTestId(PANEL_TESTIDS[name]).getByTestId('web-vocab-total'),
  ).toHaveText(text, { timeout: UI_TIMEOUT_MS })
  const { total } = await apiPage(TAB_TYPES[name], new URLSearchParams())
  expect(total).toBe(Number.parseInt(text, 10))
}
