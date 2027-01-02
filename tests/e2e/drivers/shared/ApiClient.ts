import { BACKEND_URL } from '../../support/env'
import { HTTP_TIMEOUT_MS } from '../../support/timeouts'

export interface ApiResult {
  readonly status: number
  readonly body: unknown
}

export interface Settings {
  readonly nativeLanguage: string | null
  readonly learningLanguage: string | null
  readonly voiceChoices?: readonly {
    readonly language: string
    readonly voice: { readonly id: string; readonly name: string }
  }[]
}

async function call(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResult> {
  const headers: Record<string, string> = { origin: BACKEND_URL }
  if (body !== undefined) {
    headers['content-type'] = 'application/json'
  }
  // 以契約允許的主機與來源送出（openapi.yaml）：主機是 127.0.0.1 與測試埠，來源是同一個位址
  const response = await fetch(`${BACKEND_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
  })
  const text = await response.text()
  return {
    status: response.status,
    body: text === '' ? null : (JSON.parse(text) as unknown),
  }
}

export const api = {
  get: (path: string) => call('GET', path),
  put: (path: string, body: unknown) => call('PUT', path, body),
  post: (path: string, body: unknown) => call('POST', path, body),
  delete: (path: string) => call('DELETE', path),
  async settings(): Promise<Settings> {
    const result = await call('GET', '/api/settings')
    if (result.status !== 200) {
      throw new Error(`GET /api/settings 回應 ${result.status}`)
    }
    return result.body as Settings
  },
}
