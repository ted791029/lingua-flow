/** 取消排程的函式。 */
export type CancelTimer = () => void

/** 時鐘的 port：計時與補送依它取得現在時間與排程，測試版可由測試控制（NFR-016）。 */
export interface Clock {
  /** 現在時間，自 1970-01-01T00:00:00Z 起的毫秒數。 */
  now(): number
  setTimeout(callback: () => void, delayMs: number): CancelTimer
  setInterval(callback: () => void, intervalMs: number): CancelTimer
}
