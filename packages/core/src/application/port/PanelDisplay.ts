import type { PronunciationResult } from '../../domain/PronunciationResult'
import type { Selection } from '../../domain/selection'

/** 解釋面板的畫面：顯示面板、提示先設定母語、關閉面板。插件的 PluginUi 與網站的 Website 實作。 */
export interface PanelDisplay {
  /**
   * 顯示選取的內容與所在的原句（都在 `selection` 內）；`nativeLanguage` 還不知道或尚未設定時為 null。
   * 同一個選取的內容再次呼叫時只更新母語，已顯示的解釋不動。
   */
  showPanel(selection: Selection, nativeLanguage: string | null): void
  /** 面板中提示到網站設定母語。 */
  showSetNativeLanguagePrompt(): void
  closePanel(): void
  /** 發音的結果，供說明沒有念成的原因；重新念之前以 null 移除先前的說明。 */
  showPronunciation(result: PronunciationResult | null): void
}
