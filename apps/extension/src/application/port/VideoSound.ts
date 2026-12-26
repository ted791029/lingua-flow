/** 影片聲音的模糊與原聲（20261225-154448/R-01、R-02）。 */
export interface VideoSound {
  /** 瀏覽器目前准不准插件發出聲音。 */
  isSoundAllowed(): boolean
  /**
   * 把目前影片的聲音改為 `blurLevel`（1～100）的模糊；回傳有沒有成功，沒有成功時影片仍是原聲。
   * 重疊呼叫時以最後一次的程度作用。
   */
  blur(blurLevel: number): Promise<boolean>
  /** 影片恢復原聲；還在進行中的 `blur()` 不再生效。 */
  restore(): void
}
