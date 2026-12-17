import { expect } from '@playwright/test'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { allVocabulary, statusValue } from './VocabularyPanelDriver'

const PUNCTUATION = /[,.!?;:、。，！？]+$/u

/** 目前句中被標示的單字或片語：單字有 `data-status` 的 `ext-subtitle-word`，片語為包住各詞的 `ext-subtitle-phrase`。 */
export async function assertHighlights(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = videoPageOf(world)
  const subtitle = page.getByTestId('ext-subtitle')
  await expect(subtitle).toBeVisible({ timeout: UI_TIMEOUT_MS })
  for (const row of rows) {
    const text = row['文字']
    const status = statusValue(row['狀態'])
    if (text.includes(' ')) {
      const phrase = subtitle
        .getByTestId('ext-subtitle-phrase')
        .filter({ hasText: text })
      await expect(phrase.first()).toHaveAttribute('data-status', status, {
        timeout: UI_TIMEOUT_MS,
      })
    } else {
      const words = subtitle.getByTestId('ext-subtitle-word')
      await expect
        .poll(
          async () => {
            const texts = await words.allTextContents()
            const index = texts.findIndex(
              (word) => word.replace(PUNCTUATION, '').trim() === text,
            )
            return index < 0
              ? null
              : await words.nth(index).getAttribute('data-status')
          },
          { timeout: UI_TIMEOUT_MS },
        )
        .toBe(status)
    }
  }
  // 再讀確認：每列文字在目前字幕語言各恰有一筆，狀態相同
  const { language } = await captionState(page)
  const items = await allVocabulary()
  for (const row of rows) {
    const matches = items.filter(
      (item) =>
        item.text.toLowerCase() === row['文字'].toLowerCase() &&
        item.language === language.split('-')[0],
    )
    expect(matches).toHaveLength(1)
    expect(matches[0].status).toBe(statusValue(row['狀態']))
  }
}

/** 目前句中文字等於該文字（不分大小寫）的詞都沒有 `data-status`，也不在任何片語標示內。 */
export async function assertNoHighlight(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const subtitle = page.getByTestId('ext-subtitle')
  await expect(subtitle).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const words = subtitle.getByTestId('ext-subtitle-word')
  const matching = await words.evaluateAll(
    (elements, target) =>
      elements
        .filter(
          (element) =>
            (element.textContent ?? '')
              .replace(/[,.!?;:、。，！？]+$/u, '')
              .trim()
              .toLowerCase() === target,
        )
        .map((element) => ({
          status: element.getAttribute('data-status'),
          inPhrase:
            element.closest('[data-testid="ext-subtitle-phrase"]') !== null,
        })),
    text.toLowerCase(),
  )
  expect(matching.length).toBeGreaterThan(0)
  for (const word of matching) {
    expect(word.status).toBeNull()
    expect(word.inPhrase).toBe(false)
  }
  // 再讀確認：單字庫（當前學習語言）沒有這個單字
  const items = await allVocabulary()
  expect(
    items.filter((item) => item.text.toLowerCase() === text.toLowerCase()),
  ).toHaveLength(0)
}
