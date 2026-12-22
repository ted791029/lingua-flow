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

/** 測試要用的連接埠已被使用時停止測試，否則測試會連到不是這次啟動的服務。平常使用的後端（8080）不受影響，不必停止。 */
export async function assertPortsFree(ports: readonly number[]): Promise<void> {
  const used = await Promise.all(
    ports.map((port) => isListening('127.0.0.1', port)),
  )
  const busy = ports.filter((_, index) => used[index])
  if (busy.length > 0) {
    throw new Error(
      [
        `127.0.0.1 的連接埠 ${busy.join('、')} 已被使用，沒有開始測試。`,
        '可能是上次測試留下的 java 或 node 程序，或另一次測試正在執行；請先結束它。',
      ].join('\n'),
    )
  }
}
