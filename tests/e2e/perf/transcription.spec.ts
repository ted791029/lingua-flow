import { execFile, spawn, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { promisify } from 'node:util'
import {
  BACKEND_DIR,
  JAR,
  JVM_ARGS,
  schemaArgs,
} from '../support/backendCommand'
import { db } from '../support/db'
import type { WorkerEnvironment } from '../support/env'
import {
  BACKEND_PROBE_INTERVAL_MS,
  BACKEND_PROBE_TIMEOUT_MS,
} from '../support/timeouts'
import { expect, report, test } from './support'

// 20261230-233556/SC-003、SC-005：最常用的 3,000 個英文單字 95% 以上有 KK 音標；標音的更新與查詢不連到本機以外（R-01、R-02、R-06）

/** 這個量測自己的測試資料庫：每次刪掉重建，名稱和使用者的資料庫不同。 */
const TARGET: WorkerEnvironment = {
  userSchema: 'linguaflow_test_transcription',
  dictSchema: 'linguaflow_dict_test_transcription',
  backendPort: 18190,
  relayPort: 18191,
  fakeClaudePort: 18192,
  controlPort: 18193,
}
/** 字幕詞頻表（FrequencyWords 2018 英文）；只在量測時下載。 */
const WORD_LIST_URL =
  'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt'
const WORD_COUNT = 3_000
const START_TIMEOUT_MS = 300_000
/** 更新標音時刪掉再寫入整個語言，這一列會跟著消失：用來確認第二次啟動沒有重寫。 */
const MARKER = 'zzz-perf-marker'

const run = promisify(execFile)

/**
 * 實際執行的 java。PATH 上的 java 可能是轉呼叫的啟動器（Windows 的 javapath）：
 * 停掉它不會停掉後端，它的行程編號也看不到後端的連線。
 */
async function javaExecutable(): Promise<string> {
  const { stderr } = await run('java', [
    '-XshowSettings:properties',
    '-version',
  ])
  const home = /java\.home = (.+)/.exec(stderr)?.[1]?.trim()
  if (home === undefined) {
    throw new Error('找不到 java.home')
  }
  return join(home, 'bin', 'java')
}

/** 量測用的連接埠要沒有人在聽，否則會把別的服務當成剛啟動的後端。 */
async function expectPortFree(port: number): Promise<void> {
  await expect(
    fetch(`http://127.0.0.1:${port}`, {
      signal: AbortSignal.timeout(BACKEND_PROBE_TIMEOUT_MS),
    }),
    `連接埠 ${port} 已經有服務`,
  ).rejects.toThrow()
}

interface Backend {
  readonly child: ChildProcess
  readonly startMs: number
}

async function startBackend(
  jvmArgs: readonly string[],
  onSpawn: (child: ChildProcess) => void,
): Promise<Backend> {
  const java = await javaExecutable()
  await expectPortFree(TARGET.backendPort)
  const started = Date.now()
  const child = spawn(
    java,
    [
      ...JVM_ARGS,
      ...jvmArgs,
      '-jar',
      JAR,
      '--spring.profiles.active=test',
      `--server.port=${TARGET.backendPort}`,
      ...schemaArgs(TARGET),
    ],
    {
      cwd: BACKEND_DIR,
      stdio: 'inherit',
      // 不給真的 Claude API 位址與金鑰
      env: {
        ...process.env,
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${TARGET.fakeClaudePort}`,
        ANTHROPIC_API_KEY: 'test-key',
      },
    },
  )
  onSpawn(child)
  while (Date.now() - started < START_TIMEOUT_MS) {
    if (child.exitCode !== null) {
      throw new Error(`後端啟動失敗，結束代碼 ${child.exitCode}`)
    }
    try {
      await fetch(`http://127.0.0.1:${TARGET.backendPort}`, {
        signal: AbortSignal.timeout(BACKEND_PROBE_TIMEOUT_MS),
      })
      return { child, startMs: Date.now() - started }
    } catch {
      await new Promise((resolve) =>
        setTimeout(resolve, BACKEND_PROBE_INTERVAL_MS),
      )
    }
  }
  throw new Error('後端沒有在時限內啟動')
}

async function stop(child: ChildProcess | undefined): Promise<void> {
  if (child === undefined || child.exitCode !== null) {
    return
  }
  const exited = new Promise((resolve) => child.once('exit', resolve))
  child.kill()
  await exited
}

const isLocal = (address: string) =>
  /^(127\.|\[::1\]|\[::ffff:127\.|0\.0\.0\.0:|\[::\]:|\*:)/.test(address)

/** 每隔一段時間看這個行程的網路連線，記下本機以外的對象，直到呼叫回傳的函式。 */
function watchConnections(pid: number) {
  const remote = new Set<string>()
  let samples = 0
  let running = true
  const loop = (async () => {
    while (running) {
      const { stdout } = await run('netstat', ['-ano'], {
        maxBuffer: 16 * 1024 * 1024,
      })
      samples += 1
      for (const line of stdout.split(/\r?\n/)) {
        const parts = line.trim().split(/\s+/)
        if (parts.at(-1) === String(pid) && parts.length >= 4) {
          const address = parts[2]
          if (!isLocal(address)) {
            remote.add(address)
          }
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
  })()
  return async () => {
    running = false
    await loop
    return { remote: [...remote], samples }
  }
}

/** 後端以代理連外時都會經過這裡：記下對象並拒絕。 */
async function startRecordingProxy() {
  const targets: string[] = []
  const server = createServer((request, response) => {
    targets.push(request.url ?? '')
    response.writeHead(502)
    response.end()
  })
  server.on('connect', (request, socket) => {
    targets.push(request.url ?? '')
    socket.destroy()
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { server, targets, port: (server.address() as AddressInfo).port }
}

async function dropSchemas(): Promise<void> {
  for (const schema of [TARGET.userSchema, TARGET.dictSchema]) {
    // 只刪這個量測自己的測試資料庫
    expect(schema).toMatch(/_test_transcription$/)
    await db().query(`DROP SCHEMA IF EXISTS \`${schema}\``)
  }
}

async function count(sql: string, values: unknown[] = []): Promise<number> {
  const [rows] = await db().query(sql, values)
  return Number((rows as { n: number }[])[0].n)
}

async function frequentWords(): Promise<string[]> {
  const response = await fetch(WORD_LIST_URL, {
    signal: AbortSignal.timeout(60_000),
  })
  expect(response.status).toBe(200)
  return (await response.text())
    .split('\n')
    .slice(0, WORD_COUNT)
    .map((line) => line.split(' ')[0])
}

test('標音的啟動寫入時間與常用單字的覆蓋率', async () => {
  test.setTimeout(900_000)
  const table = `\`${TARGET.dictSchema}\`.transcriptions`
  const proxy = await startRecordingProxy()
  let child: ChildProcess | undefined
  const keep = (spawned: ChildProcess) => {
    child = spawned
  }
  try {
    await dropSchemas()
    const first = await startBackend([], keep)
    const written = await count(`SELECT COUNT(*) AS n FROM ${table}`)
    expect(written, '第一次啟動沒有寫入標音').toBeGreaterThan(100_000)
    await stop(first.child)
    await db().query(
      `INSERT INTO ${table} (language, match_key, position, reading) VALUES ('en', ?, 1, 'x')`,
      [MARKER],
    )

    const proxyArgs = ['http', 'https'].flatMap((scheme) => [
      `-D${scheme}.proxyHost=127.0.0.1`,
      `-D${scheme}.proxyPort=${proxy.port}`,
    ])
    let stopWatching: ReturnType<typeof watchConnections> | undefined
    const second = await startBackend(
      [...proxyArgs, '-Dhttp.nonProxyHosts=localhost|127.*|[::1]'],
      (spawned) => {
        keep(spawned)
        stopWatching = watchConnections(spawned.pid!)
      },
    )
    expect(
      await count(`SELECT COUNT(*) AS n FROM ${table} WHERE match_key = ?`, [
        MARKER,
      ]),
      '第二次啟動重寫了標音',
    ).toBe(1)

    const words = await frequentWords()
    expect(words).toHaveLength(WORD_COUNT)
    const missing: string[] = []
    for (const word of words) {
      const query = new URLSearchParams({ text: word, language: 'en' })
      const response = await fetch(
        `http://127.0.0.1:${TARGET.backendPort}/api/transcription?${query.toString()}`,
        { headers: { origin: `http://127.0.0.1:${TARGET.backendPort}` } },
      )
      expect(response.status, word).toBe(200)
      const { transcription } = (await response.json()) as {
        transcription: unknown
      }
      if (transcription === null) {
        missing.push(word)
      }
    }
    const network = await stopWatching!()
    const coverage = (WORD_COUNT - missing.length) / WORD_COUNT
    report('SC-003、SC-005 標音', {
      firstStartMs: first.startMs,
      secondStartMs: second.startMs,
      coverage: `${(coverage * 100).toFixed(1)}%`,
      missing: missing.join(' '),
      networkSamples: network.samples,
      outside: [...network.remote, ...proxy.targets].join(' '),
    })
    expect(network.samples).toBeGreaterThan(0)
    expect(network.remote).toEqual([])
    expect(proxy.targets).toEqual([])
    expect(coverage).toBeGreaterThanOrEqual(0.95)
  } finally {
    await stop(child)
    proxy.server.close()
    await dropSchemas()
  }
})
