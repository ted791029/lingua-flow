import { execFileSync, spawn } from 'node:child_process'
import { assertBackendPortFree } from './backendPort'
import { startControlServer } from './control'
import {
  BACKEND_DIR,
  ECDICT,
  importDictionarySync,
  JAPANESE,
  JAR,
  TEST_SCHEMA_ARGS,
} from './dictionaryImport'
import { BACKEND_URL, FAKE_CLAUDE_PORT, RELAY_PORT, ROOT_DIR } from './env'
import { fakeClaude, relay, running } from './state'
import {
  BACKEND_PROBE_INTERVAL_MS,
  BACKEND_PROBE_TIMEOUT_MS,
  BACKEND_START_TIMEOUT_MS,
  WARM_UP_TIMEOUT_MS,
} from './timeouts'

const shell = process.platform === 'win32'

function run(command: string, args: string[], cwd = ROOT_DIR): void {
  execFileSync(command, args, { cwd, stdio: 'inherit', shell })
}

async function waitForBackend(): Promise<void> {
  const deadline = Date.now() + BACKEND_START_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (
      running.backend?.exitCode !== null &&
      running.backend?.exitCode !== undefined
    ) {
      throw new Error(`後端啟動失敗，結束代碼 ${running.backend.exitCode}`)
    }
    try {
      await fetch(BACKEND_URL, {
        signal: AbortSignal.timeout(BACKEND_PROBE_TIMEOUT_MS),
      })
      return
    } catch {
      await new Promise((resolve) =>
        setTimeout(resolve, BACKEND_PROBE_INTERVAL_MS),
      )
    }
  }
  throw new Error(`後端在 ${BACKEND_START_TIMEOUT_MS / 1000} 秒內沒有啟動`)
}

export default async function globalSetup(): Promise<void> {
  await assertBackendPortFree(BACKEND_URL)

  // 插件測試版與網站（網站由後端的 linguaflow.website-dir 提供）
  run('npm', ['run', 'build:test', '-w', 'extension'])
  run('npm', ['run', 'build', '-w', 'website'])
  run('mvn', ['-q', '-f', 'apps/backend/pom.xml', 'package', '-DskipTests'])

  // 以小型辭典執行 T018 的匯入命令，寫入 linguaflow_dict_test
  importDictionarySync('en', ECDICT)
  importDictionarySync('ja', JAPANESE)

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
  await waitForBackend()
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
          signal: AbortSignal.timeout(WARM_UP_TIMEOUT_MS),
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
