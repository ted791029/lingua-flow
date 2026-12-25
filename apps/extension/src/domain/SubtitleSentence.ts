import { Language, Word } from 'core'
import { isSpaceSeparated, primaryLanguage } from './captionTrack'
import { DisplaySentence } from './DisplaySentence'
import type { JapaneseTokenizer } from './JapaneseTokenizer'
import { segmentByIntl, type TextSegment } from './textSegment'
import { WordTiming } from './WordTiming'

/** 字幕軌合併後的文字與時間（字元位置為整份字幕文字的位置）。 */
export interface TrackTimeline {
  readonly text: string
  timeAt(charIndex: number): number
  endAt(charIndex: number): number
  /** 位置 `charIndex` 所在的字開始的時間；字幕沒有每個字的時間時為 null。 */
  wordStartAt?(charIndex: number): number | null
}

/** 兩行合計的字數上限依字幕語言的主語言子標籤：每行 `ja` 13、`zh` 與 `ko` 16、其他 42。 */
export function charsPerLine(language: string): number {
  return new Language(language).charsPerLine()
}

/** 一句在畫面上的時間上限（毫秒）。 */
const MAX_DISPLAY_MS = 7000
/** 逗號、分號、冒號、破折號、頓號之後可以切開。 */
const PUNCTUATION_BREAKS = new Set([
  ',',
  ';',
  ':',
  '—',
  '–',
  '、',
  '，',
  '；',
  '：',
])
const CONNECTIVES = new Set([
  'and',
  'but',
  'or',
  'so',
  'because',
  'that',
  'which',
  'who',
  'when',
  'if',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'with',
  'from',
  'about',
])

/** 字幕句：以句末標點或說話停頓切出的完整句子（R-01）。 */
export class SubtitleSentence {
  readonly text: string
  readonly startMs: number
  readonly endMs: number
  private translation: string | null = null
  /** 切好的詞與標點；日文要等分詞完成才有。 */
  private segments: readonly TextSegment[] | null = null
  private segmenting: Promise<readonly TextSegment[]> | null = null

  constructor(
    private readonly timeline: TrackTimeline,
    /** 在整份字幕文字中的範圍（不含前後空白）。 */
    private readonly from: number,
    private readonly to: number,
  ) {
    this.text = timeline.text.slice(from, to)
    this.startMs = timeline.timeAt(from)
    this.endMs = timeline.endAt(to)
  }

  getOriginal(): string {
    return this.text
  }

  /** 母語翻譯：還沒有翻譯時為 null。 */
  getTranslation(): string | null {
    return this.translation
  }

  isTranslationReady(): boolean {
    return this.translation !== null
  }

  attachTranslation(translation: string): void {
    this.translation = translation
  }

  /** 原文的詞（不含空白與標點）：不以空白分隔的日文以分詞器切詞（帶原形），其餘依 `Intl.Segmenter` 切開（R-12）。 */
  async splitIntoWords(
    language: string,
    tokenizer: JapaneseTokenizer,
  ): Promise<Word[]> {
    if (primaryLanguage(language) === 'ja') {
      return [...(await tokenizer.tokenize(this.text))]
    }
    return segmentByIntl(this.text, language)
      .filter((segment) => segment.isWord)
      .map((segment) => new Word(segment.text))
  }

  /**
   * 原文的詞與詞之間的空白與標點，片段依序接起來就是原文。非日文立即切好；日文分詞完成前為 null。
   * 結果記下來，之後同一句不再重切。
   */
  readySegments(language: string): readonly TextSegment[] | null {
    if (this.segments === null && primaryLanguage(language) !== 'ja') {
      this.segments = segmentByIntl(this.text, language)
    }
    return this.segments
  }

  /** 切詞並記下結果；日文分詞失敗時視為沒有詞可以點選，仍顯示原文。 */
  splitIntoSegments(
    language: string,
    tokenizer: JapaneseTokenizer,
  ): Promise<readonly TextSegment[]> {
    this.segmenting ??= this.splitIntoWords(language, tokenizer).then(
      (words) => {
        // 依序在原文中找到每個詞，詞與詞之間剩下的是空白與標點
        const segments: TextSegment[] = []
        let at = 0
        for (const word of words) {
          const found = this.text.indexOf(word.getText(), at)
          if (found < 0) {
            continue
          }
          if (found > at) {
            segments.push({ text: this.text.slice(at, found), isWord: false })
          }
          segments.push({ text: word.getText(), isWord: true })
          at = found + word.getText().length
        }
        if (at < this.text.length) {
          segments.push({ text: this.text.slice(at), isWord: false })
        }
        this.segments = segments
        return segments
      },
      (): readonly TextSegment[] => {
        this.segments = [{ text: this.text, isWord: false }]
        return this.segments
      },
    )
    return this.segmenting
  }

  /** 依每行字數的兩行上限與 7 秒切成顯示句；沒超過就是一條。 */
  splitIntoDisplaySentences(
    language: string,
    sentenceIndex = 0,
  ): DisplaySentence[] {
    const maxChars = charsPerLine(language) * 2
    const spaced = isSpaceSeparated(language)
    const { text } = this.timeline
    const pieces: Array<{ from: number; to: number }> = []
    let position = this.from
    while (position < this.to) {
      const fits =
        this.to - position <= maxChars &&
        this.timeline.endAt(this.to) - this.timeline.timeAt(position) <=
          MAX_DISPLAY_MS
      if (fits) {
        pieces.push({ from: position, to: this.to })
        break
      }
      const limit = this.limitFrom(position, maxChars)
      let cut = this.cutPoint(position, limit, spaced, text, language)
      if (cut <= position) {
        cut = limit
      }
      pieces.push({ from: position, to: cut })
      position = cut
      while (position < this.to && /\s/.test(text[position] ?? '')) {
        position += 1
      }
    }
    return pieces.map((piece, index) => {
      const shown = text.slice(piece.from, piece.to).trimEnd()
      const ended = this.timeline.endAt(piece.from + shown.length)
      const next = pieces[index + 1]
      return new DisplaySentence(
        shown,
        this.timeline.timeAt(piece.from),
        // 最後一個字說完時消失；下一條先出現時也消失，兩條之間的空檔只留翻譯列
        next === undefined
          ? ended
          : Math.min(ended, this.timeline.timeAt(next.from)),
        sentenceIndex,
        language,
        this,
        piece.from - this.from,
        this.lastWordOf(shown, piece.from, language),
        (index) => this.timeline.timeAt(piece.from + index),
      )
    })
  }

  /** 顯示句 `shown`（從 `from` 開始）最後一個字的時間；字幕沒有每個字的時間時為 null。 */
  private lastWordOf(
    shown: string,
    from: number,
    language: string,
  ): WordTiming | null {
    const words = segmentByIntl(shown, language)
    let at = shown.length
    for (let index = words.length - 1; index >= 0; index -= 1) {
      const word = words[index]
      at -= word?.text.length ?? 0
      if (word?.isWord === true) {
        const startMs = this.timeline.wordStartAt?.(from + at) ?? null
        return startMs === null
          ? null
          : new WordTiming(
              at,
              startMs,
              this.timeline.endAt(from + at + word.text.length),
            )
      }
    }
    return null
  }

  /** 從 `position` 起字數與時間都不超過上限的最遠位置（不含）。 */
  private limitFrom(position: number, maxChars: number): number {
    let limit = Math.min(this.to, position + maxChars)
    while (
      limit > position + 1 &&
      this.timeline.endAt(limit) - this.timeline.timeAt(position) >
        MAX_DISPLAY_MS
    ) {
      limit -= 1
    }
    return limit
  }

  /** 不以空白分隔的語言：在不超過 `limit` 的最後一個詞界切開，不把一個詞切成兩半；沒有詞界時才取 `limit`。 */
  private wordBoundaryBefore(
    position: number,
    limit: number,
    language: string,
  ): number {
    let boundary = this.from
    let best = -1
    for (const segment of segmentByIntl(this.text, language)) {
      boundary += segment.text.length
      if (boundary > limit) {
        break
      }
      if (boundary > position) {
        best = boundary
      }
    }
    return best > position ? best : limit
  }

  /** 切點的優先序：標點之後 → 連接詞與介系詞之前 → 任一詞界；同一優先序取最接近上限者。 */
  private cutPoint(
    position: number,
    limit: number,
    spaced: boolean,
    text: string,
    language: string,
  ): number {
    for (let cut = limit; cut > position; cut -= 1) {
      if (PUNCTUATION_BREAKS.has(text[cut - 1] ?? '')) {
        return cut
      }
    }
    if (!spaced) {
      return this.wordBoundaryBefore(position, limit, language)
    }
    for (let cut = limit; cut > position; cut -= 1) {
      if (cut < text.length && text[cut - 1] === ' ') {
        const word = /^[A-Za-z]+/.exec(text.slice(cut))?.[0]
        if (word !== undefined && CONNECTIVES.has(word.toLowerCase())) {
          return cut - 1
        }
      }
    }
    if (limit < this.to && /\s/.test(text[limit] ?? '')) {
      return limit
    }
    for (let cut = limit; cut > position; cut -= 1) {
      if (text[cut - 1] === ' ') {
        return cut - 1
      }
    }
    return limit
  }
}
