import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import {
  gotoWebsite,
  openSettingsPage,
  websitePageOf,
} from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 在網站選擇當前學習語言：網站分頁不在設定頁時前往設定頁，送出前保存目前的設定。 */
export async function chooseLearningLanguage(
  world: World,
  language: string,
): Promise<void> {
  world.settingsBefore = await api.settings()
  const current = await websitePageOf(world)
  const page = current.url().endsWith('/settings')
    ? current
    : await openSettingsPage(world)
  await expect(page.getByTestId('web-settings-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await page
    .getByTestId('web-learning-select')
    .selectOption(languageTag(language))
  const saved = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/settings/learning-language') &&
      response.request().method() === 'PUT',
    { timeout: UI_TIMEOUT_MS },
  )
  await page.getByTestId('web-learning-save').click()
  await saved
  await expect(
    page
      .getByTestId('web-settings-message')
      .or(page.getByTestId('web-learning-error')),
  ).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

/** 設定頁顯示錯誤標題：母語或學習語言區之一，沒有重試鈕、沒有完成訊息，設定維持送出前的內容。 */
export async function assertSettingsShows(
  world: World,
  提示: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const error = page
    .getByTestId('web-native-error')
    .or(page.getByTestId('web-learning-error'))
  await expect(error).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(error).toHaveText(提示)
  await expect(page.getByTestId('web-native-retry')).toHaveCount(0)
  await expect(page.getByTestId('web-learning-retry')).toHaveCount(0)
  await expect(page.getByTestId('web-settings-message')).toHaveCount(0)
  // 再讀確認：設定與送出前相同
  expect(await api.settings()).toEqual(world.settingsBefore)
}

export async function assertLearningLanguageStillEmpty(
  world: World,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-learning-empty')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-learning-current')).toHaveCount(0)
  const settings = await api.settings()
  expect(settings.learningLanguage).toBeNull()
  expect(settings).toEqual(world.settingsBefore)
}

/** 選擇學習語言後不能改回沒有學習語言：選單沒有空值選項，重新整理後仍然如此。 */
export async function assertCannotClearLearningLanguage(
  world: World,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-settings-message')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const select = page.getByTestId('web-learning-select')
  await expect(select.locator('option[value=""]')).toHaveCount(0)
  await expect(page.getByTestId('web-learning-empty')).toHaveCount(0)
  const { learningLanguage } = await api.settings()
  await expect(select).toHaveValue(learningLanguage ?? '')
  // 選項以各語言自己的文字顯示，目前的語言則是以介面語言寫出的名稱
  const name = await page.evaluate(
    (tag) =>
      new Intl.DisplayNames(document.documentElement.lang, {
        type: 'language',
      }).of(tag),
    learningLanguage ?? '',
  )
  await expect(page.getByTestId('web-learning-current')).toHaveText(name ?? '')
  // 跨視角：重新整理網站分頁，不算進這次操作
  await gotoWebsite(world, '/settings')
  await expect(page.getByTestId('web-settings-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page.getByTestId('web-learning-select').locator('option[value=""]'),
  ).toHaveCount(0)
  await expect(page.getByTestId('web-learning-empty')).toHaveCount(0)
  expect(learningLanguage).not.toBeNull()
  expect((await api.settings()).learningLanguage).not.toBeNull()
}
