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

  /** 加入或切換成功：以服務回傳的項目更新或新增快取中的一筆；還沒有快取時不做。 */
  async saveItem(item: VocabularyItem): Promise<void> {
    const cached = await this.load()
    if (cached === undefined) {
      return
    }
    const vocabulary = cached.vocabulary.some((other) => other.id === item.id)
      ? cached.vocabulary.map((other) => (other.id === item.id ? item : other))
      : [...cached.vocabulary, item]
    await this.save(cached.settings, vocabulary)
  }
}
