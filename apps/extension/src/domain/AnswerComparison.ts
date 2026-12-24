import { Language } from 'core'
import type { AnswerComparer, CharRange } from './AnswerComparer'
import { SOUND_DESCRIPTIONS } from './DisplaySentence'
import type { JapaneseTokenizer } from './JapaneseTokenizer'

/** 把數字轉成某個語言的文字念法；不支援的語言回傳空陣列。 */
export interface NumberSpeller {
  cardinal(value: number, language: string): readonly string[]
  ordinal(value: number, language: string): readonly string[]
}

export type { CharRange } from './AnswerComparer'

/** 比對用的一個詞：在原文中的位置與可接受的寫法。 */
interface Token {
  readonly start: number
  readonly end: number
  readonly forms: readonly string[]
}

interface Piece {
  readonly text: string
  readonly start: number
}

/** 一邊是 1 個詞時另一邊最多幾個詞，其他情況兩邊各最多幾個詞（20261221-205519/R-04）。 */
const MAX_RUN_AGAINST_ONE = 10
const MAX_RUN = 3
/** 相連的詞接起來的寫法組合上限。 */
const MAX_COMBINATIONS = 200

const ENGLISH_WORDS: Readonly<Record<string, readonly string[]>> = {
  gonna: ['going to'],
  wanna: ['want to'],
  gotta: ['got to'],
  kinda: ['kind of'],
  sorta: ['sort of'],
  outta: ['out of'],
  gimme: ['give me'],
  lemme: ['let me'],
  dunno: ["don't know", 'do not know'],
  cause: ['because'],
  "'cause": ['because'],
  "can't": ['cannot', 'can not'],
  "won't": ['will not'],
  "shan't": ['shall not'],
  "ain't": ['am not', 'is not', 'are not'],
}

const ENGLISH_SUFFIXES: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["n't", ['not']],
  ["'m", ['am']],
  ["'re", ['are']],
  ["'ve", ['have']],
  ["'ll", ['will']],
  ["'d", ['would', 'had']],
  ["'s", ['is', 'has', 'us']],
]

const CURRENCIES: Readonly<Record<string, string>> = {
  $: 'USD',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
  '₩': 'KRW',
  '₹': 'INR',
}

/** `Intl` 沒有提供、但念時間時用的小時單位。 */
const HOUR_WORDS: Readonly<Record<string, readonly string[]>> = {
  de: ['uhr'],
}

const CJK_DIGITS: Readonly<Record<string, number>> = {
  〇: 0,
  零: 0,
  一: 1,
  二: 2,
  兩: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
}
const CJK_UNITS: Readonly<Record<string, number>> = {
  十: 10,
  百: 100,
  千: 1000,
}
const CJK_NUMBER = /[〇零一二兩两三四五六七八九十百千万萬億亿]+/gu
const NUMERIC_PIECE = /^[\d〇零一二兩两三四五六七八九十百千万萬億亿]+$/u
const TIME = /^(\d{1,2}):(\d{2})$/

/** 只留文字、記號與數字，不分大小寫與全形半形。 */
function canonical(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '')
}

function parseCjkNumber(text: string): number {
  let total = 0
  let section = 0
  let digit = 0
  let hasUnit = false
  for (const char of text) {
    const unit = CJK_UNITS[char]
    if (unit !== undefined) {
      section += (digit === 0 ? 1 : digit) * unit
      digit = 0
      hasUnit = true
    } else if (char === '万' || char === '萬') {
      total += (section + digit || 1) * 10_000
      section = 0
      digit = 0
      hasUnit = true
    } else if (char === '億' || char === '亿') {
      total = (total + section + digit || 1) * 100_000_000
      section = 0
      digit = 0
      hasUnit = true
    } else {
      digit = hasUnit
        ? (CJK_DIGITS[char] ?? 0)
        : digit * 10 + (CJK_DIGITS[char] ?? 0)
    }
  }
  return total + section + digit
}

/** 漢字數字轉成阿拉伯數字。 */
function toArabicNumbers(text: string): string {
  return text.replace(CJK_NUMBER, (run) => String(parseCjkNumber(run)))
}

function toHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (kana) =>
    String.fromCharCode(kana.charCodeAt(0) - 0x60),
  )
}

/**
 * 辨識內容與原文的比對（20261221-205519/R-04）：兩邊切詞後，相連的詞接起來只要有一種可接受的寫法相同就算對應，
 * 找出依順序、原文詞數對應最多的方式；沒有對應到的原文詞就是沒辨識到。
 */
export class AnswerComparison implements AnswerComparer {
  constructor(
    private readonly tokenizer: Pick<
      JapaneseTokenizer,
      'segment' | 'readingOf'
    >,
    private readonly speller: NumberSpeller,
  ) {}

  /** 每一條原文中沒辨識到的詞的範圍。 */
  async unrecognizedWords(
    originals: readonly string[],
    heardText: string,
    language: string,
  ): Promise<CharRange[][]> {
    const tokens: Token[] = []
    const owner: number[] = []
    for (const [index, original] of originals.entries()) {
      for (const token of await this.tokensOf(original, language)) {
        tokens.push(token)
        owner.push(index)
      }
    }
    const heard = await this.tokensOf(heardText, language)
    const missed: CharRange[][] = originals.map(() => [])
    for (const index of this.unmatched(tokens, heard)) {
      const token = tokens[index]
      if (token !== undefined) {
        missed[owner[index] ?? 0]?.push({ start: token.start, end: token.end })
      }
    }
    return missed
  }

  private async tokensOf(text: string, language: string): Promise<Token[]> {
    const code = new Language(language).getCode()
    const cleaned = text.replace(SOUND_DESCRIPTIONS, (sound) =>
      ' '.repeat(sound.length),
    )
    if (code === 'ja' || !new Language(language).isSpaceSeparated()) {
      return this.unspacedTokens(cleaned, language, code)
    }
    return Array.from(cleaned.matchAll(/\S+/g), (match) => ({
      start: match.index,
      end: match.index + match[0].length,
      forms: this.formsOfWord(match[0], language, code),
    })).filter((token) => token.forms.length > 0)
  }

  private async unspacedTokens(
    text: string,
    language: string,
    code: string,
  ): Promise<Token[]> {
    const pieces: Piece[] = []
    // 時刻（7:30）整個是一個詞，不交給分詞
    let at = 0
    for (const part of text.split(/(\d{1,2}[:：]\d{2})/)) {
      if (/^\d{1,2}[:：]\d{2}$/.test(part)) {
        pieces.push({ text: part, start: at })
      } else if (part !== '') {
        const segments =
          code === 'ja'
            ? await this.tokenizer.segment(part)
            : Array.from(
                new Intl.Segmenter(language, {
                  granularity: 'word',
                }).segment(part),
                (segment) => ({ text: segment.segment }),
              )
        let offset = at
        for (const segment of segments) {
          if (/[\p{L}\p{N}]/u.test(segment.text)) {
            const last = pieces[pieces.length - 1]
            // 相連的數詞併成一個
            if (
              last !== undefined &&
              last.start + last.text.length === offset &&
              NUMERIC_PIECE.test(last.text) &&
              NUMERIC_PIECE.test(segment.text)
            ) {
              pieces[pieces.length - 1] = {
                text: last.text + segment.text,
                start: last.start,
              }
            } else {
              pieces.push({ text: segment.text, start: offset })
            }
          }
          offset += segment.text.length
        }
      }
      at += part.length
    }
    const tokens: Token[] = []
    for (const piece of pieces) {
      tokens.push({
        start: piece.start,
        end: piece.start + piece.text.length,
        forms: await this.formsOfPiece(piece.text, code),
      })
    }
    return tokens
  }

  /** 日文與中文的詞：漢字數字轉成阿拉伯數字，日文另外以讀音比對。 */
  private async formsOfPiece(text: string, code: string): Promise<string[]> {
    const normalized = text.normalize('NFKC')
    const time = TIME.exec(normalized)
    if (time !== null) {
      const hour = Number(time[1])
      const minute = Number(time[2])
      const unit = code === 'ja' ? '時' : '点'
      const spoken = [`${hour}${unit}${minute}分`, `${hour}${unit}${minute}`]
      if (minute === 0) {
        spoken.push(`${hour}${unit}`)
      }
      const readings =
        code === 'ja'
          ? await Promise.all(spoken.map((form) => this.reading(form)))
          : []
      return [...new Set([...spoken, ...readings].map(canonical))]
    }
    const arabic = toArabicNumbers(normalized)
    const forms = [normalized, arabic]
    if (code === 'ja') {
      forms.push(await this.reading(normalized), await this.reading(arabic))
    } else {
      const simplified = arabic.replace(/點/g, '点')
      forms.push(simplified, simplified.replace(/(点)半/, '$130分'))
      if (simplified === '半') {
        forms.push('30分', '30')
      }
    }
    return [...new Set(forms.map(canonical))].filter((form) => form !== '')
  }

  private async reading(text: string): Promise<string> {
    return toHiragana(await this.tokenizer.readingOf(text))
  }

  private formsOfWord(word: string, language: string, code: string): string[] {
    const lower = word.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'")
    // 去掉前後的標點，保留幣別符號與開頭的撇號（'cause）
    const trimmed = lower
      .replace(/^[^\p{L}\p{N}$€£¥₩₹']+/u, '')
      .replace(/[^\p{L}\p{N}$€£¥₩₹]+$/u, '')
    if (canonical(trimmed) === '') {
      return []
    }
    const forms =
      this.numberForms(trimmed, language, code) ??
      (code === 'en' ? [trimmed, ...englishForms(trimmed)] : [trimmed])
    return [...new Set(forms.map(canonical))].filter((form) => form !== '')
  }

  /** 數字、金額與時間的寫法；不是數字時為 null。 */
  private numberForms(
    word: string,
    language: string,
    code: string,
  ): string[] | null {
    const time = TIME.exec(word)
    if (time !== null) {
      return this.timeForms(Number(time[1]), Number(time[2]), language, code)
    }
    const match =
      /^([$€£¥₩₹]?)(\d+(?:[.,]\d+)*)(st|nd|rd|th)?([$€£¥₩₹]?)$/.exec(word)
    if (match === null) {
      return null
    }
    const [, before, digits = '', ordinal, after] = match
    const decimal =
      new Intl.NumberFormat(language)
        .formatToParts(1.5)
        .find((part) => part.type === 'decimal')?.value ?? '.'
    const group = decimal === '.' ? ',' : '.'
    const value = Number(digits.split(group).join('').replace(decimal, '.'))
    if (!Number.isFinite(value)) {
      return null
    }
    const symbol = before || after
    if (ordinal !== undefined) {
      return [word, ...this.speller.ordinal(value, language)]
    }
    const spoken = [digits, ...this.cardinalForms(value, language, code)]
    if (!symbol) {
      return spoken
    }
    const currency = CURRENCIES[symbol] ?? 'USD'
    const names = currencyNames(value, currency, language)
    return spoken.flatMap((number) => names.map((name) => `${number} ${name}`))
  }

  private cardinalForms(
    value: number,
    language: string,
    code: string,
  ): string[] {
    const words = [...this.speller.cardinal(value, language)]
    if (code !== 'en') {
      return words
    }
    for (const spoken of [...words]) {
      const withAnd = spoken.replace(
        /\b(hundred|thousand)\s+(?!.*\b(?:hundred|thousand)\b)/i,
        '$1 and ',
      )
      words.push(withAnd)
    }
    // 四位數年份的兩段念法
    if (Number.isInteger(value) && value >= 1100 && value <= 2099) {
      const century = this.speller.cardinal(Math.floor(value / 100), language)
      const rest = value % 100
      for (const first of century) {
        if (rest === 0) {
          words.push(`${first} hundred`)
          continue
        }
        for (const second of this.speller.cardinal(rest, language)) {
          words.push(`${first} ${rest < 10 ? 'oh ' : ''}${second}`)
        }
      }
    }
    return words
  }

  private timeForms(
    hour: number,
    minute: number,
    language: string,
    code: string,
  ): string[] {
    const hours = this.speller.cardinal(hour, language)
    const minutes = minute === 0 ? [] : this.speller.cardinal(minute, language)
    const units = [...(HOUR_WORDS[code] ?? []), ...hourUnits(hour, language)]
    const forms = [`${hour}${String(minute).padStart(2, '0')}`]
    for (const first of hours) {
      if (minute === 0) {
        forms.push(first, ...units.map((unit) => `${first} ${unit}`))
        if (code === 'en') {
          forms.push(`${first} o'clock`)
        }
        continue
      }
      for (const second of minutes) {
        forms.push(`${first} ${second}`)
        forms.push(...units.map((unit) => `${first} ${unit} ${second}`))
        if (code === 'en' && minute < 10) {
          forms.push(`${first} oh ${second}`)
        }
      }
    }
    return forms
  }

  /** 沒有對應到任何聽到內容的原文詞。 */
  private unmatched(
    original: readonly Token[],
    heard: readonly Token[],
  ): number[] {
    const originalRuns = runsOf(original)
    const heardRuns = runsOf(heard)
    const width = heard.length + 1
    const best = new Int32Array((original.length + 1) * width)
    /** 每一格的選擇：原文與聽到的內容各前進幾個詞；前進量其中一個為 0 代表略過。 */
    const step: Array<readonly [number, number]> = new Array(best.length)
    for (let i = original.length; i >= 0; i -= 1) {
      for (let j = heard.length; j >= 0; j -= 1) {
        let value = 0
        let choice: readonly [number, number] = [0, 0]
        if (i < original.length) {
          value = best[(i + 1) * width + j] ?? 0
          choice = [1, 0]
        }
        if (j < heard.length && (best[i * width + j + 1] ?? 0) >= value) {
          value = best[i * width + j + 1] ?? 0
          choice = [0, 1]
        }
        for (let k = 1; k <= MAX_RUN_AGAINST_ONE; k += 1) {
          for (let m = 1; m <= MAX_RUN_AGAINST_ONE; m += 1) {
            const allowed = k === 1 || m === 1 || (k <= MAX_RUN && m <= MAX_RUN)
            if (!allowed || i + k > original.length || j + m > heard.length) {
              continue
            }
            const matched = k + (best[(i + k) * width + j + m] ?? 0)
            if (
              matched > value &&
              intersects(originalRuns(i, k), heardRuns(j, m))
            ) {
              value = matched
              choice = [k, m]
            }
          }
        }
        best[i * width + j] = value
        step[i * width + j] = choice
      }
    }
    const missed: number[] = []
    let i = 0
    let j = 0
    while (i < original.length) {
      const [k, m] = step[i * width + j] ?? [1, 0]
      if (k > 0 && m === 0) {
        missed.push(i)
      }
      i += k
      j += m
    }
    return missed
  }
}

/** 從 `start` 起 `length` 個詞接起來的所有寫法。 */
function runsOf(
  tokens: readonly Token[],
): (start: number, length: number) => ReadonlySet<string> {
  const cache = new Map<string, ReadonlySet<string>>()
  const run = (start: number, length: number): ReadonlySet<string> => {
    const key = `${start}:${length}`
    let found = cache.get(key)
    if (found === undefined) {
      const forms = tokens[start + length - 1]?.forms ?? []
      const heads = length === 1 ? [''] : run(start, length - 1)
      const joined = new Set<string>()
      for (const head of heads) {
        for (const form of forms) {
          if (joined.size < MAX_COMBINATIONS) {
            joined.add(head + form)
          }
        }
      }
      found = joined
      cache.set(key, found)
    }
    return found
  }
  return run
}

function intersects(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  for (const form of a) {
    if (b.has(form)) {
      return true
    }
  }
  return false
}

function englishForms(word: string): string[] {
  const listed = ENGLISH_WORDS[word]
  if (listed !== undefined) {
    return [...listed]
  }
  for (const [suffix, expansions] of ENGLISH_SUFFIXES) {
    if (word.endsWith(suffix) && word.length > suffix.length) {
      const base = word.slice(0, -suffix.length)
      return expansions.map((expansion) => `${base} ${expansion}`)
    }
  }
  return []
}

/** 幣別的全名與名稱中的任一個詞（`US dollars`、`dollars`），含單數與複數。 */
function currencyNames(
  value: number,
  currency: string,
  language: string,
): string[] {
  const format = new Intl.NumberFormat(language, {
    style: 'currency',
    currency,
    currencyDisplay: 'name',
  })
  const names = new Set<string>()
  for (const amount of [value, 1, 2]) {
    const name = format
      .formatToParts(amount)
      .find((part) => part.type === 'currency')?.value
    if (name !== undefined) {
      names.add(name)
      name.split(/\s+/).forEach((part) => names.add(part))
    }
  }
  return [...names]
}

function hourUnits(hour: number, language: string): string[] {
  const unit = new Intl.NumberFormat(language, {
    style: 'unit',
    unit: 'hour',
    unitDisplay: 'long',
  })
    .formatToParts(hour)
    .find((part) => part.type === 'unit')?.value
  return unit === undefined ? [] : [unit]
}
