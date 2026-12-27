import type { PronunciationResult } from '../../domain/PronunciationResult'
import type { Voice } from '../../domain/Voice'

/** 瀏覽器的發音（20261225-153844/R-06）。只收到要念的文字與語音。 */
export interface SpeechSynthesizer {
  /** 目前的語音清單。 */
  voices(): readonly Voice[]
  /** 語音清單是否已經確定：拿到語音，或等到時限仍是空的。 */
  voicesKnown(): boolean
  /** 清單改變或確定時通知；回傳取消通知的函式。 */
  onVoicesChanged(listener: () => void): () => void
  /** 念完、被停止或失敗時回覆結果。 */
  speak(text: string, voice: Voice): Promise<PronunciationResult>
  stop(): void
}
