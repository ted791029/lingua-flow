/** 影片播放器的 port：讀取位置、暫停與繼續播放。 */
export interface Player {
  /** 目前影片位置（毫秒）；沒有影片時回傳 null。 */
  positionMs(): number | null
  isPaused(): boolean
  pause(): void
  play(): void
  /** 影片開始播放（含使用者與插件觸發的）。 */
  onPlay(listener: () => void): void
}
