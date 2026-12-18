import type { Selection } from '../domain/selection'
import type { DictionaryLookup } from './port/DictionaryLookup'
import type { ExplanationView } from './port/ExplanationView'
import type { MachineTranslator } from './port/MachineTranslator'

export interface LookUpExplanationPorts {
  readonly dictionary: DictionaryLookup
  readonly translator: MachineTranslator
}

/**
 * 開啟解釋面板後的查詢（UI-03）：以選取的內容查母語辭典；沒有可用的辭典或沒有收錄時，改以機器翻譯代替並標示。
 * 目前選取的內容改變時，`isCurrent` 回傳 false，先前的結果就不再更新畫面。
 */
export async function lookUpExplanation(
  ports: LookUpExplanationPorts,
  selection: Selection,
  nativeLanguage: string,
  view: ExplanationView,
  isCurrent: () => boolean,
): Promise<void> {
  view.setLookup({ kind: 'loading' })
  view.setTranslation({ kind: 'none' })
  const outcome = await ports.dictionary.lookUp({
    text: selection.text,
    type: selection.type,
    language: selection.language,
    nativeLanguage,
  })
  if (!isCurrent()) {
    return
  }
  if (outcome.status !== 'ok') {
    view.setLookup({ kind: 'failed', reason: outcome.status })
    return
  }
  view.setLookup({ kind: 'done', dictionary: outcome.value })
  if (outcome.value.result === 'found') {
    return
  }
  view.setTranslation({ kind: 'loading' })
  const translation = await ports.translator
    .translate({
      text: selection.text,
      sourceLanguage: selection.language,
      targetLanguage: nativeLanguage,
    })
    .catch(() => ({ status: 'unavailable' as const }))
  if (!isCurrent()) {
    return
  }
  view.setTranslation(
    translation.status === 'translated'
      ? { kind: 'text', text: translation.text }
      : { kind: 'unavailable' },
  )
}
