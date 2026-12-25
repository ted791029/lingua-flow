import { execFileSync, spawn } from 'node:child_process'
import type { FullConfig } from '@playwright/test'
import { assertPortsFree } from './backendPort'
import { startControlServer } from './control'
import { BACKEND_DIR, JAR, JVM_ARGS, schemaArgs } from './backendCommand'
import { ECDICT, importDictionary, JAPANESE } from './dictionaryImport'
import { environmentOf, ROOT_DIR } from './env'
import globalTeardown from './globalTeardown'
import { running, WorkerServices } from './state'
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

async function waitForBackend(services: WorkerServices): Promise<void> {
  const { backend, environment } = services
  const deadline = Date.now() + BACKEND_START_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (backend?.exitCode !== null && backend?.exitCode !== undefined) {
      throw new Error(`後端啟動失敗，結束代碼 ${backend.exitCode}`)
    }
    try {
      await fetch(`http://127.0.0.1:${environment.backendPort}`, {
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

export default async function globalSetup(config: FullConfig): Promise<void> {
  console.log(`同時執行 ${config.workers} 個 worker`)
  const environments = Array.from({ length: config.workers }, (_, index) =>
    environmentOf(index),
  )
  await assertPortsFree(
    environments.flatMap((environment) => [
      environment.backendPort,
      environment.relayPort,
      environment.fakeClaudePort,
      environment.controlPort,
    ]),
  )

  // 插件測試版與網站（網站由後端的 linguaflow.website-dir 提供）；每個 worker 共用同一份建置結果
  run('npm', ['run', 'build:test', '-w', 'extension'])
  run('npm', ['run', 'build', '-w', 'website'])
  run('mvn', ['-q', '-f', 'apps/backend/pom.xml', 'package', '-DskipTests'])

  try {
    await Promise.all(
      environments.map((environment) => {
        const services = new WorkerServices(environment)
        running.push(services)
        return startServices(services)
      }),
    )
  } catch (error) {
    // globalSetup 失敗時 Playwright 不執行 globalTeardown，已啟動的後端要自己結束
    await globalTeardown()
    throw error
  }
}

/** 啟動一個 worker 的那一套：以小型辭典執行 T018 的匯入命令，再啟動假服務與後端。 */
async function startServices(services: WorkerServices): Promise<void> {
  const { environment, fakeClaude, relay } = services
  await importDictionary('en', ECDICT, environment)
  await importDictionary('ja', JAPANESE, environment)

  await fakeClaude.start(environment.fakeClaudePort)
  await relay.start()
  services.control = await startControlServer(
    environment.controlPort,
    fakeClaude,
    relay,
  )

  services.backend = spawn(
    'java',
    [
      ...JVM_ARGS,
      '-jar',
      JAR,
      '--spring.profiles.active=test',
      `--server.port=${environment.backendPort}`,
      ...schemaArgs(environment),
    ],
    {
      cwd: BACKEND_DIR,
      stdio: 'inherit',
      shell: false,
      // 後端呼叫的 Claude API 改為假 Claude（R-17）
      env: {
        ...process.env,
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${environment.fakeClaudePort}`,
        ANTHROPIC_API_KEY: 'test-key',
      },
    },
  )
  await waitForBackend(services)
  await warmUpBackend(services)
}

/** 先呼叫一次主要端點，讓第一個測試不必等後端載入類別與連線（插件等待服務的時限只有 3 秒）。 */
async function warmUpBackend({ environment }: WorkerServices): Promise<void> {
  const paths = [
    '/api/settings',
    '/api/dictionary?text=apple&type=word&language=en&nativeLanguage=zh-Hant',
  ]
  for (const port of [environment.backendPort, environment.relayPort]) {
    const base = `http://127.0.0.1:${port}`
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
