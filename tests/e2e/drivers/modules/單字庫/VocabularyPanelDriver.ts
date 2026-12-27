import { localDateTime } from '../../shared/testClock'
import { expect, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 業務狀態名稱對應 `data-status` 與請求的 `status`（依 20261125-220826/UI 契約「狀態的呈現」）。 */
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

/** 加入區兩個按鈕的定位：記憶中與已熟練。 */
function addButton(page: Page, 狀態: string) {
  return page.getByTestId(
    statusValue(狀態) === 'memorizing'
      ? 'ext-panel-add-memorizing'
      : 'ext-panel-add-mastered',
  )
}

/** 等插件處理完剛才的操作：兩個畫面更新。 */
async function nextFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  )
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
  await addButton(page, 狀態).click({ timeout: UI_TIMEOUT_MS })
  await waitForSaved(page, 狀態)
}

/** 按下切換後狀態的按鈕，等儲存完成且該按鈕成為目前的狀態。 */
export async function toggleStatus(world: World, 狀態: string): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const button = addButton(page, 狀態)
  await button.click({ timeout: UI_TIMEOUT_MS })
  await waitForSaved(page, 狀態)
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(button).toBeDisabled()
}

/** 按下加入區的按鈕，只等插件處理完這次點按，不等送出的結果。 */
export async function pressStatusButton(
  world: World,
  狀態: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  await addButton(page, 狀態).click({ timeout: UI_TIMEOUT_MS })
  await nextFrames(page)
  await nextFrames(page)
}

/** 在另一個瀏覽器（測試直接呼叫服務）以狀態加入開著的解釋面板選取的單字；面板仍是不在單字庫的樣子。 */
export async function addFromAnotherBrowser(
  world: World,
  狀態: string,
  文字: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const { language } = await captionState(page)
  const sentence =
    (await page.getByTestId('ext-panel-sentence').textContent())?.trim() ?? ''
  const result = await api.post('/api/vocabulary', {
    text: 文字,
    type: 'word',
    language,
    status: statusValue(狀態),
    example: { original: sentence },
    now: localDateTime(world.testNow),
  })
  expect(result.status).toBe(201)
  for (const testId of ['ext-panel-add-memorizing', 'ext-panel-add-mastered']) {
    await expect(page.getByTestId(testId)).toBeVisible()
    await expect(page.getByTestId(testId)).toBeEnabled()
  }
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
  const button = addButton(page, 狀態)
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(button).toBeDisabled()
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
  for (const testId of ['ext-panel-add-memorizing', 'ext-panel-add-mastered']) {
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

/** 加入區只有記憶中與已熟練兩個按鈕，依畫面順序，都能按。 */
export async function assertAddAreaButtons(
  world: World,
  按鈕: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const area = page.getByTestId('ext-panel-add-area')
  await expect(area).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const memorizing = area.getByTestId('ext-panel-add-memorizing')
  const mastered = area.getByTestId('ext-panel-add-mastered')
  await expect(memorizing).toBeEnabled()
  await expect(mastered).toBeEnabled()
  await expect(area.locator('button')).toHaveCount(2)
  const texts = [
    (await memorizing.textContent())?.trim(),
    (await mastered.textContent())?.trim(),
  ]
  expect(texts.join('、')).toBe(按鈕)
}

/** 該狀態的按鈕標示為目前的狀態且不能按，另一個按鈕可以按；再讀確認單字庫中的狀態。 */
export async function assertCurrentStatusButton(
  world: World,
  狀態: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const current = addButton(page, 狀態)
  const other = addButton(page, 狀態 === '記憶中' ? '已熟練' : '記憶中')
  await expect(current).toHaveAttribute('aria-pressed', 'true', {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(current).toBeDisabled()
  await expect(other).toHaveAttribute('aria-pressed', 'false')
  await expect(other).toBeEnabled()
  // 再讀確認
  const stored = await storedItemOfPanel(world)
  expect(stored).toHaveLength(1)
  expect(stored[0].status).toBe(statusValue(狀態))
}

/** 加入或切換的結果出現後，解釋面板提醒今天加入的個數。 */
export async function assertDailyPace(
  world: World,
  message: string,
): Promise<void> {
  const page = videoPageOf(world)
  const pace = page.getByTestId('ext-panel-daily-pace')
  await expect(pace).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(pace).toHaveText(message)
  await expect(page.getByTestId('ext-panel-vocab-status')).toHaveAttribute(
    'data-status',
    'memorizing',
  )
  await expect(page.getByTestId('ext-panel-add-mastered')).toBeEnabled()
  const [item] = await storedItemOfPanel(world)
  expect(item?.status).toBe('memorizing')
}

export async function assertNoDailyPace(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-panel')).toBeVisible()
  const status = page.getByTestId('ext-panel-vocab-status')
  await expect(status).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-panel-daily-pace')).toHaveCount(0)
  const [item] = await storedItemOfPanel(world)
  expect(item).toBeDefined()
  await expect(status).toHaveAttribute('data-status', item?.status ?? '')
}
