import { execFileSync } from 'node:child_process'
import { running, type WorkerServices } from './state'

function stopBackend({ backend }: WorkerServices): void {
  if (backend?.pid === undefined || backend.exitCode !== null) {
    return
  }
  if (process.platform === 'win32') {
    try {
      execFileSync('taskkill', ['/PID', String(backend.pid), '/T', '/F'], {
        stdio: 'ignore',
      })
    } catch {
      // 剛好自行結束時找不到這個程序
    }
  } else {
    backend.kill('SIGTERM')
  }
}

async function stop(services: WorkerServices): Promise<void> {
  stopBackend(services)
  await services.relay.stop()
  await services.fakeClaude.stop()
  const { control } = services
  if (control !== undefined) {
    control.closeAllConnections()
    await new Promise<void>((resolve) => control.close(() => resolve()))
  }
}

export default async function globalTeardown(): Promise<void> {
  await Promise.all(running.splice(0).map(stop))
}
