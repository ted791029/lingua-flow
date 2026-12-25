import type { InterfaceTexts, Phrase } from 'core'
import { phraseWithLanguages } from './texts'

/** 失敗的原因對應的說明：只依錯誤代碼選介面文字，不顯示服務回覆的文字（20261225-153802/R-06）。 */
export function failureDetail(
  texts: InterfaceTexts,
  failure: {
    readonly reason: 'unreachable' | 'error'
    readonly code?: string
  },
  language: string,
): Phrase {
  if (failure.reason === 'unreachable') {
    return { code: 'common.error.unreachable' }
  }
  switch (failure.code) {
    case 'entry_not_found':
      return { code: 'extension.panel.entryDeleted' }
    case 'not_learning_language':
      return phraseWithLanguages(texts, 'extension.panel.noLongerLearning', {
        language,
      })
    default:
      return { code: 'common.error.service' }
  }
}
