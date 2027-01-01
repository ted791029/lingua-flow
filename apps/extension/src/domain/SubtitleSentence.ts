import { Language, Word } from 'core'
import type { CaptionUnit } from './captionUnits'
import { DisplaySentence } from './DisplaySentence'
import type { JapaneseTokenizer } from './JapaneseTokenizer'
import { MAX_DISPLAY_MS, type SentenceCutter } from './SentenceCutter'
import { segmentByIntl, type TextSegment } from './textSegment'
import { TranslationUnit } from './TranslationUnit'
import { WordTiming } from './WordTiming'

/** 字幕軌合併後的文字與時間（字元位置為整份字幕文字的位置）。 */
export interface TrackTimeline {
  readonly text: string
  timeAt(charIndex: number): number
  endAt(charIndex: number): number
  /** 位置 `charIndex` 所在的字開始的時間；字幕沒有每個字的時間時為 null。 */
  wordStartAt?(charIndex: number): number | null
}

/** 字幕句：以句末標點或說話停頓切出的句子，太長時是切短後的一段（20261230-233539/R-01）。 */
export class SubtitleSentence {
  readonly text: string
  readonly startMs: number
  readonly endMs: number
  /** 在整份字幕文字中的開始位置。 */
  private readonly from: number
  /** 切好的詞與標點；日文要等分詞完成才有。 */
  private segments: readonly TextSegment[] | null = null
  private segmenting: Promise<readonly TextSegment[]> | null = null

  constructor(
    private readonly timeline: TrackTimeline,
    /** 這句的內容，依序相連，至少一個。 */
    private readonly units: readonly CaptionUnit[],
    private readonly cutter: SentenceCutter,
  ) {
    const { from, to } = rangeOf(units)
    this.from = from
    this.text = timeline.text.slice(from, to)
    this.startMs = timeline.timeAt(from)
    this.endMs = timeline.endAt(to)
  }

  getOriginal(): string {
    return this.text
  }

  /** 原文的詞（不含空白與標點）：不以空白分隔的日文以分詞器切詞（帶原形），其餘依 `Intl.Segmenter` 切開（R-12）。 */
  async splitIntoWords(
    language: string,
    tokenizer: JapaneseTokenizer,
  ): Promise<Word[]> {
    if (isJapanese(language)) {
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
    if (this.segments === null && !isJapanese(language)) {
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

  /** 切成最多兩行、最多 7 秒的顯示句，沒超過就是一條；每條附上它的翻譯單位（20261230-233539/R-03）。 */
  splitIntoDisplaySentences(
    language: string,
    sentenceIndex = 0,
  ): DisplaySentence[] {
    const pieces = this.cutter.cutIntoDisplays(this.units)
    const ranges = pieces.map(rangeOf)
    const shared = this.cutter.translatesSeparately(pieces)
      ? null
      : new TranslationUnit(
          this.text,
          ranges.length > 1
            ? ranges.map(({ from, to }) => this.timeline.text.slice(from, to))
            : [],
        )
    return ranges.map(({ from, to }, index) => {
      const shown = this.timeline.text.slice(from, to)
      const startMs = this.timeline.timeAt(from)
      const next = ranges[index + 1]
      return new DisplaySentence(
        shown,
        startMs,
        // 最後一個字說完時消失；下一條先出現或滿 7 秒時也消失，兩條之間的空檔只留翻譯列
        Math.min(
          this.timeline.endAt(to),
          startMs + MAX_DISPLAY_MS,
          next === undefined ? Infinity : this.timeline.timeAt(next.from),
        ),
        sentenceIndex,
        language,
        this,
        shared ?? new TranslationUnit(shown),
        from - this.from,
        this.lastWordOf(shown, from, language),
        (index) => this.timeline.timeAt(from + index),
        shared === null ? 0 : index,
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
}

/** 相連的單位在整份字幕文字中的範圍，不含後面的空白。 */
function rangeOf(units: readonly CaptionUnit[]): {
  readonly from: number
  readonly to: number
} {
  const last = units[units.length - 1]
  return {
    from: units[0]?.from ?? 0,
    to: last === undefined ? 0 : last.from + last.text.length,
  }
}

/** 日文要以分詞器切詞，其他語言由瀏覽器切詞。 */
function isJapanese(language: string): boolean {
  return new Language(language).getCode() === 'ja'
}
