import type { DictionaryResult } from '../../domain/explanation'

/** 辭典區的狀態。 */
export type LookupState =
  | { readonly kind: 'loading' }
  /** 字幕語言與母語相同，不查詢。 */
  | { readonly kind: 'skipped' }
  | { readonly kind: 'noNative' }
  | { readonly kind: 'failed'; readonly reason: 'unreachable' | 'error' }
  | { readonly kind: 'done'; readonly dictionary: DictionaryResult }

/** 機器翻譯區的狀態：只在沒有可用的辭典或辭典沒有收錄時才翻譯。 */
export type TranslationState =
  | { readonly kind: 'none' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'unavailable' }

/** AI 解釋區的狀態。 */
export type AiState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'result'; readonly text: string }
  | { readonly kind: 'failed' }

/** 解釋面板的內容更新；use case 以它通知畫面。 */
export interface ExplanationView {
  setLookup(state: LookupState): void
  setTranslation(state: TranslationState): void
  setAi(state: AiState): void
}
