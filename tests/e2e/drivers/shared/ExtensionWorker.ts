import type { BrowserContext, Worker } from '@playwright/test'

/** 等背景服務啟動的上限（毫秒）。 */
const SERVICE_WORKER_TIMEOUT_MS = 10_000

/** 插件的背景服務；還沒啟動時等它啟動。 */
export async function extensionWorker(
  context: BrowserContext,
): Promise<Worker> {
  return (
    context.serviceWorkers()[0] ??
    (await context.waitForEvent('serviceworker', {
      timeout: SERVICE_WORKER_TIMEOUT_MS,
    }))
  )
}
