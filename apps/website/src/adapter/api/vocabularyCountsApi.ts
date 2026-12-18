import type { ApiReply } from './vocabularyApi'
import { serviceMessages } from './serviceMessages'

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
      const error = (await response.json().catch(() => null)) as {
        message?: string
      } | null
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
  },
}
