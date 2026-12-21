/** 語言的文字系統：決定每行字數上限的分類（R-01）。 */
export enum Script {
  CHINESE = 'CHINESE',
  KOREAN = 'KOREAN',
  JAPANESE = 'JAPANESE',
  OTHER = 'OTHER',
}

/** 不以空白分隔單字的語言：日文、中文、泰文、寮文、高棉文、緬甸文。 */
const UNSPACED_LANGUAGES: ReadonlySet<string> = new Set([
  'ja',
  'zh',
  'th',
  'lo',
  'km',
  'my',
])

/** 同一種語言的其他代碼：YouTube 的希伯來文字幕用舊代碼 iw，印尼文的舊代碼是 in，挪威文可能分成書面挪威文 nb 與新挪威文 nn。與後端的 Language 相同。 */
const SAME_LANGUAGE: ReadonlyMap<string, string> = new Map([
  ['iw', 'he'],
  ['in', 'id'],
  ['nb', 'no'],
  ['nn', 'no'],
])

/** 兩行合計字數上限的一半：每行字數依文字系統，日文 13、中文與韓文 16、其他 42。 */
const CHARS_PER_LINE: Readonly<Record<Script, number>> = {
  [Script.JAPANESE]: 13,
  [Script.CHINESE]: 16,
  [Script.KOREAN]: 16,
  [Script.OTHER]: 42,
}

/** 語言：以 BCP 47 語言標籤表示，比較與斷句規則都只看主語言子標籤（R-04）。 */
export class Language {
  private readonly code: string
  private readonly script: Script
  private readonly spaceSeparated: boolean

  constructor(tag: string) {
    const primary = (tag.split(/[-_]/)[0] ?? '').toLowerCase()
    this.code = SAME_LANGUAGE.get(primary) ?? primary
    this.spaceSeparated = !UNSPACED_LANGUAGES.has(this.code)
    this.script =
      this.code === 'ja'
        ? Script.JAPANESE
        : this.code === 'zh'
          ? Script.CHINESE
          : this.code === 'ko'
            ? Script.KOREAN
            : Script.OTHER
  }

  /** 主語言子標籤（小寫）；`en-US`、`en-GB` 為 `en`，`zh-Hant` 為 `zh`，`iw` 為 `he`。 */
  getCode(): string {
    return this.code
  }

  isSameAs(other: Language): boolean {
    return this.code === other.code
  }

  isSpaceSeparated(): boolean {
    return this.spaceSeparated
  }

  /** 每行字數上限。 */
  charsPerLine(): number {
    return CHARS_PER_LINE[this.script]
  }
}
