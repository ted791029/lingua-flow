import { serviceMessages } from './serviceMessages'

/** 設定（契約的 Settings）：母語與當前學習語言，尚未設定或選擇時為 null。 */
export interface Settings {
  readonly nativeLanguage: string | null
  readonly learningLanguage: string | null
}

/** 網站呼叫服務的等待上限：10 秒沒有結果視為無法連線（UI 共用約定）。 */
const REQUEST_TIMEOUT_MS = 10_000

export type SettingsReply =
  | { readonly status: 'ok'; readonly settings: Settings }
  /** 母語或學習語言與另一個是同一種語言，設定未更改。 */
  | { readonly status: 'conflict' }
  | { readonly status: 'failed'; readonly reason: string }

async function call(
  method: 'GET' | 'PUT',
  path: string,
  body?: unknown,
): Promise<SettingsReply> {
  try {
    const response = await fetch(path, {
      method,
      headers:
        body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (response.ok) {
      return { status: 'ok', settings: (await response.json()) as Settings }
    }
    const error = (await response.json().catch(() => null)) as {
      code?: string
      message?: string
    } | null
    if (response.status === 409 && error?.code === 'language_conflict') {
      return { status: 'conflict' }
    }
    return {
      status: 'failed',
      reason: error?.message ?? serviceMessages.serviceError,
    }
  } catch {
    return {
      status: 'failed',
      reason: serviceMessages.unreachable,
    }
  }
}

export const settingsApi = {
  get: () => call('GET', '/api/settings'),
  setNativeLanguage: (nativeLanguage: string) =>
    call('PUT', '/api/settings/native-language', { nativeLanguage }),
  setLearningLanguage: (learningLanguage: string) =>
    call('PUT', '/api/settings/learning-language', { learningLanguage }),
}
