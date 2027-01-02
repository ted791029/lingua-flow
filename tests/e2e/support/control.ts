import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import type { ClaudeCall, ClaudeMode, FakeClaudeApi } from './fakeClaudeApi'
import { CONTROL_URL } from './env'
import type {
  InterfaceTextsFault,
  RelayedRequest,
  ServiceRelay,
} from './serviceRelay'
import { HTTP_TIMEOUT_MS } from './timeouts'

async function readJson(
  request: IncomingMessage,
): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of request) {
    chunks.push(chunk as Buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  return text === '' ? {} : (JSON.parse(text) as Record<string, unknown>)
}

function reply(response: ServerResponse, body: unknown): void {
  response.writeHead(200, { 'content-type': 'application/json' })
  response.end(JSON.stringify(body))
}

/** 在 globalSetup 的程序啟動，讓 worker 中的測試操作假 Claude API 與服務轉送器。 */
export async function startControlServer(
  port: number,
  fakeClaude: FakeClaudeApi,
  relay: ServiceRelay,
) {
  const server = createServer((request, response) => {
    void (async () => {
      const body = await readJson(request)
      switch (request.url) {
        case '/claude/mode':
          fakeClaude.setMode(body.mode as ClaudeMode)
          return reply(response, {})
        case '/claude/delay':
          fakeClaude.setDelay(body.ms as number)
          return reply(response, {})
        case '/claude/calls':
          return reply(response, fakeClaude.calls())
        case '/claude/reset':
          fakeClaude.reset()
          return reply(response, {})
        case '/relay/count':
          return reply(response, { count: relay.requestCount })
        case '/relay/requests':
          return reply(response, relay.requests)
        case '/relay/requests/clear':
          relay.clearRequests()
          return reply(response, {})
        case '/relay/stop':
          await relay.stop()
          return reply(response, {})
        case '/relay/settle':
          await relay.settle()
          return reply(response, {})
        case '/relay/delay':
          await relay.setDelay(body.ms as number)
          return reply(response, {})
        case '/relay/interface-texts/fault':
          await relay.setInterfaceTextsFault(
            body as unknown as InterfaceTextsFault,
          )
          return reply(response, {})
        case '/relay/transcription/fault':
          await relay.setTranscriptionFault(body.fail as boolean)
          return reply(response, {})
        case '/relay/dictionary/fault':
          await relay.setDictionaryFault(body.fail as boolean)
          return reply(response, {})
        case '/relay/settings/hold':
          await relay.holdNextSettingsReply(body.ms as number)
          return reply(response, {})
        case '/relay/interface-texts/replies':
          return reply(response, relay.interfaceTextsReplies)
        case '/relay/start':
          await relay.start()
          return reply(response, {})
        default:
          response.writeHead(404)
          response.end()
      }
    })().catch(() => {
      response.writeHead(500)
      response.end()
    })
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  return server
}

async function post(path: string, body: unknown = {}): Promise<unknown> {
  const response = await fetch(`${CONTROL_URL}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
  })
  return response.json()
}

/** 測試（worker）使用的控制用戶端。 */
export const control = {
  setClaudeMode: (mode: ClaudeMode) => post('/claude/mode', { mode }),
  setClaudeDelay: (ms: number) => post('/claude/delay', { ms }),
  setDictionaryFault: (fail: boolean) =>
    post('/relay/dictionary/fault', { fail }),
  holdNextSettingsReply: (ms: number) => post('/relay/settings/hold', { ms }),
  claudeCalls: async (): Promise<ClaudeCall[]> =>
    (await post('/claude/calls')) as ClaudeCall[],
  resetClaude: () => post('/claude/reset'),
  /** 服務轉送器轉送過的請求數。 */
  relayRequestCount: async (): Promise<number> =>
    ((await post('/relay/count')) as { count: number }).count,
  /** 服務轉送器最近一次清除之後收到的請求。 */
  relayRequests: async (): Promise<RelayedRequest[]> =>
    (await post('/relay/requests')) as RelayedRequest[],
  clearRelayRequests: () => post('/relay/requests/clear'),
  /** 模擬 LinguaFlow 服務無法連線。 */
  stopService: () => post('/relay/stop'),
  /** 服務收到插件的每個請求後延遲這麼久（毫秒，真實時間）才轉送；0 為不延遲。 */
  setServiceDelay: (ms: number) => post('/relay/delay', { ms }),
  /** 只讓插件的 `GET /api/interface-texts` 失敗或延遲，其他路徑照常。 */
  setInterfaceTextsFault: (fault: InterfaceTextsFault) =>
    post('/relay/interface-texts/fault', fault),
  /** 只讓插件的 `GET /api/transcription` 失敗。 */
  setTranscriptionFault: (fail: boolean) =>
    post('/relay/transcription/fault', { fail }),
  /** 服務轉送器最近一次清除之後回覆 `GET /api/interface-texts` 的真實時間（毫秒）。 */
  interfaceTextsReplies: async (): Promise<number[]> =>
    (await post('/relay/interface-texts/replies')) as number[],
  /** 等服務轉送器進行中的轉送都回覆完。 */
  settleService: () => post('/relay/settle'),
  /** 恢復服務連線。 */
  startService: () => post('/relay/start'),
}
