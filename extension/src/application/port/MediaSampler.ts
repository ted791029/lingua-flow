/** 一次取樣時影片的播放狀態。 */
export interface MediaSample {
  /** 影片位置（秒）。 */
  readonly positionSeconds: number
  readonly playbackRate: number
  readonly paused: boolean
}

/** 媒體取樣的 port：計時每次取樣讀取影片位置與播放速度（R-13），沒有影片時回傳 null。 */
export interface MediaSampler {
  sample(): MediaSample | null
}
