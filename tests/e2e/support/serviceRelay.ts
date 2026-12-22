import { createServer, request as httpRequest, type Server } from 'node:http'
import type { Socket } from 'node:net'

/** 轉送器收到的一個請求；內容以 base64 保存，才看得出是不是二進位資料。 */
export interface RelayedRequest {
  readonly method: string
  readonly path: string
  readonly body: string
}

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

  /** 最近一次清除之後收到的請求。 */
  get requests(): readonly RelayedRequest[] {
    return this.received
  }

  clearRequests(): void {
    this.received = []
  }

  /** 轉送過的請求數，測試用它判斷插件是否已經呼叫過服務。 */
  get requestCount(): number {
    return this.handled
  }

  /** 之後收到的每個請求先等這麼久（真實時間）才轉送；先等進行中的轉送都結束，避免延遲到前面步驟的請求。 */
  async setDelay(ms: number): Promise<void> {
    while (this.inFlight > 0) {
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    this.delayMs = ms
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
      const forward = (body: Buffer) => {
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
            outgoing.writeHead(reply.statusCode ?? 502, reply.headers)
            reply.pipe(outgoing)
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
        if (this.delayMs > 0) {
          setTimeout(() => forward(body), this.delayMs)
        } else {
          forward(body)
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
