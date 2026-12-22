import type { Language } from 'core'

/** 辨識停止的失敗原因；`no-speech` 與沒有錯誤的結束不是失敗（20261221-205519/R-01）。 */
export type RecognitionFailure =
  | 'NO_PERMISSION'
  | 'NO_MICROPHONE'
  | 'LANGUAGE_UNSUPPORTED'
  | 'RECOGNIZER_UNREACHABLE'

/** 一段辨識的通知。 */
export interface RecognitionListener {
  /** 這一段到目前為止聽到的全部內容，包含還沒確定的部分。 */
  heard(text: string): void
  /** 這一段辨識自行結束（太久沒有聲音等），錄音仍在進行，由使用端決定要不要續接（R-02）。 */
  ended(): void
  failed(reason: RecognitionFailure): void
}

/** 語音辨識服務。 */
export interface SpeechRecognizer {
  /**
   * 以字幕的語言標籤開始一段辨識，收音開始後完成；同一次錄音中再次呼叫時沿用同一個收音。
   * 不能開始時以 `listener.failed` 通知。
   */
  recognize(languageTag: string, listener: RecognitionListener): Promise<void>
  /** 結束收音與辨識，最後的結果送出後完成。 */
  stop(): Promise<void>
  isSupported(language: Language): boolean
  isReachable(): boolean
}
