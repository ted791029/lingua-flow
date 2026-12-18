/** 單字庫項目的類型。 */
export type VocabularyType = 'word' | 'phrase'

/** 單字庫項目的狀態：記憶中或已熟練。 */
export type VocabularyStatus = 'memorizing' | 'mastered'

/** 一筆單字庫項目，不含例句（契約的 VocabularyEntry）。 */
export interface VocabularyItem {
  readonly id: number
  readonly text: string
  readonly type: VocabularyType
  readonly language: string
  readonly status: VocabularyStatus
}

/** 另一種狀態。 */
export function otherStatus(status: VocabularyStatus): VocabularyStatus {
  return status === 'memorizing' ? 'mastered' : 'memorizing'
}
