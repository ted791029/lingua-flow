import type { Clock } from '../../application/port/Clock'

/** 正式版的時鐘：使用系統時間與瀏覽器的計時器。 */
export class SystemClock implements Clock {
  now(): number {
    return Date.now()
  }

  setTimeout(callback: () => void, delayMs: number): () => void {
    const handle = globalThis.setTimeout(callback, delayMs)
    return () => globalThis.clearTimeout(handle)
  }

  setInterval(callback: () => void, intervalMs: number): () => void {
    const handle = globalThis.setInterval(callback, intervalMs)
    return () => globalThis.clearInterval(handle)
  }
}
