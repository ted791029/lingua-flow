import { createServer, request as httpRequest, type Server } from 'node:http'
import type { Socket } from 'node:net'

/** 轉送器收到的一個請求；內容以 base64 保存，才看得出是不是二進位資料。 */
export interface RelayedRequest {
  readonly method: string
  readonly path: string
  readonly body: string
}

/** 只作用在 `GET /api/interface-texts` 的故障：回覆錯誤，或延遲後才轉送。 */
export type InterfaceTextsFault =
  | { readonly kind: 'none' }
  | { readonly kind: 'fail' }
  | { readonly kind: 'delay'; readonly ms: number }

/** 服務無法提供介面文字時的回應（specs/truth/contracts/paths/介面文字/api_interface-texts.yaml）。 */
export const INTERFACE_TEXTS_ERROR = {
  code: 'internal_error',
  message: '服務發生錯誤',
}

/** 服務發生錯誤時的回應（specs/truth/contracts/components/schemas/Error.yaml）。 */
const INTERNAL_ERROR = { code: 'internal_error', message: '服務發生錯誤' }

const INTERFACE_TEXTS_PATH = '/api/interface-texts'

/**
 * 插件測試版的服務轉送器（R-17）：把請求轉送到後端，`stop()` 後拒絕連線以模擬服務無法連線，`start()` 恢復。
 * 轉送時把 `Host` 改成後端的位址，其餘標頭（含 `Origin`）原樣轉送，讓後端的來源檢查照常運作。
 */
export class ServiceRelay {
  private server: Server | undefined
  private readonly sockets = new Set<Socket>()
  private handled = 0
  private inFlight = 0
  private delayMs = 0
  private received: RelayedRequest[] = []
  private interfaceTextsFault: InterfaceTextsFault = { kind: 'none' }
  private repliedAt: number[] = []
  private transcriptionFault = false
  private dictionaryFault = false
  private settingsHoldMs = 0

  /** 最近一次清除之後收到的請求。 */
  get requests(): readonly RelayedRequest[] {
    return this.received
  }

  clearRequests(): void {
    this.received = []
    this.repliedAt = []
  }

  /** 最近一次清除之後，回覆 `GET /api/interface-texts` 的真實時間（毫秒）。 */
  get interfaceTextsReplies(): readonly number[] {
    return this.repliedAt
  }

  /** 轉送過的請求數，測試用它判斷插件是否已經呼叫過服務。 */
  get requestCount(): number {
    return this.handled
  }

  /** 之後收到的每個請求先等這麼久（真實時間）才轉送；先等進行中的轉送都結束，避免延遲到前面步驟的請求。 */
  async setDelay(ms: number): Promise<void> {
    await this.settle()
    this.delayMs = ms
  }

  /** 之後的 `GET /api/interface-texts` 依 `fault` 失敗或延遲，其他路徑照常；先等進行中的轉送都結束。 */
  async setInterfaceTextsFault(fault: InterfaceTextsFault): Promise<void> {
    await this.settle()
    this.interfaceTextsFault = fault
  }

  /** 之後的 `GET /api/transcription` 回覆 500、不轉送，其他路徑照常。 */
  async setTranscriptionFault(fail: boolean): Promise<void> {
    await this.settle()
    this.transcriptionFault = fail
  }

  /** 之後的 `GET /api/dictionary` 回覆 500、不轉送，其他路徑照常。 */
  async setDictionaryFault(fail: boolean): Promise<void> {
    await this.settle()
    this.dictionaryFault = fail
  }

  /** 下一個 `GET /api/settings` 立即轉送，回覆扣住這麼久才送回：內容是收到當下的設定。 */
  async holdNextSettingsReply(ms: number): Promise<void> {
    await this.settle()
    this.settingsHoldMs = ms
  }

  /** 等進行中的轉送都回覆完。 */
  async settle(): Promise<void> {
    while (this.inFlight > 0) {
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
  }

  constructor(
    private readonly port: number,
    private readonly targetPort: number,
  ) {}

  get running(): boolean {
    return this.server !== undefined
  }

  async start(): Promise<void> {
    if (this.server !== undefined) {
      return
    }
    const server = createServer((incoming, outgoing) => {
      this.handled += 1
      this.inFlight += 1
      outgoing.on('close', () => {
        this.inFlight -= 1
      })
      const forward = (body: Buffer, holdReplyMs = 0) => {
        const upstream = httpRequest(
          {
            host: '127.0.0.1',
            port: this.targetPort,
            method: incoming.method,
            path: incoming.url,
            headers: {
              ...incoming.headers,
              host: `127.0.0.1:${this.targetPort}`,
            },
          },
          (reply) => {
            const send = () => {
              outgoing.writeHead(reply.statusCode ?? 502, reply.headers)
              reply.pipe(outgoing)
            }
            if (holdReplyMs > 0) {
              setTimeout(send, holdReplyMs)
            } else {
              send()
            }
          },
        )
        upstream.on('error', () => {
          // 回應已經開始（例如測試中途停止轉送器）時只能中斷連線
          if (outgoing.headersSent) {
            outgoing.destroy()
            return
          }
          outgoing.writeHead(502)
          outgoing.end()
        })
        outgoing.on('error', () => undefined)
        upstream.end(body)
      }
      const chunks: Buffer[] = []
      incoming.on('data', (chunk: Buffer) => chunks.push(chunk))
      incoming.on('end', () => {
        const body = Buffer.concat(chunks)
        this.received.push({
          method: incoming.method ?? '',
          path: incoming.url ?? '',
          body: body.toString('base64'),
        })
        const isInterfaceTexts =
          incoming.method === 'GET' && incoming.url === INTERFACE_TEXTS_PATH
        if (isInterfaceTexts) {
          outgoing.on('finish', () => this.repliedAt.push(Date.now()))
        }
        const fault: InterfaceTextsFault = isInterfaceTexts
          ? this.interfaceTextsFault
          : { kind: 'none' }
        if (fault.kind === 'fail') {
          outgoing.writeHead(500, { 'content-type': 'application/json' })
          outgoing.end(JSON.stringify(INTERFACE_TEXTS_ERROR))
          return
        }
        if (
          this.transcriptionFault &&
          incoming.method === 'GET' &&
          incoming.url?.startsWith('/api/transcription?') === true
        ) {
          outgoing.writeHead(500, { 'content-type': 'application/json' })
          outgoing.end(JSON.stringify(INTERNAL_ERROR))
          return
        }
        if (
          this.dictionaryFault &&
          incoming.method === 'GET' &&
          incoming.url?.startsWith('/api/dictionary?') === true
        ) {
          outgoing.writeHead(500, { 'content-type': 'application/json' })
          outgoing.end(JSON.stringify(INTERNAL_ERROR))
          return
        }
        let holdReplyMs = 0
        if (incoming.method === 'GET' && incoming.url === '/api/settings') {
          holdReplyMs = this.settingsHoldMs
          this.settingsHoldMs = 0
        }
        const delayMs = this.delayMs + (fault.kind === 'delay' ? fault.ms : 0)
        if (delayMs > 0) {
          setTimeout(() => forward(body, holdReplyMs), delayMs)
        } else {
          forward(body, holdReplyMs)
        }
      })
    })
    server.on('connection', (socket) => {
      this.sockets.add(socket)
      socket.on('close', () => this.sockets.delete(socket))
    })
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(this.port, '127.0.0.1', resolve)
    })
    this.server = server
  }

  async stop(): Promise<void> {
    const server = this.server
    this.server = undefined
    if (server === undefined) {
      return
    }
    for (const socket of this.sockets) {
      socket.destroy()
    }
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}
