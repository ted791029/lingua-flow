import type { StudyRecord } from '../../domain/studyRecord'

/** 送出一批紀錄的結果：後端回覆的每一筆識別碼（已收下或內容不合格），或送出失敗。 */
export type SubmitResult =
  | { readonly status: 'ok'; readonly ids: readonly string[] }
  | { readonly status: 'failed' }

/** 學習時間紀錄的儲存：送到服務存下（R-13）。 */
export interface StudyTimeStore {
  /** 存一筆紀錄，回傳是否成功。 */
  save(record: StudyRecord): Promise<boolean>
  /** 存一批紀錄，回傳服務回覆的每一筆識別碼。 */
  submit(records: readonly StudyRecord[]): Promise<SubmitResult>
}
