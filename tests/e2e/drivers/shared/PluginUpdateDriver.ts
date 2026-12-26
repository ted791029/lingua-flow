import type { BrowserContext } from '@playwright/test'
import { extensionWorker } from './ExtensionWorker'
import type { World } from './World'

/** 等重新載入後的背景服務啟動的上限（毫秒）。 */
const RELOAD_TIMEOUT_MS = 10_000

/**
 * 打開擴充功能的開發人員模式：沒有打開時，以 `--load-extension` 載入的插件重新載入後會被 Chrome 停用，
 * 不會再啟動。
 */
async function enableDeveloperMode(context: BrowserContext): Promise<void> {
  const page = await context.newPage()
  try {
    await page.goto('chrome://extensions')
    await page.evaluate(() => {
      const { chrome } = globalThis as unknown as {
        chrome: {
          developerPrivate: {
            updateProfileConfiguration(
              update: { inDeveloperMode: boolean },
              done: () => void,
            ): void
          }
        }
      }
      return new Promise<void>((resolve) =>
        chrome.developerPrivate.updateProfileConfiguration(
          { inDeveloperMode: true },
          resolve,
        ),
      )
    })
  } finally {
    await page.close()
  }
}

/**
 * 重新載入同一份插件測試版，模擬插件更新：插件儲存空間保留。重新載入前就開著的影片分頁不再使用
 * （dsl.md「更新插件」）。
 */
export async function updateExtension(world: World): Promise<void> {
  const context = world.browser.context
  const worker = await extensionWorker(context)
  // 持久情境關掉最後一個分頁會連瀏覽器一起結束，先確保留有一個空白分頁
  if (context.pages().every((page) => page === world.videoPage)) {
    await context.newPage()
  }
  await world.videoPage?.close()
  world.videoPage = undefined
  await enableDeveloperMode(context)
  const restarted = context.waitForEvent('serviceworker', {
    timeout: RELOAD_TIMEOUT_MS,
  })
  await worker.evaluate(() => {
    const { chrome } = globalThis as unknown as {
      chrome: { runtime: { reload(): void } }
    }
    // 等這次呼叫回傳後才重新載入
    setTimeout(() => chrome.runtime.reload(), 0)
  })
  await restarted
}
