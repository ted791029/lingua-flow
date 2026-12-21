import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from 'node:http'

export type ClaudeMode = 'success' | 'error' | 'timeout'

export interface ClaudeCall {
  readonly path: string
  readonly body: string
}

/**
 * 假 Claude API 對一次呼叫的固定回覆（擬定的回覆格式）：由收到的選取內容、原句與母語標籤組成，
 * 讓測試能由面板的選取內容與原句推得預期的解釋。
 */
export function fakeExplanation(
  text: string,
  sentence: string,
  nativeTag: string,
): string {
  return `AI 解釋（${nativeTag}）：「${text}」在「${sentence}」這一句中的意思。`
}

function collectStrings(value: unknown, into: string[]): void {
  if (typeof value === 'string') {
    into.push(value)
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, into))
  } else if (value !== null && typeof value === 'object') {
    Object.values(value).forEach((item) => collectStrings(item, into))
  }
}

/** 由收到的請求本文取出選取內容、原句與母語標籤（後端提示的格式：選取的內容、原句、語言標籤）。 */
function explanationFor(body: string): string {
  const strings: string[] = []
  try {
    collectStrings(JSON.parse(body), strings)
  } catch {
    return '這是假的 AI 解釋。'
  }
  const text = strings.join('\n')
  const selected = /選取的內容：(.*)/.exec(text)?.[1]
  const sentence = /原句：(.*)/.exec(text)?.[1]
  const nativeTag = /語言標籤 ([A-Za-z-]+)/.exec(text)?.[1]
  if (
    selected === undefined ||
    sentence === undefined ||
    nativeTag === undefined
  ) {
    return '這是假的 AI 解釋。'
  }
  return fakeExplanation(selected.trim(), sentence.trim(), nativeTag)
}

/** 假的 Claude API（R-17）：可切換正常、錯誤與逾時，並保留收到的呼叫。 */
export class FakeClaudeApi {
  private server: Server | undefined
  private mode: ClaudeMode = 'success'
  private delayMs = 0
  private received: ClaudeCall[] = []
  private readonly pending = new Set<ServerResponse>()

  async start(port: number): Promise<void> {
    this.server = createServer((request, response) => {
      void this.handle(request, response)
    })
    await new Promise<void>((resolve, reject) => {
      this.server?.once('error', reject)
      this.server?.listen(port, '127.0.0.1', resolve)
    })
  }

  async stop(): Promise<void> {
    this.releasePending()
    const server = this.server
    this.server = undefined
    if (server !== undefined) {
      server.closeAllConnections()
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  }

  setMode(mode: ClaudeMode): void {
    this.mode = mode
  }

  /** 之後每次正常回覆前先等這麼久（毫秒）。 */
  setDelay(ms: number): void {
    this.delayMs = ms
  }

  calls(): readonly ClaudeCall[] {
    return this.received
  }

  reset(): void {
    this.releasePending()
    this.mode = 'success'
    this.delayMs = 0
    this.received = []
  }

  private releasePending(): void {
    for (const response of this.pending) {
      response.destroy()
    }
    this.pending.clear()
  }

  private async handle(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    const chunks: Buffer[] = []
    for await (const chunk of request) {
      chunks.push(chunk as Buffer)
    }
    const body = Buffer.concat(chunks).toString('utf8')
    this.received.push({ path: request.url ?? '', body })
    if (this.mode === 'timeout') {
      this.pending.add(response)
      return
    }
    if (this.mode === 'error') {
      response.writeHead(500, {
        'content-type': 'application/json',
        connection: 'close',
      })
      response.end(
        JSON.stringify({
          type: 'error',
          error: { type: 'api_error', message: 'fake error' },
        }),
      )
      return
    }
    if (this.delayMs > 0) {
      // 延遲的回覆照常送出：重置時砍掉連線，後端連線池下一次重用到壞連線，下一個測試的第一次呼叫就會失敗
      await new Promise((resolve) => setTimeout(resolve, this.delayMs))
      if (response.destroyed) {
        return
      }
    }
    response.writeHead(200, {
      'content-type': 'application/json',
      connection: 'close',
    })
    response.end(
      JSON.stringify({
        id: 'msg_fake',
        type: 'message',
        role: 'assistant',
        model: 'fake',
        content: [{ type: 'text', text: explanationFor(body) }],
        stop_reason: 'end_turn',
        stop_sequence: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      }),
    )
  }
}
