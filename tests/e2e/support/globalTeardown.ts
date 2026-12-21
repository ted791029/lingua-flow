import { execFileSync } from 'node:child_process'
import { closeDb } from './db'
import { fakeClaude, relay, running } from './state'

export default async function globalTeardown(): Promise<void> {
  const backend = running.backend
  if (backend?.pid !== undefined && backend.exitCode === null) {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(backend.pid), '/T', '/F'], {
        stdio: 'ignore',
      })
    } else {
      backend.kill('SIGTERM')
    }
  }
  await relay.stop()
  await fakeClaude.stop()
  if (running.control !== undefined) {
    const control = running.control
    control.closeAllConnections()
    await new Promise<void>((resolve) => control.close(() => resolve()))
  }
  await closeDb()
}
