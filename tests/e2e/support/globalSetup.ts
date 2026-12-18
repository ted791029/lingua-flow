import { execFileSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { startControlServer } from './control'
import { BACKEND_URL, FAKE_CLAUDE_PORT, RELAY_PORT, ROOT_DIR } from './env'
import { fakeClaude, relay, running } from './state'

const BACKEND_DIR = join(ROOT_DIR, 'apps', 'backend')
const JAR = join(BACKEND_DIR, 'target', 'backend-0.0.1-SNAPSHOT.jar')
const ECDICT = join(
  ROOT_DIR,
  'tests',
  'e2e',
  'fixtures',
  'dictionary',
  'ecdict.csv',
)
const JAPANESE = join(
  ROOT_DIR,
  'tests',
  'e2e',
  'fixtures',
  'dictionary',
  'ja-wiktextract.jsonl',
)
const shell = process.platform === 'win32'

function run(command: string, args: string[], cwd = ROOT_DIR): void {
  execFileSync(command, args, { cwd, stdio: 'inherit', shell })
}

/** 測試用的資料庫結構：測試設定檔在後端的測試資源中，不在可執行檔內，所以以命令列參數指定（clearUserData 清的就是這兩個結構）。 */
const TEST_SCHEMA_ARGS = [
  '--spring.flyway.schemas=linguaflow_test,linguaflow_dict_test',
  '--spring.flyway.placeholders.user_schema=linguaflow_test',
  '--spring.flyway.placeholders.dict_schema=linguaflow_dict_test',
]

function importDictionary(language: string, source: string): void {
  if (!existsSync(source)) {
    throw new Error(`找不到小型辭典檔 ${source}`)
  }
  // 後端的 application.yml 以相對於後端資料夾的路徑讀 ../../.env 與 ../website/dist，所以在後端資料夾執行
  run(
    'java',
    [
      '-jar',
      JAR,
      '--spring.profiles.active=test',
      ...TEST_SCHEMA_ARGS,
      `--import-dictionary=${language}`,
      `--source=${source}`,
    ],
    BACKEND_DIR,
  )
}

async function waitForBackend(timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (
      running.backend?.exitCode !== null &&
      running.backend?.exitCode !== undefined
    ) {
      throw new Error(`後端啟動失敗，結束代碼 ${running.backend.exitCode}`)
    }
    try {
      await fetch(BACKEND_URL, { signal: AbortSignal.timeout(1000) })
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  throw new Error(`後端在 ${timeoutMs / 1000} 秒內沒有啟動`)
}

export default async function globalSetup(): Promise<void> {
  // 插件測試版與網站（網站由後端的 linguaflow.website-dir 提供）
  run('npm', ['run', 'build:test', '-w', 'extension'])
  run('npm', ['run', 'build', '-w', 'website'])
  run('mvn', ['-q', '-f', 'apps/backend/pom.xml', 'package', '-DskipTests'])

  // 以小型辭典執行 T018 的匯入命令，寫入 linguaflow_dict_test
  importDictionary('en', ECDICT)
  importDictionary('ja', JAPANESE)

  await fakeClaude.start(FAKE_CLAUDE_PORT)
  await relay.start()
  running.control = await startControlServer()

  running.backend = spawn(
    'java',
    ['-jar', JAR, '--spring.profiles.active=test', ...TEST_SCHEMA_ARGS],
    {
      cwd: BACKEND_DIR,
      stdio: 'inherit',
      shell: false,
      // 後端呼叫的 Claude API 改為假 Claude（R-17）
      env: {
        ...process.env,
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${FAKE_CLAUDE_PORT}`,
        ANTHROPIC_API_KEY: 'test-key',
      },
    },
  )
  await waitForBackend(120_000)
  await warmUpBackend()
}

/** 先呼叫一次主要端點，讓第一個測試不必等後端載入類別與連線（插件等待服務的時限只有 3 秒）。 */
async function warmUpBackend(): Promise<void> {
  const paths = [
    '/api/settings',
    '/api/dictionary?text=apple&type=word&language=en&nativeLanguage=zh-Hant',
  ]
  for (const base of [BACKEND_URL, `http://127.0.0.1:${RELAY_PORT}`]) {
    for (const path of paths) {
      try {
        const started = Date.now()
        const response = await fetch(`${base}${path}`, {
          signal: AbortSignal.timeout(30_000),
        })
        console.log(
          `暖機 ${base}${path} → ${response.status}，${Date.now() - started} ms`,
        )
      } catch (error) {
        console.log(`暖機 ${base}${path} 失敗：${String(error)}`)
      }
    }
  }
}
