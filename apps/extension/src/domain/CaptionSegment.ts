import type { CaptionSegmentData } from './captionTrack'
import { WordTiming } from './WordTiming'

function cleanText(text: string, joiner: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join(joiner)
}

/**
 * 字幕的一段（YouTube 的一個字幕事件）與它每個字的出現時間（R-01）。
 * 自動產生的字幕帶每個字的開始時間；沒有字時間的字幕（人工字幕）依字元位置，按段的長度等比例推算。
 */
export class CaptionSegment {
  /** 去掉前後空白與換行後的文字；字元位置都以它為準。 */
  readonly text: string
  readonly startMs: number
  readonly durationMs: number
  private readonly wordStarts: readonly WordTiming[]

  constructor(data: CaptionSegmentData, joiner: string) {
    this.startMs = data.startMs
    this.durationMs = data.durationMs
    const words = data.words ?? []
    const joined = words.map((word) => word.text).join('')
    if (words.length > 0 && joined === data.text) {
      const raw = data.text.replace(/\r?\n/g, (match) =>
        ' '.repeat(match.length),
      )
      const lead = raw.length - raw.trimStart().length
      this.text = raw.trim()
      const starts: Array<{ char: number; ms: number }> = []
      let consumed = 0
      for (const word of words) {
        const blanks = word.text.length - word.text.trimStart().length
        if (word.text.trim() !== '') {
          const char = consumed + blanks - lead
          if (char >= 0 && char < this.text.length) {
            starts.push({ char, ms: data.startMs + word.offsetMs })
          }
        }
        consumed += word.text.length
      }
      const endMs = data.startMs + data.durationMs
      this.wordStarts = starts.map(
        (start, order) =>
          new WordTiming(start.char, start.ms, starts[order + 1]?.ms ?? endMs),
      )
    } else {
      this.text = cleanText(data.text, joiner)
      this.wordStarts = []
    }
  }

  getText(): string {
    return this.text
  }

  /** 到下一段開始的間隔（毫秒）；下一段在這一段結束之前開始時為負值。 */
  gapTo(next: CaptionSegment): number {
    return next.startMs - this.endMs
  }

  get endMs(): number {
    return this.startMs + this.durationMs
  }

  get hasWordTimes(): boolean {
    return this.wordStarts.length > 0
  }

  /** 每個字的開始（字元位置與毫秒）。 */
  get words(): readonly WordTiming[] {
    return this.wordStarts
  }

  /** 位置 `charIndex` 的字出現的時間（毫秒）：有字時間時為所在字的開始，否則依字元位置等比例推算。 */
  timeAt(charIndex: number): number {
    if (this.wordStarts.length === 0) {
      return this.proportional(charIndex)
    }
    let found = this.wordStarts[0]
    if (found === undefined) {
      return this.proportional(charIndex)
    }
    for (const start of this.wordStarts) {
      if (start.char > charIndex) {
        break
      }
      found = start
    }
    return found.ms
  }

  /** 到位置 `charIndex`（不含）為止的文字說完的時間：有字時間時為下一個字的開始或段尾。 */
  endTimeAt(charIndex: number): number {
    if (this.wordStarts.length === 0) {
      return this.proportional(charIndex)
    }
    const next = this.wordStarts.find((start) => start.char >= charIndex)
    return next === undefined ? this.endMs : next.ms
  }

  private proportional(charIndex: number): number {
    const length = this.text.length
    if (length === 0) {
      return this.startMs
    }
    const clamped = Math.min(Math.max(charIndex, 0), length)
    return this.startMs + (this.durationMs * clamped) / length
  }
}
