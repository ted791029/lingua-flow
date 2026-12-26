/** 設定面板上「無法使用高斯模糊」的訊息與重試。 */
export interface BlurScreen {
  showBlurFailure(): void
  clearBlurFailure(): void
}
