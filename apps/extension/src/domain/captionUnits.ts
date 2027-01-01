import type { JapanesePhraseSplitter } from './JapanesePhraseSplitter'
import { charsPerLine, isSpaceSeparated, primaryLanguage } from './captionTrack'

/** 切句的最小單位：以空白分隔的字、日文的詞組，或其他語言的詞；標點併入前一個單位。只在單位之間切開（20261230-233539/R-01）。 */
export interface CaptionUnit {
  /** 在整份字幕文字中的範圍，含後面的空白。 */
  readonly from: number
  readonly to: number
  /** 不含前後空白的文字。 */
  readonly text: string
  readonly words: number
  readonly startMs: number
  /** 說完的時間，不晚於下一個單位的開始。 */
  readonly endMs: number
}

const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u
const OPENING_BRACKET = /^[「『（([“]/
const ONLY_OPENING_BRACKET = /^\s*[「『（([“]$/
/** 「3.5」「1,000」「3:00」中的符號前後不能切開（20261230-233539/FR-002）。 */
const NUMBER_BEFORE_MARK = /\p{Nd}[.,:．，：]$/u
/** 以空白分隔的字；「6:30 p.m.」這種時間算一個。 */
const SPACED_UNITS = /\S*\p{Nd}\s+[ap]\.?m(?![a-z])\S*\s*|\S+\s*/giu
const STARTS_WITH_NUMBER = /^\p{Nd}/u

/** 把一段文字切成單位的文字；全部接起來就是原文。 */
export class CaptionUnitSplitter {
  private readonly segmenter: Intl.Segmenter
  private readonly japanese: boolean
  private readonly spaced: boolean
  private readonly maxChars: number

  constructor(
    language: string,
    private readonly phrases: JapanesePhraseSplitter,
  ) {
    this.segmenter = new Intl.Segmenter(language, { granularity: 'word' })
    this.japanese = primaryLanguage(language) === 'ja'
    this.spaced = isSpaceSeparated(language)
    this.maxChars = charsPerLine(language) * 2
  }

  /** 一個單位就超過兩行時，日文的詞組改切在詞與詞之間，一個詞則切在上限處（20261230-233539/FR-008）。 */
  split(text: string): readonly string[] {
    return this.wholeUnits(text).flatMap((unit) =>
      unit.trimEnd().length > this.maxChars ? this.cutAtLimit(unit) : [unit],
    )
  }

  countWords(text: string): number {
    let count = 0
    for (const word of this.segmenter.segment(text)) {
      if (word.isWordLike === true) {
        count += 1
      }
    }
    return count
  }

  private wholeUnits(text: string): readonly string[] {
    if (this.spaced) {
      return text.match(SPACED_UNITS) ?? []
    }
    if (!this.japanese) {
      return this.splitIntoWords(text)
    }
    return joinNumbers(this.phrases.split(text)).flatMap((phrase) =>
      phrase.trimEnd().length > this.maxChars
        ? this.splitIntoWords(phrase)
        : [phrase],
    )
  }

  /** 詞，標點與空白併入前一個詞，開頭的括號併入後一個詞。 */
  private splitIntoWords(text: string): readonly string[] {
    const units: string[] = []
    for (const { segment } of this.segmenter.segment(text)) {
      const last = units[units.length - 1]
      if (
        last !== undefined &&
        (ONLY_OPENING_BRACKET.test(last) ||
          (!HAS_LETTER_OR_NUMBER.test(segment) &&
            !OPENING_BRACKET.test(segment)))
      ) {
        units[units.length - 1] = last + segment
      } else {
        units.push(segment)
      }
    }
    return joinNumbers(units)
  }

  private cutAtLimit(unit: string): readonly string[] {
    const pieces: string[] = []
    let rest = unit
    while (rest.trimEnd().length > this.maxChars) {
      pieces.push(rest.slice(0, this.maxChars))
      rest = rest.slice(this.maxChars)
    }
    return [...pieces, rest]
  }
}

function joinNumbers(units: readonly string[]): readonly string[] {
  const joined: string[] = []
  for (const unit of units) {
    const last = joined[joined.length - 1]
    if (
      last !== undefined &&
      NUMBER_BEFORE_MARK.test(last) &&
      STARTS_WITH_NUMBER.test(unit)
    ) {
      joined[joined.length - 1] = last + unit
    } else {
      joined.push(unit)
    }
  }
  return joined
}
