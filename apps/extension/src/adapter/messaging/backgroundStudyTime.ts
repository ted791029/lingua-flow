import type {
  TabCoordinator,
  TabTimingReport,
} from '../../application/port/TabCoordinator'
import type { StudyTimeSink } from '../../application/port/StudyTimeSink'
import type { TimingMode } from '../../domain/TabArbiter'
import type { StudyRecord } from '../../domain/studyRecord'
import type { FlushTracker } from './flushTracker'

/** 內容腳本把學習時間紀錄交給背景服務暫存的訊息類型（R-13、R-14）。 */
export const ADD_STUDY_MESSAGE = 'linguaflow:add-study-time'
/** 分頁回報計時狀況、暫記判定的結果，與背景服務通知角色、暫記結果的訊息類型（跨分頁只計一次）。 */
export const STUDY_REPORT_MESSAGE = 'linguaflow:study-report'
export const STUDY_RESOLVED_MESSAGE = 'linguaflow:study-resolved'
export const STUDY_MODE_MESSAGE = 'linguaflow:study-mode'
export const STUDY_SHADOW_RESULT_MESSAGE = 'linguaflow:study-shadow-result'

/** 內容腳本端：紀錄交給背景服務暫存；暫存只由背景服務讀寫與補送。 */
export class BackgroundStudyTimeSink implements StudyTimeSink {
  constructor(private readonly tracker: FlushTracker) {}

  async add(record: StudyRecord): Promise<void> {
    await this.tracker.send({ type: ADD_STUDY_MESSAGE, record })
  }
}

/** 內容腳本端：向背景服務回報計時狀況，接收這個分頁在多分頁計時中的角色。 */
export class BackgroundTabCoordinator implements TabCoordinator {
  private readonly modeListeners: Array<(mode: TimingMode) => void> = []
  private readonly resultListeners: Array<(counted: boolean) => void> = []

  constructor() {
    chrome.runtime.onMessage.addListener((message: unknown) => {
      const request = message as {
        type?: string
        mode?: TimingMode
        counted?: boolean
      } | null
      if (request?.type === STUDY_MODE_MESSAGE && request.mode !== undefined) {
        const { mode } = request
        this.modeListeners.forEach((listener) => listener(mode))
      } else if (
        request?.type === STUDY_SHADOW_RESULT_MESSAGE &&
        request.counted !== undefined
      ) {
        const { counted } = request
        this.resultListeners.forEach((listener) => listener(counted))
      }
      return false
    })
  }

  report(state: TabTimingReport): void {
    this.send({ type: STUDY_REPORT_MESSAGE, ...state })
  }

  resolved(counted: boolean): void {
    this.send({ type: STUDY_RESOLVED_MESSAGE, counted })
  }

  onMode(listener: (mode: TimingMode) => void): void {
    this.modeListeners.push(listener)
  }

  onShadowResult(listener: (counted: boolean) => void): void {
    this.resultListeners.push(listener)
  }

  /** 背景服務沒有回應時，這個分頁照一般方式計時。 */
  private send(message: unknown): void {
    try {
      void chrome.runtime.sendMessage(message).catch(() => undefined)
    } catch {
      // 擴充功能重新載入後內容腳本失效
    }
  }
}
