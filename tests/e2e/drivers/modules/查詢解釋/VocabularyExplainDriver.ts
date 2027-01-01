import { expect, type Locator, type Page } from '@playwright/test'
import { fakeExplanation } from '../../../support/fakeClaudeApi'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { itemOf, locateEntry } from '../單字庫/VocabularyPageDriver'

function explainOf(page: Page, text: string): Locator {
  return page.locator(`[data-testid="web-explain"][aria-label="${text}的解釋"]`)
}

/** 在網站單字庫查看某筆項目的解釋，等解釋區出現且查詢結束。 */
export async function viewExplanation(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await itemOf(page, text).getByTestId('web-vocab-explain').click()
  world.explained = text
  await expect(explainOf(page, text)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('web-explain-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-explain-translation-loading')).toHaveCount(
    0,
    { timeout: UI_TIMEOUT_MS },
  )
}

/** 依某句例句請 AI 解釋，等 AI 解釋出現結果或錯誤。 */
export async function requestAiBySentence(
  world: World,
  sentence: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const example = page.getByTestId('web-example-item').filter({
    has: page
      .getByTestId('web-example-original')
      .getByText(sentence, { exact: true }),
  })
  await expect(example, `畫面上的例句「${sentence}」`).toHaveCount(1, {
    timeout: UI_TIMEOUT_MS,
  })
  await example.getByTestId('web-explain-ai-request').click()
  world.aiRequestedOn = 'website'
  await expect(page.getByTestId('web-explain-ai-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page
      .getByTestId('web-explain-ai-result')
      .or(page.getByTestId('web-explain-ai-error')),
  ).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

async function dictionaryOfExplained(world: World): Promise<{
  result: string
  lemma: string | null
  senses: Array<{ definition: string }>
}> {
  if (world.explained === undefined) {
    throw new Error('還沒有在單字庫查看解釋')
  }
  const { id } = await locateEntry(world.explained)
  const settings = await api.settings()
  const result = await api.get(
    `/api/vocabulary/${id}/dictionary?nativeLanguage=${settings.nativeLanguage ?? ''}`,
  )
  expect(result.status).toBe(200)
  return result.body as {
    result: string
    lemma: string | null
    senses: Array<{ definition: string }>
  }
}

export async function assertDictionary(
  world: World,
  explanation: string,
  lemma?: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const explain = explainOf(page, world.explained ?? '')
  await expect(explain).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(
    explain
      .getByTestId('web-explain-dictionary')
      .filter({ hasText: explanation })
      .first(),
  ).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  if (lemma !== undefined) {
    await expect(explain.getByTestId('web-explain-lemma')).toHaveText(lemma)
  }
  // 再讀確認
  const stored = await dictionaryOfExplained(world)
  expect(stored.result).toBe('found')
  expect(stored.senses.map((sense) => sense.definition)).toContain(explanation)
  if (lemma !== undefined) {
    expect(stored.lemma).toBe(lemma)
  }
}

export async function assertNoExplanationShown(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(explainOf(page, text)).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
  await expect(
    itemOf(page, text).getByTestId('web-vocab-explain'),
  ).toHaveAttribute('aria-expanded', 'false')
}

export async function assertNoAiShown(world: World): Promise<void> {
  const page = await websitePageOf(world)
  for (const testId of [
    'web-explain-ai-loading',
    'web-explain-ai-result',
    'web-explain-ai-error',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
}

export async function assertAiBySentence(
  world: World,
  language: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const tag = languageTag(language)
  const result = page.getByTestId('web-explain-ai-result')
  await expect(result).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(result).toHaveAttribute('lang', tag)
  const text = world.explained ?? ''
  const sentence = (
    (await page.getByTestId('web-explain-ai-sentence').textContent()) ?? ''
  ).trim()
  await expect(result).toHaveText(fakeExplanation(text, sentence, tag))
  // 再讀確認
  const settings = await api.settings()
  const response = await api.post('/api/explanations', {
    text,
    sentence,
    language: settings.learningLanguage,
    nativeLanguage: tag,
  })
  expect(response.status).toBe(200)
  expect((response.body as { explanation: string }).explanation).toBe(
    (await result.textContent()) ?? '',
  )
}
