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
  | {
      readonly status: 'ok'
      readonly value: T
      /** 這次有沒有新增資料；服務沒有區分的操作省略。 */
      readonly created?: boolean
    }
  | { readonly status: 'unreachable' }
  /** `message`：服務說明的原因，沒有時省略。 */
  | { readonly status: 'error'; readonly message?: string }

/** 辭典的解釋：第一個意思、讀音與詞條的原形（headword）。 */
export class DictionaryExplanation {
  constructor(private readonly result: DictionaryResult) {}

  /** 查詢辭典得到的完整結果（有收錄、沒有收錄，或沒有可用的母語辭典）。 */
  getResult(): DictionaryResult {
    return this.result
  }

  getFirstMeaning(): string | null {
    return this.result.senses[0]?.definition ?? null
  }

  getReading(): string | null {
    return this.result.phonetic
  }

  getHeadword(): string | null {
    return this.result.lemma
  }
}

/** AI 的解釋。 */
export class AiExplanation {
  constructor(private readonly text: string) {}

  getText(): string {
    return this.text
  }
}
