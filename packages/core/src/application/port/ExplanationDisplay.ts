import type {
  AiExplanation,
  DictionaryExplanation,
} from '../../domain/explanation'
import type { DictionaryResult } from '../../domain/explanation'
import type { Transcription } from '../../domain/Transcription'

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

/** 載入中的區域：辭典（同時清掉機器翻譯區）、機器翻譯、AI 解釋、加入或切換狀態。 */
export type LoadingArea = 'dictionary' | 'translation' | 'ai' | 'save'

/** 解釋面板的內容更新；查詢以它通知畫面。插件的 PluginUi 與網站的 Website 實作。 */
export interface ExplanationDisplay {
  showDictionaryExplanation(explanation: DictionaryExplanation): void
  /** 辭典沒有收錄或沒有可用的母語辭典；帶回查詢結果讓畫面分辨兩種情況。 */
  showNotInDictionary(explanation: DictionaryExplanation): void
  /** 選取的是詞形變化時，標出查詢所用的原形。 */
  showBaseForm(baseForm: string): void
  showMachineTranslation(translation: string): void
  showUntranslatable(): void
  /** 提供「請 AI 解釋」（已設定母語時）。 */
  showAskAi(): void
  showLoading(area: LoadingArea): void
  showAiExplanation(explanation: AiExplanation): void
  showAiFailure(): void
  /** 查詢失敗；`code` 為服務回覆的錯誤代碼（例如內容已不存在）。 */
  showLookUpFailure(reason: 'unreachable' | 'error', code?: string): void
  /** 選取內容的標音；沒有標音或取得失敗時不呼叫。 */
  showTranscription(transcription: Transcription): void
}
