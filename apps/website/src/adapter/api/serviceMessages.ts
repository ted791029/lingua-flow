/** 呼叫 LinguaFlow 服務失敗時顯示給使用者的說明：發生什麼事與可以怎麼做（NFR-013，文案見 UI 契約「共用約定」）。 */
export const serviceMessages = {
  serviceError: 'LinguaFlow 服務發生錯誤。請稍後再按「重試」。',
  unreachable:
    '無法連線到 LinguaFlow 服務。請確認這台電腦的 LinguaFlow 服務已啟動，再按「重試」。',
} as const

/** 服務的錯誤回應（契約的 Error）。 */
export interface ServiceError {
  readonly code?: string
  readonly message?: string
}

/** 服務回覆失敗的原因：服務本身發生錯誤時以網站的文案說明，其餘（例如內容已不存在）顯示服務的說明。 */
export function failureReason(error: ServiceError | null): string {
  return error?.message === undefined || error.code === 'internal_error'
    ? serviceMessages.serviceError
    : error.message
}
