import type { Language, VocabularyEntry, VocabularyItem } from 'core'

/** 要在字幕上標示的單字庫：指定語言的項目，以及套用最新的單字庫。 */
export interface MarkedWords {
  markedEntries(language: Language): readonly VocabularyEntry[]
  /** 套用最新的單字庫：取得設定時由服務提供，網站的更改在這時套用。 */
  apply(items: readonly VocabularyItem[]): void
}
