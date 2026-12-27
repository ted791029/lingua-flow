/** 單字庫項目的類型：單字或片語。 */
export enum EntryType {
  WORD = 'word',
  PHRASE = 'phrase',
}

/** 單字庫項目的狀態：已熟練或記憶中。 */
export enum MasteryStatus {
  MASTERED = 'mastered',
  LEARNING = 'memorizing',
}

/** 單字庫項目的類型（服務契約的字串值）。 */
export type VocabularyType = `${EntryType}`

/** 單字庫項目的狀態（服務契約的字串值）：記憶中或已熟練。 */
export type VocabularyStatus = `${MasteryStatus}`

/** 一筆單字庫項目，不含例句（契約的 VocabularyEntry）。 */
export interface VocabularyItem {
  readonly id: number
  readonly text: string
  readonly type: VocabularyType
  readonly language: string
  readonly status: VocabularyStatus
  /** 這次新增時服務回覆的當天加入個數；其他情況沒有（20261225-153844/R-04）。 */
  readonly addedTodayCount?: number
}

/** 另一種狀態。 */
export function otherStatus(status: VocabularyStatus): VocabularyStatus {
  return status === MasteryStatus.LEARNING
    ? MasteryStatus.MASTERED
    : MasteryStatus.LEARNING
}

/** 單字庫的一個項目（單字或片語）：以服務回傳的項目為資料，提供類型與狀態的讀取。 */
export class VocabularyEntry {
  constructor(readonly item: VocabularyItem) {}

  getText(): string {
    return this.item.text
  }

  getEntryType(): EntryType {
    return this.item.type as EntryType
  }

  getMasteryStatus(): MasteryStatus {
    return this.item.status as MasteryStatus
  }
}

/** 建立加入候選需要的欄位。 */
export interface VocabularyCandidateFields {
  readonly text: string
  readonly sentence: string
  /** 字幕語言的主語言子標籤。 */
  readonly language: string
  readonly autoTranslated: boolean
  readonly entryType: EntryType
  /** 選取的內容已在單字庫時的項目；不在單字庫時為 null。 */
  readonly existing: VocabularyItem | null
  /** 辭典查到的翻譯、詞條原形、詞形原形與讀音；還沒有查到時省略。 */
  readonly translation?: string | null
  readonly headword?: string | null
  readonly baseForm?: string | null
  readonly dictionaryReading?: string | null
}

/** 使用者選取、可以加入單字庫的內容，連同選取時的原句與字幕來源。 */
export class VocabularyCandidate {
  constructor(private readonly fields: VocabularyCandidateFields) {}

  getText(): string {
    return this.fields.text
  }

  getSentence(): string {
    return this.fields.sentence
  }

  getLanguage(): string {
    return this.fields.language
  }

  isAutoTranslated(): boolean {
    return this.fields.autoTranslated
  }

  getEntryType(): EntryType {
    return this.fields.entryType
  }

  getTranslation(): string | null {
    return this.fields.translation ?? null
  }

  getHeadword(): string | null {
    return this.fields.headword ?? null
  }

  getBaseForm(): string | null {
    return this.fields.baseForm ?? null
  }

  getDictionaryReading(): string | null {
    return this.fields.dictionaryReading ?? null
  }

  /** 已在單字庫時的項目；不在時為 null。 */
  getExisting(): VocabularyItem | null {
    return this.fields.existing
  }
}
