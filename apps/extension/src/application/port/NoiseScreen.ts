/** 設定面板上「無法播放背景噪音」的訊息與重試。 */
export interface NoiseScreen {
  showNoiseFailure(): void
  clearNoiseFailure(): void
}
