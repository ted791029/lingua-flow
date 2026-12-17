import { expect, type Locator } from '@playwright/test'
import { BACKEND_URL } from '../../../support/env'
import { api } from '../../shared/ApiClient'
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

export async function openVocabularyPage(world: World): Promise<void> {
  const page = await websitePage(world)
  await page.goto(`${BACKEND_URL}/vocabulary`)
  await expect(page.getByTestId('web-vocab-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page
      .getByTestId('web-vocab-words')
      .getByTestId('web-vocab-list')
      .or(
        page
          .getByTestId('web-vocab-words')
          .getByTestId('web-vocab-section-empty'),
      )
      .or(page.getByTestId('web-vocab-empty'))
      .or(page.getByTestId('web-vocab-no-match'))
      .or(page.getByTestId('web-vocab-no-learning')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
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

export async function assertVocabularyList(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = await websitePage(world)
  const expected = expectedItems(rows)
  await settleVocabularyPage(world)
  const items = page.getByTestId('web-vocab-item')
  await expect(items).toHaveCount(expected.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, item] of expected.entries()) {
    const row = items.nth(index)
    await expect(row.getByTestId('web-vocab-text')).toHaveText(item.text)
    if (item.translation === '') {
      await expect(row.getByTestId('web-vocab-translation')).toHaveText('')
    } else {
      await expect(row.getByTestId('web-vocab-translation')).toHaveText(
        item.translation,
      )
    }
    const status = row.getByTestId('web-vocab-status')
    await expect(status).toHaveText(item.status)
    await expect(status).toHaveAttribute(
      'data-status',
      statusValue(item.status),
    )
    await expect(row.getByTestId('web-example-item')).toHaveCount(
      item.examples.length,
    )
    expect(await textsOf(row.getByTestId('web-example-original'))).toEqual(
      item.examples,
    )
  }
  // 再讀確認：兩個區塊的 API 結果接起來與表格相同
  const apiItems: ApiItem[] = []
  // 切換狀態後該筆留在原位，即使不再符合狀態篩選，所以只以搜尋文字讀取，再取出畫面上的那幾筆
  const conditions = await screenConditions(world)
  conditions.delete('status')
  for (const type of ['word', 'phrase'] as const) {
    apiItems.push(...(await apiPage(type, conditions)).items)
  }
  const shown = new Set(expected.map((item) => item.text))
  expect(
    apiItems
      .filter((item) => shown.has(item.text))
      .map((item) => ({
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

// ---------------------------------------------------------------------------------------------
// 管理單字庫（UI-06）：篩選、搜尋、切換狀態、區塊、單筆內容、提示、修改翻譯
// ---------------------------------------------------------------------------------------------

const SECTION_TESTIDS = {
  單字: 'web-vocab-words',
  片語: 'web-vocab-phrases',
} as const
const SECTION_TYPES = { 單字: 'word', 片語: 'phrase' } as const

function sectionOf(name: string): '單字' | '片語' {
  if (name !== '單字' && name !== '片語') {
    throw new Error(`未知的單字庫區塊：${name}`)
  }
  return name
}

/** 等到兩個區塊都不再忙碌（沒有項目的區塊顯示 `web-vocab-section-empty`，或整頁顯示 `web-vocab-no-match`）。 */
export async function settleVocabularyPage(world: World): Promise<void> {
  const page = await websitePage(world)
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page.locator('[data-testid="web-vocab-list"][aria-busy="true"]'),
  ).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page
      .getByTestId('web-vocab-words')
      .getByTestId('web-vocab-list')
      .or(
        page
          .getByTestId('web-vocab-words')
          .getByTestId('web-vocab-section-empty'),
      )
      .or(page.getByTestId('web-vocab-empty'))
      .or(page.getByTestId('web-vocab-no-match')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
}

function isVocabularyListResponse(
  url: string,
  type: 'word' | 'phrase',
): boolean {
  return (
    /\/api\/vocabulary\?/.test(url) &&
    new URL(url).searchParams.get('type') === type
  )
}

/** 做一個會讓兩個區塊重新列出的操作，等兩個區塊的請求都回來。 */
async function relist(
  world: World,
  action: () => Promise<void>,
): Promise<void> {
  const page = await websitePage(world)
  const words = page.waitForResponse(
    (response) => isVocabularyListResponse(response.url(), 'word'),
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
  const phrases = page.waitForResponse(
    (response) => isVocabularyListResponse(response.url(), 'phrase'),
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
  await action()
  await Promise.all([words, phrases])
  await settleVocabularyPage(world)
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

function itemOf(
  page: Awaited<ReturnType<typeof websitePage>>,
  text: string,
): Locator {
  return page.getByTestId('web-vocab-item').filter({
    has: page.getByTestId('web-vocab-text').getByText(text, { exact: true }),
  })
}

/** 整份單字庫中同文字（不分大小寫）的一筆：id 與所在區塊的 type。 */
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
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
}

function describeItems(items: ReadonlyArray<ApiItem>): string[] {
  return items.map(
    (item) =>
      `${item.text}|${item.translation ?? ''}|${item.status}|${item.examples.map((e) => e.original).join('/')}`,
  )
}

export async function assertSection(
  world: World,
  sectionName: string,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const name = sectionOf(sectionName)
  const page = await websitePage(world)
  await settleVocabularyPage(world)
  const expected = expectedItems(rows)
  const section = page.getByTestId(SECTION_TESTIDS[name])
  const items = section.getByTestId('web-vocab-item')
  await expect(items).toHaveCount(expected.length, { timeout: UI_TIMEOUT_MS })
  for (const [index, item] of expected.entries()) {
    const row = items.nth(index)
    await expect(row.getByTestId('web-vocab-text')).toHaveText(item.text)
    await expect(row.getByTestId('web-vocab-translation')).toHaveText(
      item.translation,
    )
    const status = row.getByTestId('web-vocab-status')
    await expect(status).toHaveText(item.status)
    await expect(status).toHaveAttribute(
      'data-status',
      statusValue(item.status),
    )
    expect(await textsOf(row.getByTestId('web-example-original'))).toEqual(
      item.examples,
    )
  }
  // 再讀確認：以畫面目前的狀態篩選與搜尋文字呼叫 API
  const result = await apiPage(
    SECTION_TYPES[name],
    await screenConditions(world),
  )
  expect(describeItems(result.items)).toEqual(
    expected.map(
      (item) =>
        `${item.text}|${item.translation}|${statusValue(item.status)}|${item.examples.join('/')}`,
    ),
  )
  expect(result.total).toBe(expected.length)
}

export async function assertSectionCount(
  world: World,
  sectionName: string,
  total: number,
  pageNumber: number,
): Promise<void> {
  const name = sectionOf(sectionName)
  const page = await websitePage(world)
  const section = page.getByTestId(SECTION_TESTIDS[name])
  await expect(section.getByTestId('web-vocab-total')).toHaveText(
    `共 ${total} 筆`,
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(section.getByTestId('web-vocab-page-current')).toHaveText(
    new RegExp(`^第 ${pageNumber} 頁`),
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
  // 再讀確認
  const result = await apiPage(
    SECTION_TYPES[name],
    new URLSearchParams(),
    pageNumber,
  )
  expect(result.total).toBe(total)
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
  const row = itemOf(page, text)
  await expect(row).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  await expect(row.getByTestId('web-vocab-translation')).toHaveText(
    item.translation,
    { timeout: UI_TIMEOUT_MS },
  )
  const status = row.getByTestId('web-vocab-status')
  await expect(status).toHaveText(item.status)
  await expect(status).toHaveAttribute('data-status', statusValue(item.status))
  await expect(row.getByTestId('web-example-item')).toHaveCount(
    item.examples.length,
  )
  expect(await textsOf(row.getByTestId('web-example-original'))).toEqual(
    item.examples,
  )
  // 再讀確認
  const { type } = await locateEntry(text)
  const result = await apiPage(type, new URLSearchParams({ search: text }))
  const stored = result.items.find(
    (candidate) => candidate.text.toLowerCase() === text.toLowerCase(),
  )
  expect(stored).toBeDefined()
  expect(describeItems(stored === undefined ? [] : [stored])).toEqual([
    `${item.text}|${item.translation}|${statusValue(item.status)}|${item.examples.join('/')}`,
  ])
}

export async function assertNotice(world: World, 提示: string): Promise<void> {
  const page = await websitePage(world)
  const notice = page
    .getByTestId('web-vocab-no-match')
    .or(page.getByTestId('web-vocab-empty'))
    .or(page.getByTestId('web-vocab-translation-error'))
  await expect(notice).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(notice).toHaveText(提示)
  if (提示 === '沒有符合的單字') {
    await expect(page.getByTestId('web-vocab-clear')).toBeVisible()
  }
  if (提示 === '單字庫還沒有內容') {
    for (const testId of [
      'web-vocab-words',
      'web-vocab-phrases',
      'web-vocab-pagination',
    ]) {
      await expect(page.getByTestId(testId)).toHaveCount(0)
    }
  }
  if (提示 === '翻譯不能是空白') {
    await expect(page.getByTestId('web-vocab-translation-input')).toBeVisible()
  }
  // 再讀確認
  if (提示 === '翻譯不能是空白') {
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
  const params = await screenConditions(world)
  for (const type of ['word', 'phrase'] as const) {
    expect((await apiPage(type, params)).total).toBe(0)
  }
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
