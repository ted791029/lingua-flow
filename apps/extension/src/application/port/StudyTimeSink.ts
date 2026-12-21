import type { StudyRecord } from '../../domain/studyRecord'

/** 學習時間紀錄的收納處：計時交出一筆累計好的紀錄，收納處負責暫存並補送（R-13）。 */
export interface StudyTimeSink {
  add(record: StudyRecord): Promise<void>
}
