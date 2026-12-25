/** YouTube 播放器的音量。 */
export interface VideoVolume {
  /** 0～1。 */
  volume(): number
  isMuted(): boolean
}
