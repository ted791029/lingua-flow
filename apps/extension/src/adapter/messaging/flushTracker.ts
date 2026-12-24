/** 內容腳本請背景服務立即補送暫存的訊息類型。 */
export const RESEND_MESSAGE = 'linguaflow:resend'

/**
 * 內容腳本交給背景服務的暫存與補送訊息：背景服務做完才回覆，這裡記下還有沒有進行中的，
 * 讓測試知道插件是否完成補送。
 */
export class FlushTracker {
  private pending = 0

  constructor(
    private readonly onBusyChange: (busy: boolean) => void = () => undefined,
  ) {}

  async send(message: object): Promise<void> {
    this.pending += 1
    if (this.pending === 1) {
      this.onBusyChange(true)
    }
    try {
      await chrome.runtime.sendMessage(message)
    } catch {
      // 擴充功能重新載入後內容腳本失效
    } finally {
      this.pending -= 1
      if (this.pending === 0) {
        this.onBusyChange(false)
      }
    }
  }

  /** 請背景服務立即補送學習時間與跟讀紀錄。 */
  resend(): Promise<void> {
    return this.send({ type: RESEND_MESSAGE })
  }
}
