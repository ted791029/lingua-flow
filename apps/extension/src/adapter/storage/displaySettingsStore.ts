import type {
  DisplaySettingsStore,
  NoiseSettings,
} from '../../application/port/SettingsStore'
import { NoiseType } from '../../domain/NoiseType'

/** 「顯示字幕翻譯」在 `chrome.storage.local` 的鍵與布林值；沒有值時為開啟。 */
export const SHOW_TRANSLATION_KEY = 'showTranslation'

/** 「快速切換」在 `chrome.storage.local` 的鍵與布林值；沒有值時為關閉。 */
export const QUICK_SWITCH_KEY = 'quickSwitchEnabled'

/** 背景噪音的開關、種類與音量（0～100）。 */
export const NOISE_ENABLED_KEY = 'noiseEnabled'
export const NOISE_TYPE_KEY = 'noiseType'
export const NOISE_VOLUME_KEY = 'noiseVolume'

/** 取出儲存內容中格式正確的背景噪音設定。 */
function noiseSettingsOf(
  values: Readonly<Record<string, unknown>>,
): Partial<NoiseSettings> {
  const enabled = values[NOISE_ENABLED_KEY]
  const type = Object.values(NoiseType).find(
    (candidate) => candidate === values[NOISE_TYPE_KEY],
  )
  const volume = values[NOISE_VOLUME_KEY]
  return {
    ...(typeof enabled === 'boolean' ? { enabled } : {}),
    ...(type !== undefined ? { type } : {}),
    ...(typeof volume === 'number' ? { volume } : {}),
  }
}

export class ChromeDisplaySettingsStore implements DisplaySettingsStore {
  async readShowTranslation(): Promise<boolean> {
    const stored = await chrome.storage.local.get(SHOW_TRANSLATION_KEY)
    return stored[SHOW_TRANSLATION_KEY] !== false
  }

  async writeShowTranslation(on: boolean): Promise<void> {
    await chrome.storage.local.set({ [SHOW_TRANSLATION_KEY]: on })
  }

  async readQuickSwitchEnabled(): Promise<boolean> {
    const stored = await chrome.storage.local.get(QUICK_SWITCH_KEY)
    return stored[QUICK_SWITCH_KEY] === true
  }

  async writeQuickSwitchEnabled(on: boolean): Promise<void> {
    await chrome.storage.local.set({ [QUICK_SWITCH_KEY]: on })
  }

  async readNoiseSettings(): Promise<Partial<NoiseSettings>> {
    return noiseSettingsOf(
      await chrome.storage.local.get([
        NOISE_ENABLED_KEY,
        NOISE_TYPE_KEY,
        NOISE_VOLUME_KEY,
      ]),
    )
  }

  async writeNoiseEnabled(on: boolean): Promise<void> {
    await chrome.storage.local.set({ [NOISE_ENABLED_KEY]: on })
  }

  async writeNoiseType(noiseType: NoiseType): Promise<void> {
    await chrome.storage.local.set({ [NOISE_TYPE_KEY]: noiseType })
  }

  async writeNoiseVolume(noiseVolume: number): Promise<void> {
    await chrome.storage.local.set({ [NOISE_VOLUME_KEY]: noiseVolume })
  }

  onNoiseSettingsChange(
    listener: (changed: Partial<NoiseSettings>) => void,
  ): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') {
        return
      }
      const changed = noiseSettingsOf(
        Object.fromEntries(
          Object.entries(changes).map(([key, change]) => [
            key,
            change.newValue,
          ]),
        ),
      )
      if (Object.keys(changed).length > 0) {
        listener(changed)
      }
    })
  }

  onQuickSwitchChange(listener: (on: boolean) => void): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && QUICK_SWITCH_KEY in changes) {
        listener(changes[QUICK_SWITCH_KEY].newValue === true)
      }
    })
  }

  onShowTranslationChange(listener: (on: boolean) => void): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && SHOW_TRANSLATION_KEY in changes) {
        listener(changes[SHOW_TRANSLATION_KEY].newValue !== false)
      }
    })
  }
}
