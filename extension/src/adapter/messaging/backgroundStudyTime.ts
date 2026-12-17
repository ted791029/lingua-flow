import type {
  StudyTimeService,
  SubmitResult,
} from '../../application/port/StudyTimeOutbox'
import type { StudyRecord } from '../../domain/studyRecord'

/** 內容腳本請背景服務代為補送學習時間紀錄的訊息類型（R-13、R-14）。 */
export const SUBMIT_STUDY_MESSAGE = 'linguaflow:submit-study-time'

/** 內容腳本端：經背景服務補送學習時間紀錄；背景服務沒有回應時視為送出失敗。 */
export class BackgroundStudyTimeService implements StudyTimeService {
  async submit(records: readonly StudyRecord[]): Promise<SubmitResult> {
    try {
      const result = (await chrome.runtime.sendMessage({
        type: SUBMIT_STUDY_MESSAGE,
        records,
      })) as SubmitResult | undefined
      return result ?? { status: 'failed' }
    } catch {
      return { status: 'failed' }
    }
  }
}
