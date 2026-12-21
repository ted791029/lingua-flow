import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const E2E_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
export const ROOT_DIR = join(E2E_DIR, '..', '..')

/** 測試使用的獨立 schema，與 apps/backend/src/test/resources/application-test.yml 一致（R-17）。 */
export const USER_SCHEMA = 'linguaflow_test'
export const DICT_SCHEMA = 'linguaflow_dict_test'

export const BACKEND_URL = 'http://127.0.0.1:8080'
/** 插件測試版的服務網址，與 apps/extension/src/adapter/platform-test/relayEndpoint.ts 一致。 */
export const RELAY_PORT = 18080
export const FAKE_CLAUDE_PORT = 18089
/** 測試控制通道：測試程式在 worker 中以它操作 globalSetup 啟動的假服務。 */
export const CONTROL_PORT = 18090
export const CONTROL_URL = `http://127.0.0.1:${CONTROL_PORT}`

/** 讀根目錄的 .env（資料庫帳密）；不存在時回傳空物件。 */
export function readDotEnv(): Record<string, string> {
  let text: string
  try {
    text = readFileSync(join(ROOT_DIR, '.env'), 'utf8')
  } catch {
    return {}
  }
  const values: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)
    if (match !== null && !line.trimStart().startsWith('#')) {
      values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
    }
  }
  return values
}
