import type { AudioTrack } from '../../domain/AudioTrack'
import type { SubtitleTrack } from '../../domain/SubtitleTrack'

/** YouTube 提供的字幕：字幕開關、目前字幕軌的內容、原本字幕的隱藏、目前的音軌與自動產生字幕的語言（R-08、R-09）。 */
export interface CaptionFeed {
  isSubtitleOn(): boolean
  /** 目前字幕軌的內容；字幕關閉或還沒有取得時為 null。 */
  readSubtitle(): SubtitleTrack | null
  hideSubtitle(): void
  /** 目前的音軌；還讀不到或判斷不出語言時為 null。 */
  currentAudioTrack(): AudioTrack | null
  /** 音軌語言還沒讀到、載入未滿 10 秒：計時要暫記，等判定。 */
  isAudioPending(): boolean
  /** 自動產生字幕軌的語言；沒有時為 null。 */
  autoCaptionLanguage(): string | null
}
