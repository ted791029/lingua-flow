import type { VocabularyStatus } from '../../domain/vocabulary'

/** 不能加入單字庫的原因。 */
export type AddUnavailableReason =
  | { readonly kind: 'noSettings' }
  | { readonly kind: 'noLearningLanguage' }
  | { readonly kind: 'notLearningLanguage'; readonly language: string }
  | { readonly kind: 'autoTranslated' }

/** 送出的操作：加入，或切換狀態。 */
export type SaveOperation = 'add' | 'switch'

/** 操作完成後的結果：新加入、加入時才發現已在單字庫、已切換狀態。 */
export type SaveCompletion = 'added' | 'alreadyAdded' | 'switched'

/** 加入單字庫與切換狀態的畫面。 */
export interface VocabularyActionDisplay {
  /** 不能加入的原因，取代先前顯示的原因與加入的操作；沒有原因時為空陣列。 */
  showAddUnavailable(reasons: readonly AddUnavailableReason[]): void
  /** 提供加入並顯示將存的翻譯：還在查詢時為 null，沒有翻譯時為空字串。 */
  showTranslationToSave(translation: string | null): void
  /** 內容已在單字庫：顯示它實際的狀態。`completion` 為剛完成的操作。 */
  showEntryStatus(status: VocabularyStatus, completion?: SaveCompletion): void
  /** 當天加入的單字與片語超過建議的個數：提醒但不阻止（20261225-153844/FR-019）。 */
  suggestDailyPace(addedToday: number): void
  /** 送出失敗：畫面顯示訊息與「重試」，狀態與標色維持原狀。 */
  showSaveFailure(
    operation: SaveOperation,
    reason: 'unreachable' | 'error',
    /** 服務回覆的錯誤代碼，例如內容已不存在、語言已不是學習語言。 */
    code?: string,
  ): void
}
