import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 業務狀態名稱對應 `data-status` 與請求的 `status`（依 001/UI 契約「狀態的呈現」）。 */
export function statusValue(狀態: string): 'memorizing' | 'mastered' {
  switch (狀態) {
    case '記憶中':
      return 'memorizing'
    case '已熟練':
      return 'mastered'
    default:
      throw new Error(`未知的單字庫狀態：${狀態}`)
  }
}

interface VocabularyItem {
  readonly id: number
  readonly text: string
  readonly language: string
  readonly status: string
}

/** `GET /api/vocabulary/all` 的項目。 */
export async function allVocabulary(): Promise<readonly VocabularyItem[]> {
  const result = await api.get('/api/vocabulary/all')
  expect(result.status).toBe(200)
  return (result.body as { items: VocabularyItem[] }).items
}

async function waitForSaved(page: Page, 狀態: string): Promise<void> {
  await expect(page.getByTestId('ext-panel-save-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-panel-vocab-status')).toHaveAttribute(
    'data-status',
    statusValue(狀態),
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
}

async function waitForLookup(page: Page): Promise<void> {
  await expect(page.getByTestId('ext-panel')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-panel-lookup-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function addToVocabulary(
  world: World,
  狀態: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  await page
    .getByTestId(
      statusValue(狀態) === 'memorizing'
        ? 'ext-panel-add-memorizing'
        : 'ext-panel-add-mastered',
    )
    .click({ timeout: UI_TIMEOUT_MS })
  await waitForSaved(page, 狀態)
}

export async function readdToVocabulary(
  world: World,
  狀態: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  await page
    .getByTestId(
      statusValue(狀態) === 'memorizing'
        ? 'ext-panel-readd-memorizing'
        : 'ext-panel-readd-mastered',
    )
    .click({ timeout: UI_TIMEOUT_MS })
  await waitForSaved(page, 狀態)
}

export async function toggleStatus(world: World, 狀態: string): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  await page
    .getByTestId('ext-panel-toggle-status')
    .click({ timeout: UI_TIMEOUT_MS })
  await waitForSaved(page, 狀態)
}

/** 目前面板選取的內容在目前字幕語言的單字庫項目。 */
async function storedItemOfPanel(world: World): Promise<VocabularyItem[]> {
  const page = videoPageOf(world)
  const selected = (
    (await page.getByTestId('ext-panel-selected').textContent()) ?? ''
  ).toLowerCase()
  const { language } = await captionState(page)
  return (await allVocabulary()).filter(
    (item) =>
      item.text.toLowerCase() === selected &&
      item.language === language.split('-')[0],
  )
}

export async function assertVocabularyStatus(
  world: World,
  狀態: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const status = page.getByTestId('ext-panel-vocab-status')
  await expect(status).toHaveText(狀態, { timeout: UI_TIMEOUT_MS })
  await expect(status).toHaveAttribute('data-status', statusValue(狀態))
  await expect(page.getByTestId('ext-panel-toggle-status')).toBeVisible()
  // 再讀確認
  const stored = await storedItemOfPanel(world)
  expect(stored).toHaveLength(1)
  expect(stored[0].status).toBe(statusValue(狀態))
}

export async function assertCannotAdd(
  world: World,
  原因: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  await expect(
    page.getByTestId('ext-panel-add-reason').filter({ hasText: 原因 }),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  for (const testId of [
    'ext-panel-add-memorizing',
    'ext-panel-add-mastered',
    'ext-panel-readd-memorizing',
    'ext-panel-readd-mastered',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
  // 再讀確認
  expect(await storedItemOfPanel(world)).toHaveLength(0)
}

export async function assertSaveTranslation(
  world: World,
  翻譯: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const translation = page.getByTestId('ext-panel-save-translation')
  await expect(translation).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(translation).toHaveText(翻譯)
  for (const testId of ['ext-panel-add-memorizing', 'ext-panel-add-mastered']) {
    const button = page.getByTestId(testId)
    await expect(button).toBeVisible()
    const describedBy = await button.getAttribute('aria-describedby')
    expect(describedBy).not.toBeNull()
    // 兩個加入鈕都由 aria-describedby 指向包含將存的翻譯的元素
    const described = page.locator(`[id="${describedBy}"]`)
    await expect(
      described.getByTestId('ext-panel-save-translation'),
    ).toHaveCount(1)
  }
  // 再讀確認：以面板的選取內容呼叫辭典查詢
  const { nativeLanguage } = await api.settings()
  const { language } = await captionState(page)
  const selected =
    (await page.getByTestId('ext-panel-selected').textContent()) ?? ''
  const query = new URLSearchParams({
    text: selected,
    type: world.selection?.type ?? 'word',
    language,
    nativeLanguage: String(nativeLanguage),
  })
  const result = await api.get(`/api/dictionary?${query.toString()}`)
  expect(result.status).toBe(200)
  expect(
    (result.body as { translationToSave: string | null }).translationToSave,
  ).toBe(翻譯)
}

export async function assertSaveTranslationNotEditable(
  world: World,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const translation = page.getByTestId('ext-panel-save-translation')
  await expect(translation).toBeVisible({ timeout: UI_TIMEOUT_MS })
  // 純文字：不是輸入框，也不能就地編輯
  expect(
    await translation.evaluate(
      (element) =>
        (element as HTMLElement).isContentEditable || 'value' in element,
    ),
  ).toBe(false)
  await expect(translation).not.toHaveAttribute('contenteditable', /.*/)
  await expect(
    page.getByTestId('ext-panel').locator('input, textarea, [contenteditable]'),
  ).toHaveCount(0)
}
