/** 辭典的一項解釋（契約的 DictionarySense）。 */
export interface DictionarySense {
  readonly partOfSpeech: string | null
  readonly definition: string
}

/** 查詢辭典的結果（契約的 DictionaryLookup）：有收錄、辭典沒有收錄，或沒有可用的母語辭典。 */
export interface DictionaryResult {
  readonly result: 'found' | 'not_found' | 'no_dictionary'
  readonly lemma: string | null
  readonly phonetic: string | null
  readonly senses: readonly DictionarySense[]
  readonly translationToSave: string | null
}

/** 呼叫服務的結果：成功、連不上或逾時、服務發生錯誤（含 AI 解釋失敗）。 */
export type ServiceOutcome<T> =
  | { readonly status: 'ok'; readonly value: T }
  | { readonly status: 'unreachable' }
  | { readonly status: 'error' }
