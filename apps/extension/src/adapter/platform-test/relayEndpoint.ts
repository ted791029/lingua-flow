import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'
import { onTestCommand } from './testControl'

/** 測試控制的服務轉送器預設位址，與 wxt.config.ts 測試版的 host_permissions 一致。 */
export const RELAY_BASE_URL = 'http://127.0.0.1:18080'

/** 測試版的服務網址：指向測試控制的轉送器，測試可以 `endpoint.set` 改指其他位址（R-17）。 */
export class RelayEndpoint implements ServiceEndpoint {
  private url = RELAY_BASE_URL

  set(url: string): void {
    this.url = url
  }

  baseUrl(): string {
    return this.url
  }
}

export const relayEndpoint = new RelayEndpoint()

onTestCommand('endpoint', (command) => {
  if (command.action === 'set' && typeof command.url === 'string') {
    relayEndpoint.set(command.url)
  }
})
