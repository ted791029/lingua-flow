import type { ApiReply } from './vocabularyApi'
import {
  failureReason,
  serviceMessages,
  type ServiceError,
} from './serviceMessages'

/** 當前學習語言在一段期間的學習時間（契約的 StudyTimeSummary）。 */
export interface StudyTimeSummary {
  readonly from: string
  readonly to: string
  readonly language: string | null
  readonly hasRecords: boolean
  readonly durationMs: number
  /** 當前學習語言全部紀錄的加總（毫秒，未四捨五入，不受期間影響）。 */
  readonly totalDurationMs: number
}

const REQUEST_TIMEOUT_MS = 10_000

export const studyTimeApi = {
  /** 取得起訖當地日期（含首尾，YYYY-MM-DD）的學習時間。 */
  summary: async (
    from: string,
    to: string,
  ): Promise<ApiReply<StudyTimeSummary>> => {
    try {
      const response = await fetch(`/api/study-time?from=${from}&to=${to}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
      if (response.ok) {
        return {
          status: 'ok',
          value: (await response.json()) as StudyTimeSummary,
        }
      }
      return {
        status: 'failed',
        reason: failureReason(
          (await response.json().catch(() => null)) as ServiceError | null,
        ),
      }
    } catch {
      return {
        status: 'failed',
        reason: serviceMessages.unreachable,
      }
    }
  },
}
