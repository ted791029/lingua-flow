/** 把背景噪音發出聲音的出口。`loudness` 為 0～1。 */
export interface NoiseOutput {
  /** 瀏覽器目前准不准頁面發出聲音。 */
  isSoundAllowed(): boolean
  /** 循環播放咖啡廳人聲；回傳是否成功。 */
  play(loudness: number): Promise<boolean>
  changeLoudness(loudness: number): void
  stop(): void
  /** 事先讀取並解碼，讓播放時不必等；失敗不影響之後的播放。 */
  preload(): void
}
