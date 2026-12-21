import { expect } from '@playwright/test'
import { BACKEND_URL } from '../../../support/env'
import { api } from '../../shared/ApiClient'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

export async function changeNativeLanguage(
  world: World,
  language: string,
): Promise<void> {
  world.settingsBefore = await api.settings()
  let page = world.websitePage
  if (page === undefined || page.isClosed()) {
    page = await world.browser.context.newPage()
    world.websitePage = page
  }
  await page.goto(`${BACKEND_URL}/settings`)
  await expect(page.getByTestId('web-settings-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await page.getByTestId('web-native-select').selectOption({ label: language })
  await page.getByTestId('web-native-save').click()
  await expect(
    page
      .getByTestId('web-settings-message')
      .or(page.getByTestId('web-native-error')),
  ).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}
