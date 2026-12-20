/** 影片的播放：暫停、繼續播放，以及目前是否在播放、是否在播放廣告。 */
export interface Playback {
  pause(): void
  resume(): void
  isPlaying(): boolean
  isAdPlaying(): boolean
}
