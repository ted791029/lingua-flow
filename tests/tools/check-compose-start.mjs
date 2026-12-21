// 以 Compose 實際啟動一次，逐項檢查 20261218-234241 的啟動需求（NFR-008、NFR-009、SC-010、R-10）。
// 用法（在根目錄）：node tests/tools/check-compose-start.mjs
// 使用專案名稱 linguaflow-check 與另一組連接埠，不碰平常使用的容器與 volume；結束時以 down -v 清除自己建立的東西。
import { execFileSync, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const PROJECT = 'linguaflow-check'
const BACKEND_PORT = '18081'
const DB_PORT = '13307'
const BASE = `http://127.0.0.1:${BACKEND_PORT}`
const START_LIMIT_MS = 60_000
const env = { ...process.env, BACKEND_PORT, DB_PORT }

const results = []
function record(name, ok, detail = '') {
  results.push({ name, ok, detail })
  console.log(
    `${ok ? '通過' : '失敗'}：${name}${detail ? `（${detail}）` : ''}`,
  )
}

function compose(args, options = {}) {
  return spawnSync('docker', ['compose', '-p', PROJECT, ...args], {
    cwd: ROOT,
    env,
    encoding: 'utf8',
    ...options,
  })
}

function composeOk(args) {
  const result = compose(args)
  if (result.status !== 0) {
    throw new Error(
      `docker compose ${args.join(' ')} 失敗：${(result.stderr || result.stdout).slice(-800)}`,
    )
  }
  return result.stdout
}

function dotEnv() {
  const values = {}
  for (const line of readFileSync(join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)
    if (match) {
      values[match[1]] = match[2]
    }
  }
  return values
}

async function waitUntilUsable(limitMs) {
  const started = Date.now()
  while (Date.now() - started < limitMs) {
    try {
      const home = await fetch(`${BASE}/`, {
        signal: AbortSignal.timeout(2000),
      })
      const api = await fetch(`${BASE}/api/settings`, {
        signal: AbortSignal.timeout(2000),
      })
      if (home.status === 200 && api.status === 200) {
        return Date.now() - started
      }
    } catch {
      // 尚未啟動
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  return null
}

async function json(path, init) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...init,
  })
  const text = await response.text()
  return {
    status: response.status,
    body: text === '' ? null : JSON.parse(text),
  }
}

async function main() {
  const secrets = Object.entries(dotEnv()).filter(
    ([name, value]) =>
      ['MYSQL_ROOT_PASSWORD', 'DB_PASSWORD', 'ANTHROPIC_API_KEY'].includes(
        name,
      ) && value.length >= 6,
  )

  // 建置不算在 60 秒內（第一次啟動需要數分鐘建置）
  composeOk(['build'])
  const startedAt = Date.now()
  composeOk(['up', '-d'])
  const usableMs = await waitUntilUsable(START_LIMIT_MS)
  record(
    '啟動後 60 秒內網站與 API 可使用',
    usableMs !== null,
    usableMs === null
      ? `超過 ${START_LIMIT_MS / 1000} 秒`
      : `${usableMs} 毫秒（含等待 ${Date.now() - startedAt} 毫秒）`,
  )
  if (usableMs === null) {
    return
  }

  const lookup = await json(
    '/api/dictionary?text=apple&type=word&language=en&nativeLanguage=zh-Hant',
  )
  record(
    '啟動後辭典是空的',
    lookup.status === 200 && lookup.body?.result === 'no_dictionary',
    `result=${lookup.body?.result}`,
  )

  const published = ['backend 8080', 'mysql 3306'].map((entry) => {
    const [service, port] = entry.split(' ')
    return composeOk(['port', service, port]).trim()
  })
  record(
    '連接埠只發布在 127.0.0.1',
    published.every((line) => line.startsWith('127.0.0.1:')),
    published.join('、'),
  )

  const image = composeOk(['images', 'backend', '--format', 'json'])
  const imageId = JSON.parse(image.trim().split('\n')[0] ?? '[]')
  const imageRef = Array.isArray(imageId) ? imageId[0]?.ID : imageId?.ID
  const found = []
  const envFiles = execFileSync(
    'docker',
    [
      'run',
      '--rm',
      '--entrypoint',
      'sh',
      imageRef,
      '-c',
      "find / -xdev \\( -name '.env' -o -name '.env.*' \\) 2>/dev/null; true",
    ],
    { encoding: 'utf8' },
  ).trim()
  if (envFiles !== '') {
    found.push(`.env 檔：${envFiles}`)
  }
  for (const [name, value] of secrets) {
    const result = spawnSync(
      'docker',
      [
        'run',
        '--rm',
        '-e',
        'NEEDLE',
        '--entrypoint',
        'sh',
        imageRef,
        '-c',
        'grep -rIlF -- "$NEEDLE" /app /etc /opt /root /home 2>/dev/null | head -1',
      ],
      { encoding: 'utf8', env: { ...process.env, NEEDLE: value } },
    )
    if (result.stdout.trim() !== '') {
      found.push(`${name} 出現在 ${result.stdout.trim()}`)
    }
    const history = spawnSync('docker', ['history', '--no-trunc', imageRef], {
      encoding: 'utf8',
    }).stdout
    if (history.includes(value)) {
      found.push(`${name} 出現在 image 的建置紀錄`)
    }
  }
  record('image 中沒有 .env 與金鑰', found.length === 0, found.join('；'))

  // 加入單字並送出學習時間，停止再啟動後資料與設定都還在
  await json('/api/settings/native-language', {
    method: 'PUT',
    body: JSON.stringify({ nativeLanguage: 'zh-Hant' }),
  })
  await json('/api/settings/learning-language', {
    method: 'PUT',
    body: JSON.stringify({ learningLanguage: 'en' }),
  })
  const added = await json('/api/vocabulary', {
    method: 'POST',
    body: JSON.stringify({
      text: 'apple',
      type: 'word',
      language: 'en',
      status: 'memorizing',
      example: { original: 'I ate an apple this morning.' },
    }),
  })
  const today = new Date().toISOString().slice(0, 10)
  const submitted = await json('/api/study-time/records', {
    method: 'POST',
    body: JSON.stringify({
      records: [
        {
          id: randomUUID(),
          language: 'en',
          localDate: today,
          startedAt: new Date().toISOString(),
          durationMs: 120000,
        },
      ],
    }),
  })
  record(
    '加入單字與送出學習時間成功',
    added.status === 201 && submitted.status === 200,
    `加入 ${added.status}、學習時間 ${submitted.status}`,
  )

  composeOk(['stop'])
  let reachable = true
  try {
    await fetch(`${BASE}/api/settings`, { signal: AbortSignal.timeout(3000) })
  } catch {
    reachable = false
  }
  record('停止時連線失敗', !reachable)

  composeOk(['start'])
  const restartedMs = await waitUntilUsable(START_LIMIT_MS)
  record('再啟動後恢復連線', restartedMs !== null)
  if (restartedMs === null) {
    return
  }
  const settings = await json('/api/settings')
  const list = await json('/api/vocabulary?type=word')
  const time = await json(`/api/study-time?from=${today}&to=${today}`)
  const listText = JSON.stringify(list.body)
  record(
    '再啟動後資料與設定都還在',
    settings.body?.nativeLanguage === 'zh-Hant' &&
      settings.body?.learningLanguage === 'en' &&
      listText.includes('apple') &&
      JSON.stringify(time.body).includes('120000'),
    `設定=${JSON.stringify(settings.body)}、單字=${listText.slice(0, 120)}、時間=${JSON.stringify(time.body)}`,
  )
}

try {
  await main()
} catch (error) {
  record('檢查過程沒有發生錯誤', false, String(error.message ?? error))
} finally {
  const down = compose(['down', '-v'])
  record(
    '以 down -v 清除自己建立的容器與 volume',
    down.status === 0,
    down.stderr.slice(-200),
  )
}

const failed = results.filter((result) => !result.ok)
if (failed.length > 0) {
  console.error(
    `\n未通過的項目：\n${failed.map((r) => `- ${r.name}${r.detail ? `（${r.detail}）` : ''}`).join('\n')}`,
  )
  process.exit(1)
}
console.log('\n全部通過')
