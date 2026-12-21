import type { ApiReply } from './vocabularyApi'
import {
  failureReason,
  serviceMessages,
  type ServiceError,
} from './serviceMessages'

/** 當前學習語言的詞彙量（契約的 VocabularyCounts）。 */
export interface VocabularyCounts {
  readonly language: string | null
  readonly total: number
  readonly mastered: number
  readonly memorizing: number
}

const REQUEST_TIMEOUT_MS = 10_000

export const vocabularyCountsApi = {
  get: async (): Promise<ApiReply<VocabularyCounts>> => {
    try {
      const response = await fetch('/api/vocabulary-counts', {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
      if (response.ok) {
        return {
          status: 'ok',
          value: (await response.json()) as VocabularyCounts,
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
