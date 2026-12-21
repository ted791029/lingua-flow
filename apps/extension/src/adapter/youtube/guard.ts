/**
 * 對 YouTube 頁面的存取都經過這裡（NFR-009）：頁面結構改變或播放器沒有預期的內容時，
 * 例外只停用插件自己的功能，不往外傳到 YouTube 的程式，也不攔截或改變影片事件。
 */

/** 執行讀取或解析；丟出例外時回傳備用值。 */
export function guarded<T>(action: () => T, fallback: T): T {
  try {
    return action()
  } catch {
    return fallback
  }
}

/** 執行沒有回傳值的動作；丟出例外時忽略。 */
export function guardedSilently(action: () => void): void {
  guarded(action, undefined)
}

/** 執行非同步動作；失敗時忽略，且不產生未處理的拒絕。 */
export function guardedAsync(action: () => Promise<void>): void {
  try {
    action().catch(() => undefined)
  } catch {
    // 同步丟出的例外一樣只停用插件的功能
  }
}
