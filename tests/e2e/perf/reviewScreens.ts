// 走過複習頁的每一種畫面，給版面檢查用；只用定位，和介面語言無關。
import type { Page } from '@playwright/test'
import { seedStreak } from '../drivers/modules/複習/ProgressDriver'
import { api } from '../drivers/shared/ApiClient'
import { entryOf } from '../drivers/shared/entries'
import { localDateTime } from '../drivers/shared/testClock'
import { gotoWebsite } from '../drivers/shared/WebsiteDriver'
import type { World } from '../drivers/shared/World'
import { BACKEND_URL } from '../support/env'
import { expect } from './support'

async function setStatus(text: string, status: string): Promise<void> {
  const { id } = await entryOf(text)
  const result = await api.put(`/api/vocabulary/${id}/status`, { status })
  expect(result.status).toBe(200)
}

/** 依序停在各畫面並呼叫 `check`：正面、背面、查看解釋、保存失敗、詢問、結果與三種沒有卡片的說明。 */
export async function walkReviewScreens(
  world: World,
  check: (page: Page, screen: string) => Promise<void>,
): Promise<void> {
  // 清掉上一輪的進度；apple 再記得一次就詢問改成已熟練
  for (const text of ['apple', 'call it a day']) {
    await setStatus(text, 'mastered')
    await setStatus(text, 'memorizing')
  }
  await seedStreak(world, 'apple', 5, 0)

  const page = await gotoWebsite(world, '/review')
  const shows = async (testId: string, screen: string) => {
    await expect(page.getByTestId(testId).first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await check(page, screen)
  }
  await shows('web-review-card', '複習的正面')
  await page.getByTestId('web-review-flip').click()
  await shows('web-review-remembered', '複習的背面')
  await page.getByTestId('web-review-explain').click()
  await expect(page.getByTestId('web-explain-loading')).toHaveCount(0)
  await shows('web-explain', '複習查看解釋')
  await page.getByTestId('web-review-explain').click()

  await page.route(`${BACKEND_URL}/api/**`, (route) => route.abort())
  await page.getByTestId('web-review-remembered').click()
  await shows('web-review-save-error', '複習保存失敗')
  await page.unroute(`${BACKEND_URL}/api/**`)
  await page.getByTestId('web-review-save-retry').click()
  await shows('web-review-ask', '改成已熟練的詢問')
  await page.getByTestId('web-review-ask-keep').click()
  await page.getByTestId('web-review-flip').click()
  await page.getByTestId('web-review-remembered').click()
  await shows('web-review-result', '複習的結果')

  await page.reload()
  await shows('web-review-nothing-today', '今天沒有要複習的內容')
  await setStatus('apple', 'mastered')
  await setStatus('call it a day', 'mastered')
  await page.reload()
  await shows('web-review-empty', '沒有記憶中的項目')
}

/** 沒有翻譯的卡片與填寫翻譯的畫面：辭典沒有收錄的單字。要在其他項目都已熟練時呼叫。 */
export async function walkTranslationScreen(
  world: World,
  check: (page: Page, screen: string) => Promise<void>,
): Promise<void> {
  const added = await api.post('/api/vocabulary', {
    text: 'testword99',
    type: 'word',
    language: 'en',
    status: 'memorizing',
    example: { original: 'This is testword99.' },
    now: localDateTime(world.testNow),
  })
  expect(added.status).toBe(201)
  const page = await gotoWebsite(world, '/review')
  await page.getByTestId('web-review-flip').click()
  await page.getByTestId('web-vocab-translation-edit').click()
  await expect(page.getByTestId('web-vocab-translation-input')).toBeVisible()
  await check(page, '複習填寫翻譯')
  const { id } = await entryOf('testword99')
  expect((await api.delete(`/api/vocabulary/${id}`)).status).toBe(204)
}
