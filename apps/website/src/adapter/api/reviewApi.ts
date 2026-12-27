import {
  localDateTime,
  type ReviewNext,
  type ReviewOutcome,
  type ReviewStatus,
} from 'core'
import { call } from './vocabularyApi'

/** 一次「忘記」或「記得」：除了送出當下的時刻，其餘在重試時沿用（20261225-153844/R-02）。 */
export interface ReviewChoice {
  readonly id: string
  readonly entryId: number
  readonly remembered: boolean
  readonly answerCount: number
  readonly answeredAt: string
}

/** 送出當下使用者電腦的時刻；每次送出都重新取得（20261225-153844/R-01）。 */
const now = () => localDateTime(Date.now())
const query = () => `?now=${encodeURIComponent(now())}`

export const reviewApi = {
  next: () => call<ReviewNext>('GET', `/api/review${query()}`),
  status: () => call<ReviewStatus>('GET', `/api/review/status${query()}`),
  answer: (choice: ReviewChoice) =>
    call<ReviewOutcome>('POST', '/api/review/answers', {
      ...choice,
      now: now(),
    }),
}
