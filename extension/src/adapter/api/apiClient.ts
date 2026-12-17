import type {
  VocabularyItem,
  VocabularyStatus,
  AiExplanationRequest,
  DictionaryLookupRequest,
  DictionaryResult,
  ServiceOutcome,
} from 'core'
import type { ServiceReply, SettingsApi } from '../../application/syncSettings'
import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'
import type { AddVocabularyRequest } from '../../application/port/VocabularyService'
import type { Settings } from '../../application/port/SettingsStore'
import type { SubmitResult } from '../../application/port/StudyTimeOutbox'
import type { StudyRecord } from '../../domain/studyRecord'

/** 插件呼叫服務的等待上限：3 秒沒有結果視為無法連線（UI 共用約定）。 */
const REQUEST_TIMEOUT_MS = 3000
/** 請 AI 解釋的等待上限：比 001/FR-023 的 15 秒短一點，逾時視為 AI 解釋失敗。 */
const AI_TIMEOUT_MS = 15_000

/** 背景服務呼叫 LinguaFlow 後端的 API 用戶端。 */
export class ApiClient implements SettingsApi {
  constructor(private readonly endpoint: ServiceEndpoint) {}

  getSettings(): Promise<ServiceReply<Settings>> {
    return this.request<Settings>(
      'GET',
      '/api/settings',
      undefined,
      REQUEST_TIMEOUT_MS,
    )
  }

  getAllVocabulary(): Promise<
    ServiceReply<{ readonly items: readonly VocabularyItem[] }>
  > {
    return this.request<{ readonly items: readonly VocabularyItem[] }>(
      'GET',
      '/api/vocabulary/all',
      undefined,
      REQUEST_TIMEOUT_MS,
    )
  }

  lookUpDictionary(
    request: DictionaryLookupRequest,
  ): Promise<ServiceOutcome<DictionaryResult>> {
    const query = new URLSearchParams({
      text: request.text,
      type: request.type,
      language: request.language,
      nativeLanguage: request.nativeLanguage,
    })
    return this.request<DictionaryResult>(
      'GET',
      `/api/dictionary?${query.toString()}`,
      undefined,
      REQUEST_TIMEOUT_MS,
    )
  }

  addVocabulary(
    request: AddVocabularyRequest,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    const body = {
      text: request.text,
      type: request.type,
      language: request.language,
      status: request.status,
      example: { original: request.example },
    }
    return this.request<VocabularyItem>(
      'POST',
      '/api/vocabulary',
      body,
      REQUEST_TIMEOUT_MS,
    )
  }

  setVocabularyStatus(
    id: number,
    status: VocabularyStatus,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    return this.request<VocabularyItem>(
      'PUT',
      `/api/vocabulary/${id}/status`,
      { status },
      REQUEST_TIMEOUT_MS,
    )
  }

  explain(
    request: AiExplanationRequest,
  ): Promise<ServiceOutcome<{ readonly explanation: string }>> {
    return this.request<{ readonly explanation: string }>(
      'POST',
      '/api/explanations',
      request,
      AI_TIMEOUT_MS,
    )
  }

  /** 補送一批學習時間紀錄；後端回覆的每一筆（已收下或內容不合格）都不必再送。 */
  async submitStudyTime(
    records: readonly StudyRecord[],
  ): Promise<SubmitResult> {
    const reply = await this.request<{
      readonly receipts: ReadonlyArray<{ readonly id: string }>
    }>('POST', '/api/study-time/records', { records }, REQUEST_TIMEOUT_MS)
    return reply.status === 'ok'
      ? { status: 'ok', ids: reply.value.receipts.map((receipt) => receipt.id) }
      : { status: 'failed' }
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    body: unknown,
    timeoutMs: number,
  ): Promise<ServiceReply<T>> {
    try {
      const response = await fetch(`${this.endpoint.baseUrl()}${path}`, {
        method,
        headers:
          body === undefined
            ? undefined
            : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (!response.ok) {
        return { status: 'error' }
      }
      return { status: 'ok', value: (await response.json()) as T }
    } catch {
      // 連不上或逾時
      return { status: 'unreachable' }
    }
  }
}
