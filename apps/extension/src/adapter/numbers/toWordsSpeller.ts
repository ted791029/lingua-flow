import { Language } from 'core'
import { ToWords as enUS } from 'to-words/en-US'
import { ToWords as koKR } from 'to-words/ko-KR'
import { ToWords as frFR } from 'to-words/fr-FR'
import { ToWords as deDE } from 'to-words/de-DE'
import { ToWords as esES } from 'to-words/es-ES'
import { ToWords as ptBR } from 'to-words/pt-BR'
import { ToWords as itIT } from 'to-words/it-IT'
import { ToWords as nlNL } from 'to-words/nl-NL'
import { ToWords as ruRU } from 'to-words/ru-RU'
import { ToWords as ukUA } from 'to-words/uk-UA'
import { ToWords as plPL } from 'to-words/pl-PL'
import { ToWords as csCZ } from 'to-words/cs-CZ'
import { ToWords as skSK } from 'to-words/sk-SK'
import { ToWords as slSI } from 'to-words/sl-SI'
import { ToWords as hrHR } from 'to-words/hr-HR'
import { ToWords as huHU } from 'to-words/hu-HU'
import { ToWords as roRO } from 'to-words/ro-RO'
import { ToWords as bgBG } from 'to-words/bg-BG'
import { ToWords as elGR } from 'to-words/el-GR'
import { ToWords as trTR } from 'to-words/tr-TR'
import { ToWords as svSE } from 'to-words/sv-SE'
import { ToWords as nbNO } from 'to-words/nb-NO'
import { ToWords as daDK } from 'to-words/da-DK'
import { ToWords as fiFI } from 'to-words/fi-FI'
import { ToWords as ltLT } from 'to-words/lt-LT'
import { ToWords as hiIN } from 'to-words/hi-IN'
import { ToWords as bnBD } from 'to-words/bn-BD'
import { ToWords as mrIN } from 'to-words/mr-IN'
import { ToWords as taIN } from 'to-words/ta-IN'
import { ToWords as teIN } from 'to-words/te-IN'
import { ToWords as knIN } from 'to-words/kn-IN'
import { ToWords as thTH } from 'to-words/th-TH'
import { ToWords as viVN } from 'to-words/vi-VN'
import { ToWords as idID } from 'to-words/id-ID'
import type { NumberSpeller } from '../../domain/AnswerComparison'

interface Converter {
  convert(value: number): string
  toOrdinal(value: number): string
}

/** 主語言子標籤 → 轉換器；只匯入跟讀會比對的語言（20261221-205519/R-04）。 */
const CONVERTERS: ReadonlyMap<string, new () => Converter> = new Map<
  string,
  new () => Converter
>([
  ['en', enUS],
  ['ko', koKR],
  ['fr', frFR],
  ['de', deDE],
  ['es', esES],
  ['pt', ptBR],
  ['it', itIT],
  ['nl', nlNL],
  ['ru', ruRU],
  ['uk', ukUA],
  ['pl', plPL],
  ['cs', csCZ],
  ['sk', skSK],
  ['sl', slSI],
  ['hr', hrHR],
  ['hu', huHU],
  ['ro', roRO],
  ['bg', bgBG],
  ['el', elGR],
  ['tr', trTR],
  ['sv', svSE],
  ['no', nbNO],
  ['da', daDK],
  ['fi', fiFI],
  ['lt', ltLT],
  ['hi', hiIN],
  ['bn', bnBD],
  ['mr', mrIN],
  ['ta', taIN],
  ['te', teIN],
  ['kn', knIN],
  ['th', thTH],
  ['vi', viVN],
  ['id', idID],
])

/** 以 to-words 把數字轉成該語言的文字；不支援的語言或轉不出來時沒有寫法。 */
export class ToWordsSpeller implements NumberSpeller {
  private readonly converters = new Map<string, Converter>()

  cardinal(value: number, language: string): readonly string[] {
    return this.spell(language, (converter) => converter.convert(value))
  }

  ordinal(value: number, language: string): readonly string[] {
    return this.spell(language, (converter) => converter.toOrdinal(value))
  }

  private spell(
    language: string,
    convert: (converter: Converter) => string,
  ): readonly string[] {
    const code = new Language(language).getCode()
    let converter = this.converters.get(code)
    if (converter === undefined) {
      const Locale = CONVERTERS.get(code)
      if (Locale === undefined) {
        return []
      }
      converter = new Locale()
      this.converters.set(code, converter)
    }
    try {
      return [convert(converter)]
    } catch {
      return []
    }
  }
}
