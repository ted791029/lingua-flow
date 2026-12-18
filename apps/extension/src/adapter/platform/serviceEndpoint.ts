import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'

/** LinguaFlow 服務只監聽本機（R-16）。 */
export const SERVICE_BASE_URL = 'http://127.0.0.1:8080'

/** 正式版的服務網址。 */
export class FixedServiceEndpoint implements ServiceEndpoint {
  baseUrl(): string {
    return SERVICE_BASE_URL
  }
}
