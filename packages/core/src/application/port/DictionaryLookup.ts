import type { DictionaryResult, ServiceOutcome } from '../../domain/explanation'
import type { SelectionType } from '../../domain/selection'
import type { TranscriptionData } from '../../domain/Transcription'

export interface DictionaryLookupRequest {
  readonly text: string
  readonly type: SelectionType
  readonly language: string
  readonly nativeLanguage: string
}

/** 查詢母語辭典的 port：由服務查詢，辭典只在本機（NFR-011）。 */
export interface DictionaryLookup {
  lookUp(
    request: DictionaryLookupRequest,
  ): Promise<ServiceOutcome<DictionaryResult>>
  /** 另外取得選取內容的標音，不等辭典；標音附在辭典結果中的畫面（網站的單字庫）省略。 */
  findTranscription?(request: {
    readonly text: string
    readonly language: string
  }): Promise<
    ServiceOutcome<{ readonly transcription: TranscriptionData | null }>
  >
}
