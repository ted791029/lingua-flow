// 詢問改成已熟練（frontend/dsl.md 模組「複習」能力「改成已熟練」）。
import { expect } from '@playwright/test'
import { entryOf } from '../../shared/entries'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { allVocabulary, statusValue } from '../單字庫/VocabularyPanelDriver'
import { expectCard, expectNextCard, reviewNext, textOf } from './ReviewPage'

export async function assertAsked(
  world: World,
  question: string,
  master: string,
  keep: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-ask-title')).toHaveText(question, {
    timeout: UI_TIMEOUT_MS,
  })
  const buttons = [
    ['web-review-ask-master', master],
    ['web-review-ask-keep', keep],
  ] as const
  for (const [testId, name] of buttons) {
    await expect(page.getByTestId(testId)).toHaveText(name)
    await expect(page.getByTestId(testId)).toBeEnabled()
  }
  await expect(page.getByTestId('web-review-card')).toHaveCount(0)
  const detail =
    (await page.getByTestId('web-review-ask-detail').textContent()) ?? ''
  const asked = (await allVocabulary()).filter((entry) =>
    detail.includes(`「${entry.text}」`),
  )
  expect(asked.map((entry) => entry.status)).toEqual(['memorizing'])
}

export async function assertNotAsked(
  world: World,
  text: string,
): Promise<void> {
  const page = await expectCard(world, 'front', text)
  await expect(page.getByTestId('web-review-ask')).toHaveCount(0)
  await expectNextCard(world, text)
}

export async function retryMaster(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId('web-review-ask-retry').click()
  await expect(
    page
      .getByTestId('web-review-card')
      .or(page.getByTestId('web-review-result'))
      .or(page.getByTestId('web-review-ask-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
}

export async function assertMasterFailure(
  world: World,
  text: string,
  status: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-ask')).toBeVisible()
  await expect(page.getByTestId('web-review-ask-detail')).toContainText(text)
  await expect(page.getByTestId('web-review-ask-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-review-ask-error-detail')).toHaveText(
    textOf('common.error.unreachable'),
  )
  await expect(page.getByTestId('web-review-ask-retry')).toBeEnabled()
  await expect(page.getByTestId('web-review-ask-keep')).toBeEnabled()
  expect((await entryOf(text)).status).toBe(statusValue(status))
  expect((await reviewNext(world)).nextCard?.entry.text).not.toBe(text)
}
