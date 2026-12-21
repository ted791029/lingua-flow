import type { StudyRecord } from '../../domain/studyRecord'

/** 待補送的學習時間紀錄暫存在插件儲存空間，補送成功後才刪除（R-13）。 */
export interface StudyTimeOutbox {
  add(records: readonly StudyRecord[]): Promise<void>
  all(): Promise<readonly StudyRecord[]>
  remove(ids: readonly string[]): Promise<void>
}
