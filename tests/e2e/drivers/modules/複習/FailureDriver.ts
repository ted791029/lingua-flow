// 網站連不上服務與保存、載入的失敗與重試（frontend/dsl.md 模組「複習」能力「失敗與重試」）。
import { expect } from '@playwright/test'
import { twoFrames } from '../../../support/pageTiming'
import { BACKEND_URL } from '../../../support/env'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { expectNextCard, reviewNext, textOf } from './ReviewPage'

const API_PATTERN = `${BACKEND_URL}/api/**`

/** 只有網站分頁送出的 `/api/` 請求連不上。 */
export async function cutWebsiteService(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.route(API_PATTERN, (route) => route.abort('connectionrefused'))
}

export async function restoreWebsiteService(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.unroute(API_PATTERN)
}

export async function retrySave(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId('web-review-save-retry').click()
  // 重試送出中錯誤先消失，再次失敗時重新出現
  await expect(
    page
      .locator('[data-testid="web-review-card"][data-side="front"]')
      .or(page.getByTestId('web-review-ask'))
      .or(page.getByTestId('web-review-result'))
      .or(page.getByTestId('web-review-save-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
}

export async function retryLoad(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.getByTestId('web-review-load-retry').click()
  await expect(page.getByTestId('web-review-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page
      .getByTestId('web-review-card')
      .or(page.getByTestId('web-review-no-learning'))
      .or(page.getByTestId('web-review-empty'))
      .or(page.getByTestId('web-review-nothing-today'))
      .or(page.getByTestId('web-review-load-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
}

export async function assertSaveFailure(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-save-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-review-save-error-detail')).toHaveText(
    textOf('common.error.unreachable'),
  )
  await expect(page.getByTestId('web-review-save-retry')).toBeEnabled()
  await expectNextCard(world, world.chosenText ?? '')
}

export async function assertChoicesDisabled(world: World): Promise<void> {
  const page = await websitePageOf(world)
  for (const testId of ['web-review-forgot', 'web-review-remembered']) {
    await expect(page.getByTestId(testId)).toBeVisible()
    await expect(page.getByTestId(testId)).toBeDisabled()
  }
  await expect(page.getByTestId('web-review-save-retry')).toBeEnabled()
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  })
  await page.keyboard.press('1')
  await page.keyboard.press('2')
  await twoFrames(page)
  const text = world.chosenText ?? ''
  await expect(page.getByTestId('web-review-text')).toHaveText(text)
  await expectNextCard(world, text)
}

export async function assertLoadFailure(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-load-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-review-load-error-detail')).toHaveText(
    textOf('common.error.unreachable'),
  )
  await expect(page.getByTestId('web-review-load-retry')).toBeEnabled()
  await expect(page.getByTestId('web-review-card')).toHaveCount(0)
  await expect(page.getByTestId('web-nav')).toBeVisible()
  expect((await reviewNext(world)).nextCard).not.toBeNull()
}
