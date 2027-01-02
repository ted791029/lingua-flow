import type { TranscriptionData } from './Transcription'
import type { VocabularyItem } from './vocabulary'

/** 單字庫項目與它的翻譯、例句（契約的 VocabularyEntryDetail）。 */
export interface ReviewEntry extends VocabularyItem {
  readonly translation: string | null
  readonly translationLanguage: string | null
  readonly lemma: string | null
  readonly examples: ReadonlyArray<{
    readonly id: number
    readonly original: string
  }>
}

/** 一張複習卡片，含正面與背面的全部內容（契約的 ReviewCard）。 */
export interface ReviewCard {
  readonly entry: ReviewEntry
  /** 單字或片語本身的標音；查不到時為 null。 */
  readonly transcription: TranscriptionData | null
  /** 取得卡片時已選擇過的次數；送出選擇時原樣帶回。 */
  readonly answerCount: number
}

/** 當前學習語言的複習張數（契約的 ReviewStatus）。 */
export interface ReviewStatus {
  readonly language: string | null
  readonly dueCount: number
  readonly newCount: number
  readonly hasMemorizingEntries: boolean
}

/** 下一張複習卡片與張數（契約的 ReviewNext）。 */
export interface ReviewNext {
  readonly status: ReviewStatus
  readonly nextCard: ReviewCard | null
}

/** 保存一次選擇的結果（契約的 ReviewOutcome）。 */
export interface ReviewOutcome extends ReviewNext {
  readonly counted: boolean
  readonly streak: number | null
  readonly worthMastering: boolean
}

/** 今天還可以複習的張數：到期加新卡。 */
export function remainingCount(status: ReviewStatus): number {
  return status.dueCount + status.newCount
}
