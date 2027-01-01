// 卡片背面的翻譯與解釋（frontend/dsl.md 模組「複習」能力「翻譯與解釋」）。
import { expect, type Page } from '@playwright/test'
import { fakeExplanation } from '../../../support/fakeClaudeApi'
import { twoFrames } from '../../../support/pageTiming'
import { api } from '../../shared/ApiClient'
import { entryOf } from '../../shared/entries'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { reviewNext, textOf } from './ReviewPage'

async function reviewPageOf(world: World) {
  const page = await websitePageOf(world)
  return { page, root: page.getByTestId('web-review-page') }
}

export async function typeTranslation(
  world: World,
  translation: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await root.getByTestId('web-vocab-translation-edit').click()
  await expect(root.getByTestId('web-vocab-translation-input')).toBeFocused()
  await page.keyboard.type(translation)
  await twoFrames(page)
}

async function waitForSaved(page: Page): Promise<void> {
  const root = page.getByTestId('web-review-page')
  await expect
    .poll(
      async () =>
        (await root.getByTestId('web-vocab-translation-input').count()) === 0 ||
        (await root.getByTestId('web-vocab-translation-error').count()) > 0,
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(true)
}

export async function saveTranslation(
  world: World,
  translation: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await root.getByTestId('web-vocab-translation-edit').click()
  await root.getByTestId('web-vocab-translation-input').fill(translation)
  await root.getByTestId('web-vocab-translation-save').click()
  await waitForSaved(page)
}

export async function retryTranslation(world: World): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await root.getByTestId('web-vocab-translation-retry').click()
  // 重試送出時錯誤先消失
  await waitForSaved(page)
}

export async function openExplanation(world: World): Promise<void> {
  const { root } = await reviewPageOf(world)
  const button = root.getByTestId('web-review-explain')
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(root.getByTestId('web-explain')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(root.getByTestId('web-explain-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function closeExplanation(world: World): Promise<void> {
  const { root } = await reviewPageOf(world)
  await root.getByTestId('web-review-explain').click()
  await expect(root.getByTestId('web-explain')).toHaveCount(0)
}

export async function askAi(world: World, sentence: string): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  const example = root.getByTestId('web-example-item').filter({
    has: page
      .getByTestId('web-example-original')
      .getByText(sentence, { exact: true }),
  })
  await expect(example, `畫面上的例句「${sentence}」`).toHaveCount(1, {
    timeout: UI_TIMEOUT_MS,
  })
  await example.getByTestId('web-explain-ai-request').click()
  world.aiRequestedOn = 'website'
  await expect(
    root
      .getByTestId('web-explain-ai-result')
      .or(root.getByTestId('web-explain-ai-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(root.getByTestId('web-explain-ai-loading')).toHaveCount(0)
}

export async function assertAiExplanation(
  world: World,
  language: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    'back',
  )
  const tag = languageTag(language)
  const result = root.getByTestId('web-explain-ai-result')
  await expect(result).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(result).toHaveAttribute('lang', tag)
  const text = (await page.getByTestId('web-review-text').textContent()) ?? ''
  const sentence = (
    (await root.getByTestId('web-explain-ai-sentence').textContent()) ?? ''
  ).trim()
  await expect(result).toHaveText(fakeExplanation(text, sentence, tag))
  const entry = await entryOf(text)
  expect(entry.examples.map((example) => example.original)).toContain(sentence)
  const response = await api.post('/api/explanations', {
    text,
    sentence,
    language: entry.language,
    nativeLanguage: tag,
  })
  expect(response.status).toBe(200)
  await expect(result).toHaveText(
    (response.body as { explanation: string }).explanation,
  )
}

export async function assertDictionary(
  world: World,
  text: string,
  definition: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await expect(page.getByTestId('web-review-text')).toHaveText(text)
  await expect(
    root
      .getByTestId('web-explain')
      .getByTestId('web-explain-dictionary')
      .filter({ hasText: definition }),
  ).toHaveCount(1, { timeout: UI_TIMEOUT_MS })
  const entry = await entryOf(text)
  const { nativeLanguage } = await api.settings()
  const response = await api.get(
    `/api/vocabulary/${entry.id}/dictionary?nativeLanguage=${nativeLanguage}`,
  )
  expect(response.status).toBe(200)
  const body = response.body as {
    result: string
    senses: Array<{ definition: string }>
  }
  expect(body.result).toBe('found')
  expect(body.senses.map((sense) => sense.definition)).toContain(definition)
}

export async function assertNoTranslation(
  world: World,
  message: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    'back',
  )
  await expect(root.getByTestId('web-review-no-translation')).toHaveText(
    message,
  )
  await expect(root.getByTestId('web-vocab-translation-edit')).toBeEnabled()
  await expect(root.getByTestId('web-review-translation')).toHaveCount(0)
  expect((await reviewNext(world)).nextCard?.entry.translation).toBeNull()
}

export async function assertTranslationHint(
  world: World,
  message: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  const error = root.getByTestId('web-vocab-translation-error')
  await expect(error).toBeVisible()
  await expect(error).toHaveText(message)
  await expect(root.getByTestId('web-vocab-translation-input')).toBeVisible()
  const { nextCard } = await reviewNext(world)
  expect(nextCard?.entry.text).toBe(
    await page.getByTestId('web-review-text').textContent(),
  )
  expect(nextCard?.entry.translation).toBeNull()
}

export async function assertTranslationFailure(
  world: World,
  translation: string,
): Promise<void> {
  const { root } = await reviewPageOf(world)
  await expect(root.getByTestId('web-vocab-translation-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    root.getByTestId('web-vocab-translation-error-detail'),
  ).toHaveText(textOf('common.error.unreachable'))
  await expect(root.getByTestId('web-vocab-translation-retry')).toBeEnabled()
  await expect(root.getByTestId('web-vocab-translation-input')).toHaveValue(
    translation,
  )
  expect((await reviewNext(world)).nextCard?.entry.translation).toBeNull()
}

export async function assertStillTyping(
  world: World,
  translation: string,
): Promise<void> {
  const { page, root } = await reviewPageOf(world)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    'back',
  )
  await expect(root.getByTestId('web-vocab-translation-input')).toHaveValue(
    translation,
  )
  expect((await reviewNext(world)).nextCard?.entry.text).toBe(
    await page.getByTestId('web-review-text').textContent(),
  )
}
