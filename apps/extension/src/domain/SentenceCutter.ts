import type { CaptionUnit } from './captionUnits'
import { charsPerLine, primaryLanguage } from './captionTrack'
import { endsSentence, isAbbreviation } from './sentenceEndings'

/** 一條在畫面上的時間上限（毫秒）。 */
export const MAX_DISPLAY_MS = 7000
/** 一條在畫面上的最短時間（毫秒）：其他位置可切時不留下更短的一條（20261230-233539/FR-006）。 */
const MIN_DISPLAY_MS = 830
/** 說話停頓這麼久以上（毫秒）可以切開。 */
const PAUSE_MS = 500
/** 一個字元的估計說話時間（毫秒）。 */
const MS_PER_CHAR = 60
const CJK_MS_PER_CHAR = 120
const CJK_CODES = new Set(['ja', 'zh', 'ko'])
/** 有句末標點的字幕句最多幾條，超過時再切短；其他的與切短後的最多兩條（20261230-233539/FR-003、FR-004）。 */
const MAX_DISPLAYS_WITH_ENDING = 4
const MAX_DISPLAYS = 2

const AFTER_PUNCTUATION = /[.?!。？！…,;:、，；：،؛—–]["'”’)\]）」』]*$/
const AFTER_COMMA = /[,;，；]["'”’)\]]*$/
/** 前面可以切開的英文連接詞與介系詞。 */
const CONNECTIVES = new Set(
  (
    'and but or so because although if when while then which who that where ' +
    'to of in on at for with from about into after before'
  ).split(' '),
)
/** 後面不能停下的英文字：意思還沒說完。 */
const UNFINISHED_WORDS = new Set(
  (
    'a an the my your his her its our their to of in on at for with from about into ' +
    'and but or so because although if when while that which who where then ' +
    'i you he she we they is are was were am can will would could should ' +
    "don't didn't can't i'm you're he's she's it's we're they're i've very really"
  ).split(' '),
)

/** 切點的種類，數字小的優先（20261230-233539/FR-005）。 */
enum CutKind {
  SEGMENT_START,
  PUNCTUATION,
  PAUSE,
  CONNECTIVE,
  WORD,
}

/** 依固定的規則選擇切開的位置：把過長的內容切成字幕句，把字幕句切成顯示句（20261230-233539/R-01）。 */
export class SentenceCutter {
  private readonly english: boolean
  private readonly maxChars: number
  private readonly msPerChar: number

  constructor(
    language: string,
    /** 字幕有每個字的時間；沒有時（人工字幕）停頓以前一個單位說完的時間計算。 */
    private readonly timed: boolean,
    /** 位置是否為原本字幕段的開頭。 */
    private readonly isSegmentStart: (index: number) => boolean,
  ) {
    const code = primaryLanguage(language)
    this.english = code === 'en'
    this.maxChars = charsPerLine(language) * 2
    this.msPerChar = CJK_CODES.has(code) ? CJK_MS_PER_CHAR : MS_PER_CHAR
  }

  /** 太長的內容切成多個字幕句：有句末標點的在四條以內時不切，切開後每個最多兩條。 */
  cutIntoSentences(units: readonly CaptionUnit[]): (readonly CaptionUnit[])[] {
    const ended = endsSentence(units.map((unit) => unit.text).join(''))
    return this.cutUntil(
      units,
      ended ? MAX_DISPLAYS_WITH_ENDING : MAX_DISPLAYS,
      !this.timed && !ended,
    )
  }

  /** 切成每條最多兩行、最多 7 秒的顯示句；沒超過就是一條。 */
  cutIntoDisplays(units: readonly CaptionUnit[]): (readonly CaptionUnit[])[] {
    if (units.length < 2 || this.fits(units)) {
      return [units]
    }
    const cut = this.bestCut(units, false)
    return [
      ...this.cutIntoDisplays(units.slice(0, cut)),
      ...this.cutIntoDisplays(units.slice(cut)),
    ]
  }

  /** 各條是否各有自己的翻譯：英文，而且每個切點都在逗號或分號之後（20261230-233539/FR-009）。 */
  translatesSeparately(displays: readonly (readonly CaptionUnit[])[]): boolean {
    return (
      this.english &&
      displays.length > 1 &&
      displays
        .slice(0, -1)
        .every((units) => AFTER_COMMA.test(units[units.length - 1]?.text ?? ''))
    )
  }

  private cutUntil(
    units: readonly CaptionUnit[],
    limit: number,
    atSegments: boolean,
  ): (readonly CaptionUnit[])[] {
    if (units.length < 2 || this.cutIntoDisplays(units).length <= limit) {
      return [units]
    }
    const cut = this.bestCut(units, atSegments)
    return [
      ...this.cutUntil(units.slice(0, cut), MAX_DISPLAYS, atSegments),
      ...this.cutUntil(units.slice(cut), MAX_DISPLAYS, atSegments),
    ]
  }

  private fits(units: readonly CaptionUnit[]): boolean {
    const [first] = units
    const last = units[units.length - 1]
    return (
      first === undefined ||
      last === undefined ||
      (last.endMs - first.startMs <= MAX_DISPLAY_MS &&
        last.from + last.text.length - first.from <= this.maxChars)
    )
  }

  /** 依序比較：不留下太短的一條、切點的種類、不停在意思沒說完的字後面、前後長度較平均；相同時取前面的。 */
  private bestCut(units: readonly CaptionUnit[], atSegments: boolean): number {
    const [first] = units
    const last = units[units.length - 1]
    if (first === undefined || last === undefined) {
      return 1
    }
    const totalWords = units.reduce((sum, unit) => sum + unit.words, 0)
    let words = 0
    let best = 1
    let bestRank: readonly number[] | undefined
    units.forEach((next, index) => {
      const previous = units[index - 1]
      if (previous === undefined) {
        return
      }
      words += previous.words
      const tooShort =
        words <= 1 ||
        totalWords - words <= 1 ||
        previous.endMs - first.startMs < MIN_DISPLAY_MS ||
        last.endMs - next.startMs < MIN_DISPLAY_MS
      const kind =
        atSegments && this.isSegmentStart(next.from)
          ? CutKind.SEGMENT_START
          : this.kindBetween(previous, next)
      const unfinished =
        (kind === CutKind.CONNECTIVE || kind === CutKind.WORD) &&
        this.isUnfinishedAfter(previous)
      const rank = [
        tooShort ? 1 : 0,
        kind,
        unfinished ? 1 : 0,
        -Math.min(next.from - first.from, last.to - next.from),
      ]
      if (bestRank === undefined || isBefore(rank, bestRank)) {
        bestRank = rank
        best = index
      }
    })
    return best
  }

  private kindBetween(previous: CaptionUnit, next: CaptionUnit): CutKind {
    if (
      AFTER_PUNCTUATION.test(previous.text) &&
      !(
        previous.text.endsWith('.') &&
        isAbbreviation(
          `${previous.text} ${next.text}`,
          previous.text.length - 1,
        )
      )
    ) {
      return CutKind.PUNCTUATION
    }
    const spokenUntil = this.timed
      ? previous.startMs + previous.text.length * this.msPerChar
      : previous.endMs
    if (
      next.startMs - spokenUntil >= PAUSE_MS &&
      !this.isUnfinishedAfter(previous)
    ) {
      return CutKind.PAUSE
    }
    return this.english && CONNECTIVES.has(next.text.toLowerCase())
      ? CutKind.CONNECTIVE
      : CutKind.WORD
  }

  /** 停在這個字後面時意思還沒說完，例如 I、and、to；只有英文判斷。 */
  private isUnfinishedAfter(unit: CaptionUnit): boolean {
    return (
      this.english &&
      UNFINISHED_WORDS.has(unit.text.toLowerCase().replace(/’/g, "'"))
    )
  }
}

function isBefore(rank: readonly number[], other: readonly number[]): boolean {
  const index = rank.findIndex((value, at) => value !== other[at])
  return index >= 0 && (rank[index] ?? 0) < (other[index] ?? 0)
}
