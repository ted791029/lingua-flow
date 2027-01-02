import {
  localDateTime,
  InterfaceTexts,
  isInterfaceTextsContent,
  type InterfaceTextSource,
} from 'core'
import type {
  VocabularyItem,
  VocabularyStatus,
  AiExplanationRequest,
  DictionaryLookupRequest,
  TranscriptionData,
  DictionaryResult,
  ServiceOutcome,
} from 'core'
import type { ServiceReply, SettingsApi } from '../../application/syncSettings'
import type { Clock } from '../../application/port/Clock'
import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'
import type {
  AddVocabularyRequest,
  StatusExample,
} from '../../application/port/VocabularyService'
import type { SettingsData } from '../../application/port/SettingsStore'
import type { ServiceStatus } from '../../application/port/ServiceStatus'
import type {
  StudyTimeStore,
  SubmitResult,
} from '../../application/port/StudyTimeStore'
import type {
  ShadowingStore,
  ShadowingSubmitResult,
} from '../../application/port/ShadowingStore'
import type { ShadowingRecord } from '../../domain/ShadowingRecord'
import type { StudyRecord } from '../../domain/studyRecord'

/** 插件呼叫服務的等待上限：3 秒沒有結果視為無法連線（UI 共用約定）。 */
const REQUEST_TIMEOUT_MS = 3000
/** 請 AI 解釋的等待上限：比 20261125-220826/FR-023 的 15 秒短一點，逾時視為 AI 解釋失敗。 */
const AI_TIMEOUT_MS = 15_000
/** 加入單字庫時，201 為新加入；已在單字庫而沒有更改時為 200。 */
const HTTP_CREATED = 201

/** 背景服務呼叫 LinguaFlow 後端的 API 用戶端：存學習時間紀錄（save）與確認服務連不連得上（isReachable）。 */
export class LinguaFlowService
  implements
    SettingsApi,
    StudyTimeStore,
    ShadowingStore,
    ServiceStatus,
    InterfaceTextSource
{
  constructor(
    private readonly endpoint: ServiceEndpoint,
    private readonly clock: Clock,
  ) {}

  getSettings(): Promise<ServiceReply<SettingsData>> {
    return this.request<SettingsData>(
      'GET',
      '/api/settings',
      undefined,
      REQUEST_TIMEOUT_MS,
    )
  }

  /** 依目前的母語決定的介面文字；取不到或內容不完整時失敗。 */
  async fetchTexts(): Promise<InterfaceTexts> {
    const reply = await this.request<unknown>(
      'GET',
      '/api/interface-texts',
      undefined,
      REQUEST_TIMEOUT_MS,
    )
    if (reply.status !== 'ok' || !isInterfaceTextsContent(reply.value)) {
      throw new Error('無法取得介面文字')
    }
    return new InterfaceTexts(reply.value)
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

  findTranscription(request: {
    readonly text: string
    readonly language: string
  }): Promise<
    ServiceOutcome<{ readonly transcription: TranscriptionData | null }>
  > {
    const query = new URLSearchParams({
      text: request.text,
      language: request.language,
    })
    return this.request<{ readonly transcription: TranscriptionData | null }>(
      'GET',
      `/api/transcription?${query.toString()}`,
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
      // 每次送出都重新取得，加入的日期以它的當地日期為準（20261225-153844/R-01、R-04）
      now: localDateTime(this.clock.now()),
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
    example: StatusExample,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    return this.request<VocabularyItem>(
      'PUT',
      `/api/vocabulary/${id}/status`,
      {
        status,
        example: { original: example.original },
        autoTranslated: example.autoTranslated,
      },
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
  async submit(records: readonly StudyRecord[]): Promise<SubmitResult> {
    const reply = await this.request<{
      readonly receipts: ReadonlyArray<{ readonly id: string }>
    }>('POST', '/api/study-time/records', { records }, REQUEST_TIMEOUT_MS)
    return reply.status === 'ok'
      ? { status: 'ok', ids: reply.value.receipts.map((receipt) => receipt.id) }
      : { status: 'failed' }
  }

  /** 送出一批跟讀紀錄；回覆中的每一筆（已收下或內容不合格）都不必再送。 */
  async saveShadowing(
    records: readonly ShadowingRecord[],
  ): Promise<ShadowingSubmitResult> {
    const body = {
      records: records.map(({ id, language, date }) => ({
        id,
        language,
        localDate: date,
      })),
    }
    const reply = await this.request<{
      readonly receipts: ReadonlyArray<{ readonly id: string }>
    }>('POST', '/api/shadowing/records', body, REQUEST_TIMEOUT_MS)
    return reply.status === 'ok'
      ? { status: 'ok', ids: reply.value.receipts.map((receipt) => receipt.id) }
      : { status: 'failed' }
  }

  /** 把一筆學習時間紀錄交給服務存下；後端回覆（已收下或內容不合格）就是成功。 */
  async save(record: StudyRecord): Promise<boolean> {
    return (await this.submit([record])).status === 'ok'
  }

  /** 服務連得上（不論回覆內容）。 */
  async isReachable(): Promise<boolean> {
    const reply = await this.getSettings()
    return reply.status !== 'unreachable'
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT',
    path: string,
    body: unknown,
    timeoutMs: number,
  ): Promise<ServiceOutcome<T>> {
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
        // 服務回覆的錯誤代碼（entry_not_found、not_learning_language…）讓畫面說明原因
        const error = (await response.json().catch(() => null)) as {
          code?: string
        } | null
        return typeof error?.code === 'string'
          ? { status: 'error', code: error.code }
          : { status: 'error' }
      }
      return {
        status: 'ok',
        value: (await response.json()) as T,
        created: response.status === HTTP_CREATED,
      }
    } catch {
      // 連不上或逾時
      return { status: 'unreachable' }
    }
  }
}
