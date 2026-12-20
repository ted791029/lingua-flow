import type { DisplaySettingsStore } from '../../application/port/SettingsStore'

/** 「顯示字幕翻譯」在 `chrome.storage.local` 的鍵與布林值；沒有值時為開啟。 */
export const SHOW_TRANSLATION_KEY = 'showTranslation'

export class ChromeDisplaySettingsStore implements DisplaySettingsStore {
  async readShowTranslation(): Promise<boolean> {
    const stored = await chrome.storage.local.get(SHOW_TRANSLATION_KEY)
    return stored[SHOW_TRANSLATION_KEY] !== false
  }

  async writeShowTranslation(on: boolean): Promise<void> {
    await chrome.storage.local.set({ [SHOW_TRANSLATION_KEY]: on })
  }

  onShowTranslationChange(listener: (on: boolean) => void): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && SHOW_TRANSLATION_KEY in changes) {
        listener(changes[SHOW_TRANSLATION_KEY].newValue !== false)
      }
    })
  }
}
