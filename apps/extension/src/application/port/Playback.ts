/** 影片的播放：讀取位置與狀態、暫停與繼續播放、從指定位置播放。 */
export interface Playback {
  /** 目前影片位置（毫秒）；沒有影片時回傳 null。 */
  positionMs(): number | null
  isPaused(): boolean
  isPlaying(): boolean
  isAdPlaying(): boolean
  pause(): void
  resume(): void
  /** 從指定位置（毫秒）播放。 */
  playFrom(ms: number): void
  /** 影片開始播放（含使用者與插件觸發的）。 */
  onPlay(listener: () => void): void
}
