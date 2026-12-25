import { IntlMessageFormat } from 'intl-messageformat'
import type zhHant from '../../shared/translations/zh-Hant.json'
import { Language } from './Language'

/** 介面文字的代號，以隨產品附上的繁體中文為準；用到不存在的代號時型別檢查失敗（20261225-153802/R-01）。 */
export type InterfaceTextCode = keyof typeof zhHant

/** 放進介面文字的變動內容。 */
export type InterfaceTextValues = Readonly<Record<string, string | number>>

/** 要顯示的一段介面文字：代號與變動內容。顯示時才套用，換介面語言後跟著改變。 */
export interface Phrase {
  readonly code: InterfaceTextCode
  readonly values?: InterfaceTextValues
}

/** 只有數量可以依單複數改變寫法。 */
const COUNT = 'count'

/** ICU 解析結果中的種類（intl-messageformat 沒有輸出這個列舉）。 */
const LITERAL = 0
const PLURAL = 6
const POUND = 7

type MessageFormatElement = ReturnType<IntlMessageFormat['getAst']>[number]

interface Placeholders {
  readonly names: ReadonlySet<string>
  readonly plurals: ReadonlySet<string>
}

function placeholdersOf(elements: readonly MessageFormatElement[]): {
  names: Set<string>
  plurals: Set<string>
} {
  const names = new Set<string>()
  const plurals = new Set<string>()
  for (const element of elements) {
    const type = element.type as number
    if (type === LITERAL || type === POUND) {
      continue
    }
    names.add((element as { value: string }).value)
    if (type !== PLURAL) {
      continue
    }
    plurals.add((element as { value: string }).value)
    const { options } = element as {
      options: Record<string, { value: MessageFormatElement[] }>
    }
    for (const option of Object.values(options)) {
      const inner = placeholdersOf(option.value)
      inner.names.forEach((name) => names.add(name))
      inner.plurals.forEach((name) => plurals.add(name))
    }
  }
  return { names, plurals }
}

/** 網站或插件顯示的一段文字：代號、內容與這段文字實際的語言。 */
export class InterfaceText {
  /** 解析一次後保留；格式不正確時為 null。 */
  private parsed: IntlMessageFormat | null | undefined

  constructor(
    private readonly language: Language,
    private readonly code: string,
    private readonly content: string,
  ) {}

  getCode(): string {
    return this.code
  }

  /** 這段文字實際的語言；補上的文字和介面語言不同。 */
  getLanguage(): Language {
    return this.language
  }

  /** 變動內容的名稱與種類是否和原文相同；格式不正確時為 false。 */
  hasSamePlaceholdersAs(original: InterfaceText): boolean {
    const mine = this.placeholders()
    const theirs = original.placeholders()
    return (
      mine !== null &&
      theirs !== null &&
      mine.names.size === theirs.names.size &&
      [...mine.names].every((name) => theirs.names.has(name)) &&
      [...mine.plurals].every((name) => name === COUNT)
    )
  }

  /** 放入變動內容，依這段文字的語言套用語序與單複數。 */
  display(values: InterfaceTextValues = {}): string {
    return this.displayParts(values).join('')
  }

  /** 和 {@link display} 相同，但不是文字與數字的變動內容（例如畫面的元素）原樣留在它的位置。 */
  displayParts<T>(
    values: Readonly<Record<string, string | number | T>>,
  ): readonly (string | T)[] {
    const message = this.message()
    if (message === null) {
      throw new Error(`介面文字 ${this.code} 的格式不正確`)
    }
    return message
      .formatToParts(values as Parameters<IntlMessageFormat['format']>[0])
      .map((part) => part.value as string | T)
  }

  private placeholders(): Placeholders | null {
    const message = this.message()
    return message === null ? null : placeholdersOf(message.getAst())
  }

  private message(): IntlMessageFormat | null {
    if (this.parsed === undefined) {
      try {
        this.parsed = new IntlMessageFormat(
          this.content,
          this.language.getTag(),
          undefined,
          { ignoreTag: true },
        )
      } catch {
        this.parsed = null
      }
    }
    return this.parsed
  }
}
