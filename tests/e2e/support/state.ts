import type { ChildProcess } from 'node:child_process'
import type { Server } from 'node:http'
import type { WorkerEnvironment } from './env'
import { FakeClaudeApi } from './fakeClaudeApi'
import { ServiceRelay } from './serviceRelay'

/** globalSetup 為一個 worker 啟動的服務。 */
export class WorkerServices {
  readonly fakeClaude = new FakeClaudeApi()
  readonly relay: ServiceRelay
  backend: ChildProcess | undefined
  control: Server | undefined

  constructor(readonly environment: WorkerEnvironment) {
    this.relay = new ServiceRelay(
      environment.relayPort,
      environment.backendPort,
    )
  }
}

/** globalSetup 與 globalTeardown 在同一個程序執行，以這個模組共用啟動的服務；每個 worker 一套。 */
export const running: WorkerServices[] = []
