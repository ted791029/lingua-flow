import type { SwitchStore } from '../../application/port/SettingsStore'

/** 開關在 `chrome.storage.local` 的鍵與布林值；e2e 的起點也寫這個鍵（tests/e2e/drivers/modules/字幕/SwitchDriver.ts）。 */
export const SWITCH_KEY = 'switch'

export class ChromeSwitchStore implements SwitchStore {
  async read(): Promise<boolean> {
    const stored = await chrome.storage.local.get(SWITCH_KEY)
    return stored[SWITCH_KEY] === true
  }

  async write(on: boolean): Promise<void> {
    await chrome.storage.local.set({ [SWITCH_KEY]: on })
  }

  onChange(listener: (on: boolean) => void): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && SWITCH_KEY in changes) {
        listener(changes[SWITCH_KEY].newValue === true)
      }
    })
  }
}
