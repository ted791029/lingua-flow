import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const E2E_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
export const ROOT_DIR = join(E2E_DIR, '..', '..')

/** 插件建置時寫入的服務位址；瀏覽器把它們轉到所屬 worker 的那一套（browser.ts）。 */
export const BUILT_IN_SERVICE_PORT = 8080
/** 插件測試版的服務網址，與 apps/extension/src/adapter/platform-test/relayEndpoint.ts 一致。 */
export const BUILT_IN_RELAY_PORT = 18080

const FIRST_PORT = 18100
const PORTS_PER_WORKER = 10

/** 一個 worker 自己的一套測試環境：兩個 schema、後端與三個假服務。 */
export interface WorkerEnvironment {
  readonly userSchema: string
  readonly dictSchema: string
  readonly backendPort: number
  readonly relayPort: number
  readonly fakeClaudePort: number
  /** 測試控制通道：測試程式在 worker 中以它操作 globalSetup 啟動的假服務。 */
  readonly controlPort: number
}

/** 第 `index` 個 worker（自 0 起）的測試環境；schema 與連接埠都由編號推得。 */
export function environmentOf(index: number): WorkerEnvironment {
  const port = FIRST_PORT + index * PORTS_PER_WORKER
  return {
    userSchema: `linguaflow_test_w${index}`,
    dictSchema: `linguaflow_dict_test_w${index}`,
    backendPort: port,
    relayPort: port + 1,
    fakeClaudePort: port + 2,
    controlPort: port + 3,
  }
}

/** 目前 worker 的測試環境；worker 失敗後重新啟動時編號不變。 */
export const environment = environmentOf(
  Number(process.env.TEST_PARALLEL_INDEX ?? 0),
)
export const USER_SCHEMA = environment.userSchema
export const DICT_SCHEMA = environment.dictSchema
export const BACKEND_URL = `http://127.0.0.1:${environment.backendPort}`
export const RELAY_PORT = environment.relayPort
export const CONTROL_URL = `http://127.0.0.1:${environment.controlPort}`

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
