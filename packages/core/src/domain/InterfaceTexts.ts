import zhHant from '../../shared/translations/zh-Hant.json'
import {
  InterfaceText,
  type InterfaceTextCode,
  type InterfaceTextValues,
} from './InterfaceText'
import { Language } from './Language'

/** 一層文字：同一種語言的代號對內容。 */
export interface InterfaceTextLayer {
  readonly language: string
  readonly texts: Readonly<Record<string, string>>
}

/** 介面文字的內容：介面語言與依序的幾層文字，後一層只有前面各層都缺少的文字。 */
export interface InterfaceTextsContent {
  readonly interfaceLanguage: string
  readonly layers: readonly InterfaceTextLayer[]
}

const BUILT_IN_LANGUAGE = new Language('zh-Hant')
/** 隨產品附上的繁體中文：全部的代號，也是最後的備用文字。 */
const BUILT_IN = new Map(
  Object.entries(zhHant).map(([code, content]) => [
    code,
    new InterfaceText(BUILT_IN_LANGUAGE, code, content),
  ]),
)

function isTextRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.values(value).every((text) => typeof text === 'string')
  )
}

/** 內容完整：有介面語言，而且每一層都有語言與文字。 */
export function isInterfaceTextsContent(
  value: unknown,
): value is InterfaceTextsContent {
  const content = value as InterfaceTextsContent | null | undefined
  return (
    typeof content?.interfaceLanguage === 'string' &&
    Array.isArray(content.layers) &&
    content.layers.length > 0 &&
    content.layers.every(
      (layer) =>
        typeof layer?.language === 'string' && isTextRecord(layer.texts),
    )
  )
}

/** 目前介面語言的全部介面文字：缺少的已依英文、繁體中文的順序補上。 */
export class InterfaceTexts {
  private readonly language: Language
  private readonly layers: ReadonlyArray<ReadonlyMap<string, InterfaceText>>

  constructor(private readonly content: InterfaceTextsContent) {
    this.language = new Language(content.interfaceLanguage)
    this.layers = content.layers.map((layer) => {
      const language = new Language(layer.language)
      return new Map(
        Object.entries(layer.texts).map(([code, text]) => [
          code,
          new InterfaceText(language, code, text),
        ]),
      )
    })
  }

  /** 從未取得過介面文字時使用：全部是隨產品附上的繁體中文。 */
  static builtIn(): InterfaceTexts {
    return new InterfaceTexts({
      interfaceLanguage: BUILT_IN_LANGUAGE.getTag(),
      layers: [],
    })
  }

  interfaceLanguage(): Language {
    return this.language
  }

  /** 這個代號要顯示的文字；沒有，或變動內容和這一版產品不同時，用隨產品附上的繁體中文。 */
  textOf(code: InterfaceTextCode): InterfaceText {
    const original = BUILT_IN.get(code)
    if (original === undefined) {
      throw new Error(`沒有介面文字 ${code}`)
    }
    for (const layer of this.layers) {
      const text = layer.get(code)
      if (text?.hasSamePlaceholdersAs(original) === true) {
        return text
      }
    }
    return original
  }

  /** 這個代號放入變動內容後的文字。 */
  display(code: InterfaceTextCode, values?: InterfaceTextValues): string {
    return this.textOf(code).display(values)
  }

  /** 放進一段文字中的語言名稱，以那段文字實際的語言寫出；補上的文字才不會混用兩種語言。 */
  languageName(tag: string, code: InterfaceTextCode): string {
    return new Language(tag).nameIn(this.textOf(code).getLanguage())
  }

  /** 可以保留與傳送的內容；以它建立的介面文字和這一份相同。 */
  toContent(): InterfaceTextsContent {
    return this.content
  }
}
