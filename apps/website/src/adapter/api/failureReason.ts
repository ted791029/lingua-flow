/** 連不上服務或等不到回應。 */
export const UNREACHABLE = 'unreachable'

/** 服務的錯誤回應（契約的 Error）；`message` 只供開發時查看，不顯示給使用者（20261225-153802/R-06）。 */
export interface ServiceError {
  readonly code?: string
}

/** 服務回覆失敗的原因：它的錯誤代碼，沒有時視為服務發生錯誤。 */
export function failureReason(error: ServiceError | null): string {
  return error?.code ?? 'internal_error'
}
