import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 從尚未選擇學習語言的提示前往設定：首頁固定點學習時間卡片的連結。 */
export async function goToSettingsFromPrompt(
  world: World,
  提示: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const onStats = new URL(page.url()).pathname === '/'
  const title = page.getByTestId(
    onStats ? 'web-time-no-learning' : 'web-vocab-no-learning',
  )
  await expect(title).toHaveText(提示, { timeout: UI_TIMEOUT_MS })
  await page
    .getByTestId(onStats ? 'web-time-open-settings' : 'web-vocab-open-settings')
    .click()
  await expect(page).toHaveURL(/\/settings$/, { timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('web-settings-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-settings-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 單字庫頁顯示尚未選擇學習語言的提示與前往設定的操作，沒有列表、篩選、搜尋與分頁。 */
export async function assertVocabularyNoLearning(
  world: World,
  提示: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-vocab-no-learning')).toHaveText(提示, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-vocab-open-settings')).toBeVisible()
  for (const testId of [
    'web-vocab-words',
    'web-vocab-phrases',
    'web-vocab-list',
    'web-vocab-filter-status',
    'web-vocab-search',
    'web-vocab-total',
    'web-vocab-pagination',
    'web-vocab-current-language',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
  // 再讀確認
  expect((await api.settings()).learningLanguage).toBeNull()
  for (const type of ['word', 'phrase']) {
    const result = await api.get(`/api/vocabulary?type=${type}`)
    expect((result.body as { total: number }).total).toBe(0)
  }
}

/** 首頁的學習時間與詞彙量都顯示尚未選擇學習語言的提示與前往設定的操作。 */
export async function assertHomeNoLearning(
  world: World,
  提示: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-time-no-learning')).toHaveText(提示, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-count-empty')).toHaveText(提示)
  await expect(page.getByTestId('web-time-open-settings')).toBeVisible()
  await expect(page.getByTestId('web-count-open-settings')).toBeVisible()
  for (const testId of [
    'web-time-total',
    'web-shadowing-total',
    'web-time-item',
    'web-shadowing-count',
    'web-count-summary',
    'web-period-day',
    'web-period-week',
    'web-period-month',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
  // 再讀確認：以今天為起訖
  const today = await page.evaluate(() => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  })
  const time = await api.get(`/api/study-time?from=${today}&to=${today}`)
  expect(time.status).toBe(200)
  expect(time.body).toMatchObject({ language: null, hasRecords: false })
  const shadowing = await api.get(`/api/shadowing?from=${today}&to=${today}`)
  expect(shadowing.status).toBe(200)
  expect(shadowing.body).toMatchObject({ language: null })
  const counts = await api.get('/api/vocabulary-counts')
  expect(counts.status).toBe(200)
  expect((counts.body as { language: string | null }).language).toBeNull()
}
