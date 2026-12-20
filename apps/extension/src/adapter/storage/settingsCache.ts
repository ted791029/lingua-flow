import type { VocabularyItem } from 'core'
import type {
  SettingsData,
  SettingsStore,
} from '../../application/port/SettingsStore'

const CACHE_KEY = 'settings-cache'

interface Cached {
  readonly settings: SettingsData
  readonly vocabulary: readonly VocabularyItem[]
}

/** 設定與單字庫的快取（R-14）。 */
export class ChromeSettingsCache implements SettingsStore {
  async load(): Promise<Cached | undefined> {
    const stored = await chrome.storage.local.get(CACHE_KEY)
    return stored[CACHE_KEY] as Cached | undefined
  }

  async save(
    settings: SettingsData,
    vocabulary: readonly VocabularyItem[],
  ): Promise<void> {
    const cached: Cached = { settings, vocabulary }
    await chrome.storage.local.set({ [CACHE_KEY]: cached })
  }
}
