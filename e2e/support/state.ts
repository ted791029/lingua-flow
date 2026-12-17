import type { ChildProcess } from 'node:child_process'
import type { Server } from 'node:http'
import { FakeClaudeApi } from './fakeClaudeApi'
import { FAKE_CLAUDE_PORT, RELAY_PORT } from './env'
import { ServiceRelay } from './serviceRelay'

/** globalSetup 與 globalTeardown 在同一個程序執行，以這個模組共用啟動的服務。 */
export const fakeClaude = new FakeClaudeApi()
export const relay = new ServiceRelay(RELAY_PORT, 8080)

export const running: { backend?: ChildProcess; control?: Server } = {}

export { FAKE_CLAUDE_PORT }
