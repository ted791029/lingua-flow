import { failureReason, UNREACHABLE, type ServiceError } from './failureReason'

/** 一個語音的識別與名稱（契約的 Voice）。 */
export interface VoiceSetting {
  readonly id: string
  readonly name: string
}

/** 設定（契約的 Settings）：母語與當前學習語言，尚未設定或選擇時為 null。 */
export interface Settings {
  readonly nativeLanguage: string | null
  readonly learningLanguage: string | null
  /** 各學習語言選的語音；沒有該語言的項目就是「自動」。 */
  readonly voiceChoices?: ReadonlyArray<{
    readonly language: string
    readonly voice: VoiceSetting
  }>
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
    const error = (await response
      .json()
      .catch(() => null)) as ServiceError | null
    if (response.status === 409 && error?.code === 'language_conflict') {
      return { status: 'conflict' }
    }
    return {
      status: 'failed',
      reason: failureReason(error),
    }
  } catch {
    return {
      status: 'failed',
      reason: UNREACHABLE,
    }
  }
}

export const settingsApi = {
  get: () => call('GET', '/api/settings'),
  setNativeLanguage: (nativeLanguage: string) =>
    call('PUT', '/api/settings/native-language', { nativeLanguage }),
  setLearningLanguage: (learningLanguage: string) =>
    call('PUT', '/api/settings/learning-language', { learningLanguage }),
  /** `voice` 為 null 表示改回「自動」。 */
  setVoice: (language: string, voice: VoiceSetting | null) =>
    call('PUT', '/api/settings/voice', { language, voice }),
}
