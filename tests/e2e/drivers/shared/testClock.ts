// 測試時刻：網站、插件與測試直接呼叫的 API 共用同一個（specs/truth/features/frontend/dsl.md「測試時刻」）。
import type { BrowserContext } from '@playwright/test'
import { extensionWorker } from './ExtensionWorker'

/** 以帶時區位移的 ISO 8601 寫法表示某個時刻。 */
export function localDateTime(epochMs: number): string {
  const date = new Date(epochMs)
  const offset = -date.getTimezoneOffset()
  const two = (value: number) => String(Math.abs(value)).padStart(2, '0')
  const local = new Date(epochMs + offset * 60_000).toISOString().slice(0, 19)
  return `${local}${offset < 0 ? '-' : '+'}${two(Math.trunc(offset / 60))}:${two(offset % 60)}`
}

/** 設定插件背景服務的假時鐘；背景服務啟動後、假時鐘掛上之前先等。 */
export async function setBackgroundClock(
  context: BrowserContext,
  epochMs: number,
): Promise<void> {
  const worker = await extensionWorker(context)
  await worker.evaluate(async (ms) => {
    const scope = globalThis as {
      __linguaflowTest?: (command: unknown) => void
    }
    const deadline = Date.now() + 5_000
    while (scope.__linguaflowTest === undefined) {
      if (Date.now() > deadline) {
        throw new Error('插件背景服務沒有測試控制通道')
      }
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    scope.__linguaflowTest({ target: 'clock', action: 'set', epochMs: ms })
  }, epochMs)
}

/** 讓插件背景服務的假時鐘走過一段時間，排定的計時器到期。 */
export async function advanceBackgroundClock(
  context: BrowserContext,
  ms: number,
): Promise<void> {
  const worker = await extensionWorker(context)
  await worker.evaluate((duration) => {
    const scope = globalThis as {
      __linguaflowTest?: (command: unknown) => void
    }
    scope.__linguaflowTest?.({
      target: 'clock',
      action: 'advance',
      ms: duration,
    })
  }, ms)
}
