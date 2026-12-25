import type { InterfaceTextCode } from 'core'

/** 失敗的原因對應的說明：只依錯誤代碼選介面文字，不顯示服務回覆的文字（20261225-153802/R-06）。 */
const DETAILS: Readonly<Record<string, InterfaceTextCode>> = {
  unreachable: 'common.error.unreachable',
  invalid_request: 'website.error.invalidRequest',
  blank_translation: 'website.error.blankTranslation',
  entry_not_found: 'website.error.entryNotFound',
}

/** 服務發生錯誤，與沒有對應說明的代碼，都顯示一般的服務錯誤。 */
export function failureDetail(reason: string): InterfaceTextCode {
  return DETAILS[reason] ?? 'common.error.service'
}
