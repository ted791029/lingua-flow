import type {
  CaptionSegmentData,
  CaptionTrackRef,
} from '../../domain/captionTrack'

/** 頁面環境讀到的播放器狀態。 */
export interface PlayerState {
  /** YouTube 播放器的音量（0～1）與是否靜音。 */
  readonly volume?: number
  readonly muted?: boolean
  /** YouTube 字幕是否打開。 */
  readonly captionsOn: boolean
  /** 目前選擇的字幕軌；字幕關閉時沒有。 */
  readonly track?: CaptionTrackRef
  /** 播放器正在播放廣告。 */
  readonly adShowing: boolean
  /** 目前的音軌；還讀不到或判斷不出語言時沒有（R-09）。 */
  readonly audio?: AudioTrackRef
  /** 音軌語言還沒讀到、載入未滿 10 秒（暫記中）。 */
  readonly audioPending?: boolean
  /** 這部影片自動產生字幕的語言；沒有時為 undefined。 */
  readonly autoCaption?: string
}

/** 目前音軌的語言與是否為 YouTube 自動配音。 */
export interface AudioTrackRef {
  readonly language: string
  readonly autoDubbed: boolean
}

/** 播放器自己請求並取得的一份字幕。 */
export interface CaptionData {
  /** 字幕所屬的影片。 */
  readonly videoId: string
  readonly track: CaptionTrackRef
  readonly segments: readonly CaptionSegmentData[]
}

/** 字幕來源的 port：由頁面環境的腳本攔截字幕請求與讀取播放器狀態，交給內容腳本（R-08、R-09）。 */
export interface SubtitleSource {
  onCaptions(listener: (data: CaptionData) => void): void
  onPlayerState(listener: (state: PlayerState) => void): void
  /** YouTube 以單頁方式換影片；`videoId` 是換到的影片，不在影片頁時為 null。 */
  onNavigate(listener: (videoId: string | null) => void): void
}
