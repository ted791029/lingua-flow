import type { StudyRecord } from '../../domain/studyRecord'

/** 待補送的學習時間紀錄暫存在插件儲存空間，補送成功後才刪除（R-13）。 */
export interface StudyTimeOutbox {
  add(records: readonly StudyRecord[]): Promise<void>
  all(): Promise<readonly StudyRecord[]>
  remove(ids: readonly string[]): Promise<void>
}

/** 送出一批紀錄的結果：後端回覆的每一筆識別碼（已收下或內容不合格），或送出失敗。 */
export type SubmitResult =
  | { readonly status: 'ok'; readonly ids: readonly string[] }
  | { readonly status: 'failed' }

/** 把紀錄交給 LinguaFlow 服務的 port；內容腳本經背景服務送出。 */
export interface StudyTimeService {
  submit(records: readonly StudyRecord[]): Promise<SubmitResult>
}
