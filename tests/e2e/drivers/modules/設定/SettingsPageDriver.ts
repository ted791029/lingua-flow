import type { Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { navTexts, openSettingsPage } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

/** 等完成訊息或錯誤出現；是完成訊息時回傳出現當下側邊選單的文字，是錯誤時回傳 null。 */
async function waitForSaved(page: Page): Promise<string[] | null> {
  const result = await page.waitForFunction(
    () => {
      const shown = (testId: string) =>
        document.querySelector(`[data-testid="${testId}"]`) !== null
      if (shown('web-settings-message')) {
        return {
          navTexts: [
            ...document.querySelectorAll('[data-testid="web-nav"] a'),
          ].map(
            (link) =>
              (
                link.querySelector('[data-testid="web-nav-review-label"]') ??
                link
              ).textContent ?? '',
          ),
        }
      }
      return shown('web-native-error') ? { navTexts: null } : null
    },
    undefined,
    { timeout: UI_TIMEOUT_MS },
  )
  return (await result.jsonValue())?.navTexts ?? null
}

/** 在設定頁選擇母語並儲存，等到完成訊息或錯誤出現。 */
export async function changeNativeLanguage(
  world: World,
  language: string,
): Promise<void> {
  const tag = languageTag(language)
  const page = await openSettingsPage(world)
  world.settingsBefore = await api.settings()
  const navTextsBefore = await navTexts(page)
  await page.getByTestId('web-native-select').selectOption(tag)
  let savedAt: number | undefined
  const saved = page
    .waitForResponse(
      (response) =>
        response.url().endsWith('/api/settings/native-language') &&
        response.request().method() === 'PUT',
      { timeout: UI_TIMEOUT_MS },
    )
    .then((response) => {
      savedAt = response.ok() ? Date.now() : undefined
    })
  const shown = waitForSaved(page).then((texts) => ({
    texts,
    at: Date.now(),
  }))
  await page.getByTestId('web-native-save').click()
  const [message] = await Promise.all([shown, saved])
  world.nativeChange = {
    tag,
    navTextsBefore,
    completed:
      message.texts === null || savedAt === undefined
        ? undefined
        : { navTexts: message.texts, elapsedMs: message.at - savedAt },
  }
}
