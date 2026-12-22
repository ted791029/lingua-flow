import type { ApiReply } from './vocabularyApi'
import {
  failureReason,
  serviceMessages,
  type ServiceError,
} from './serviceMessages'

/** 當前學習語言在一段期間的跟讀句數（契約的 ShadowingSummary）。 */
export interface ShadowingSummary {
  readonly from: string
  readonly to: string
  readonly language: string | null
  readonly count: number
  /** 當前學習語言全部紀錄的句數，不受期間影響。 */
  readonly totalCount: number
}

const REQUEST_TIMEOUT_MS = 10_000

export const shadowingApi = {
  /** 取得起訖當地日期（含首尾，YYYY-MM-DD）的跟讀句數。 */
  summary: async (
    from: string,
    to: string,
  ): Promise<ApiReply<ShadowingSummary>> => {
    try {
      const response = await fetch(`/api/shadowing?from=${from}&to=${to}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
      if (response.ok) {
        return {
          status: 'ok',
          value: (await response.json()) as ShadowingSummary,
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
