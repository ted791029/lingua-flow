import { Language, VocabularyEntry, type VocabularyItem } from 'core'
import type { MarkedWords } from './port/MarkedWords'

/** 影片頁持有的單字庫：取得設定時整份更新，加入或切換成功時更新一筆。 */
export class SyncedVocabulary implements MarkedWords {
  private entries: readonly VocabularyEntry[] = []

  markedEntries(language: Language): readonly VocabularyEntry[] {
    return this.entries.filter((entry) =>
      new Language(entry.item.language).isSameAs(language),
    )
  }

  apply(items: readonly VocabularyItem[]): void {
    this.entries = items.map((item) => new VocabularyEntry(item))
  }

  /** 以服務回傳的項目更新或新增一筆。 */
  store(item: VocabularyItem): void {
    const entry = new VocabularyEntry(item)
    this.entries = this.entries.some((other) => other.item.id === item.id)
      ? this.entries.map((other) => (other.item.id === item.id ? entry : other))
      : [...this.entries, entry]
  }
}
