/** 選取內容的類型：點一下選單字、拖曳選相連的詞為片語。 */
export type SelectionType = 'word' | 'phrase'

/** 建立選取內容需要的欄位。 */
export interface SelectionFields {
  readonly text: string
  readonly type: SelectionType
  /** 字幕語言（BCP 47 語言標籤）。 */
  readonly language: string
  readonly sentence: string
}

/** 使用者在字幕上選取的內容，連同選取當下的字幕語言與所在的原句。 */
export class Selection implements SelectionFields {
  readonly text: string
  readonly type: SelectionType
  readonly language: string
  readonly sentence: string

  constructor(fields: SelectionFields) {
    this.text = fields.text
    this.type = fields.type
    this.language = fields.language
    this.sentence = fields.sentence
  }

  getText(): string {
    return this.text
  }
}
