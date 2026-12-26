import type {
  DisplaySettingsStore,
  InterferenceSettings,
  StoredInterferenceSettings,
} from '../../application/port/SettingsStore'
import { ListeningInterference } from '../../domain/ListeningInterference'

/** 「顯示字幕翻譯」在 `chrome.storage.local` 的鍵與布林值；沒有值時為開啟。 */
export const SHOW_TRANSLATION_KEY = 'showTranslation'

/** 「快速切換」在 `chrome.storage.local` 的鍵與布林值；沒有值時為關閉。 */
export const QUICK_SWITCH_KEY = 'quickSwitchEnabled'

/** 聽力干擾的選項（`off`、`blur`、`noise`）、模糊程度與噪音音量（0～100）（20261225-154448/R-03）。 */
export const INTERFERENCE_KEY = 'listeningInterference'
export const BLUR_LEVEL_KEY = 'blurLevel'
export const NOISE_VOLUME_KEY = 'noiseVolume'

/** 更新前的背景噪音開關與種類，第一次更換選項時刪除。 */
export const LEGACY_NOISE_ENABLED_KEY = 'noiseEnabled'
export const LEGACY_NOISE_TYPE_KEY = 'noiseType'

/** 取出儲存內容中格式正確的聽力干擾設定。 */
function interferenceSettingsOf(
  values: Readonly<Record<string, unknown>>,
): Partial<InterferenceSettings> {
  const interference = Object.values(ListeningInterference).find(
    (candidate) => candidate === values[INTERFERENCE_KEY],
  )
  const blurLevel = values[BLUR_LEVEL_KEY]
  const volume = values[NOISE_VOLUME_KEY]
  return {
    ...(interference !== undefined ? { interference } : {}),
    ...(typeof blurLevel === 'number' ? { blurLevel } : {}),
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

  async readInterferenceSettings(): Promise<StoredInterferenceSettings> {
    const stored = await chrome.storage.local.get([
      INTERFERENCE_KEY,
      BLUR_LEVEL_KEY,
      NOISE_VOLUME_KEY,
      LEGACY_NOISE_ENABLED_KEY,
    ])
    const noiseEnabled = stored[LEGACY_NOISE_ENABLED_KEY]
    return {
      ...interferenceSettingsOf(stored),
      ...(typeof noiseEnabled === 'boolean' ? { noiseEnabled } : {}),
    }
  }

  async writeListeningInterference(
    listeningInterference: ListeningInterference,
  ): Promise<void> {
    // 先寫新的值再刪舊的，中途關閉瀏覽器也不會遺失設定
    await chrome.storage.local.set({
      [INTERFERENCE_KEY]: listeningInterference,
    })
    await chrome.storage.local.remove([
      LEGACY_NOISE_ENABLED_KEY,
      LEGACY_NOISE_TYPE_KEY,
    ])
  }

  async writeBlurLevel(blurLevel: number): Promise<void> {
    await chrome.storage.local.set({ [BLUR_LEVEL_KEY]: blurLevel })
  }

  async writeNoiseVolume(noiseVolume: number): Promise<void> {
    await chrome.storage.local.set({ [NOISE_VOLUME_KEY]: noiseVolume })
  }

  onInterferenceSettingsChange(
    listener: (changed: Partial<InterferenceSettings>) => void,
  ): void {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') {
        return
      }
      // 只看新的鍵：刪除舊的開關與種類不代表選項改變
      const changed = interferenceSettingsOf(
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
