import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, type BrowserContext } from '@playwright/test'
import {
  BUILT_IN_RELAY_PORT,
  BUILT_IN_SERVICE_PORT,
  environment,
  ROOT_DIR,
} from './env'
import { NAVIGATION_TIMEOUT_MS } from './timeouts'

const EXTENSION_DIR = join(
  ROOT_DIR,
  'apps',
  'extension',
  '.output',
  'chrome-mv3-test',
)

/** 插件寫死的服務位址改連到這個 worker 的後端與轉送器，不會連到平常使用的後端。 */
const SERVICE_MAPPING = [
  `MAP 127.0.0.1:${BUILT_IN_SERVICE_PORT} 127.0.0.1:${environment.backendPort}`,
  `MAP 127.0.0.1:${BUILT_IN_RELAY_PORT} 127.0.0.1:${environment.relayPort}`,
].join(', ')

export interface ExtensionBrowser {
  readonly context: BrowserContext
  readonly userDataDir: string
  /** 關閉 Chrome；`keepData` 為真時保留使用者資料夾，供同一份資料重新啟動。 */
  close(keepData?: boolean): Promise<void>
}

/** 以全新的使用者資料夾（或指定的既有資料夾）啟動載入插件測試版的 Chrome 持久情境（R-17）。 */
export async function launchBrowserWithExtension(
  existingUserDataDir?: string,
): Promise<ExtensionBrowser> {
  const userDataDir =
    existingUserDataDir ?? (await mkdtemp(join(tmpdir(), 'linguaflow-e2e-')))
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chromium',
    // 預設無畫面；設定環境變數 HEADED=1 時開出 Chrome 視窗，方便看著測試執行
    headless: process.env.HEADED !== '1',
    args: [
      '--autoplay-policy=no-user-gesture-required',
      `--disable-extensions-except=${EXTENSION_DIR}`,
      `--load-extension=${EXTENSION_DIR}`,
      `--host-resolver-rules=${SERVICE_MAPPING}`,
    ],
  })
  context.setDefaultNavigationTimeout(NAVIGATION_TIMEOUT_MS)
  return {
    context,
    userDataDir,
    async close(keepData = false) {
      await context.close()
      if (!keepData) {
        await rm(userDataDir, { recursive: true, force: true })
      }
    },
  }
}
