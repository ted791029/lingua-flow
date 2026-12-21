import { connect } from 'node:net'

function isListening(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port })
    const finish = (listening: boolean) => {
      socket.destroy()
      resolve(listening)
    }
    socket.setTimeout(2_000, () => finish(false))
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
  })
}

/**
 * 後端的連接埠已被使用時停止測試。否則測試會連到平常使用的後端，
 * 呼叫真的 Claude API，並把測試資料寫進平常使用的資料庫。
 */
export async function assertBackendPortFree(backendUrl: string): Promise<void> {
  const { hostname, port } = new URL(backendUrl)
  if (await isListening(hostname, Number(port))) {
    throw new Error(
      [
        `${hostname}:${port} 已被使用，沒有開始測試。`,
        '平常使用的後端還開著時，先在根目錄執行：docker compose stop backend',
        '測試完再執行：docker compose up -d backend',
        '容器已停止仍出現這個訊息時，可能是上次測試留下的 java 程序，請先結束它。',
      ].join('\n'),
    )
  }
}
