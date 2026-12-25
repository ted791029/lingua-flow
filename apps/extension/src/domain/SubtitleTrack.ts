import { Language } from 'core'
import { CaptionSegment } from './CaptionSegment'
import { CaptionSourceType } from './CaptionSourceType'
import type { DisplaySentence } from './DisplaySentence'
import type { CaptionSegmentData } from './captionTrack'
import { SubtitleSentence, type TrackTimeline } from './SubtitleSentence'
import type { WordTiming } from './WordTiming'

/** 句末標點：句號、問號、驚嘆號與刪節號，含全形與半形（FR-007）。 */
const ENDINGS = new Set(['.', '?', '!', '…', '。', '．', '？', '！'])
/** 全形的句末標點後一定切開；半形的要後接空白、引號或段尾。 */
const ALWAYS_BREAK = new Set(['。', '．', '？', '！'])
const CLOSERS = new Set(['"', "'", '”', '’', ')', ']', '）', '」', '』'])
/** 句點前是這些縮寫時不切（不分大小寫）。 */
const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'st',
  'vs',
  'etc',
  'e.g',
  'i.e',
  'a.m',
  'p.m',
  'u.s',
  'no',
])
/** 相鄰兩段間隔超過這個毫秒數時切開。 */
const MAX_GAP_MS = 1000
/** 沒有標點的自動產生字幕：兩個字開始時間的差扣除前一個字的估計長度後達這個毫秒數時切開。 */
const PAUSE_MS = 500
/** 前一個字的估計長度：每個字元 60 毫秒。 */
const MS_PER_CHAR = 60

interface Placed {
  readonly segment: CaptionSegment
  readonly charStart: number
}

/** 整份字幕合併成一段文字，字元位置與時間的對應。 */
class JoinedTrack implements TrackTimeline {
  readonly text: string
  readonly placed: readonly Placed[]

  constructor(segments: readonly CaptionSegment[], joiner: string) {
    const placed: Placed[] = []
    let text = ''
    for (const segment of segments) {
      if (placed.length > 0) {
        text += joiner
      }
      placed.push({ segment, charStart: text.length })
      text += segment.text
    }
    this.text = text
    this.placed = placed
  }

  timeAt(charIndex: number): number {
    const index = this.lastAtOrBefore(charIndex)
    if (index < 0) {
      return this.placed[0]?.segment.startMs ?? 0
    }
    const current = this.placed[index]
    if (current === undefined) {
      return 0
    }
    const { segment, charStart } = current
    const local = charIndex - charStart
    if (local >= segment.text.length) {
      const next = this.placed[index + 1]
      return next === undefined ? segment.endMs : next.segment.startMs
    }
    return segment.timeAt(local)
  }

  wordStartAt(charIndex: number): number | null {
    const current = this.placed[this.lastAtOrBefore(charIndex)]
    return current?.segment.hasWordTimes === true
      ? current.segment.timeAt(charIndex - current.charStart)
      : null
  }

  endAt(charIndex: number): number {
    const index = this.lastAtOrBefore(charIndex - 1)
    if (index < 0) {
      return this.placed[0]?.segment.startMs ?? 0
    }
    const current = this.placed[index]
    if (current === undefined) {
      return 0
    }
    const { segment, charStart } = current
    return segment.endTimeAt(
      Math.min(charIndex - charStart, segment.text.length),
    )
  }

  /** 開始位置不超過 `charIndex` 的最後一段；沒有時為 -1。 */
  private lastAtOrBefore(charIndex: number): number {
    let low = 0
    let high = this.placed.length - 1
    let found = -1
    while (low <= high) {
      const middle = (low + high) >> 1
      if ((this.placed[middle]?.charStart ?? Infinity) <= charIndex) {
        found = middle
        low = middle + 1
      } else {
        high = middle - 1
      }
    }
    return found
  }
}

/** 句點是否為縮寫、姓名縮寫或小數點，不是句末。 */
function isAbbreviation(text: string, dot: number): boolean {
  const before = /[A-Za-z]+(?:\.[A-Za-z]+)*$/.exec(text.slice(0, dot))?.[0]
  if (before === undefined) {
    return /\d/.test(text[dot - 1] ?? '') && /\d/.test(text[dot + 1] ?? '')
  }
  return ABBREVIATIONS.has(before.toLowerCase()) || /^[A-Z]$/.test(before)
}

/** 一份字幕軌：YouTube 提供的字幕段與它的語言，切成字幕句（R-01）。 */
export class SubtitleTrack {
  /** 有人說話的顯示句，依時間排列；第一次用到時切好。 */
  private spoken: readonly DisplaySentence[] | undefined

  constructor(
    private readonly segments: readonly CaptionSegmentData[],
    private readonly language: string,
    private readonly source: CaptionSourceType = CaptionSourceType.MANUAL,
  ) {}

  getLanguage(): string {
    return this.language
  }

  /** 字幕軌有沒有任何文字（去掉空白與換行後）。 */
  hasContent(): boolean {
    return this.segments.some((segment) => segment.text.trim() !== '')
  }

  /** 是否為 YouTube 自動翻譯的字幕。 */
  isAutoTranslated(): boolean {
    return this.source === CaptionSourceType.AUTO_TRANSLATED
  }

  /** `positionMs` 時正在顯示或剛說完的一條；還沒播到第一條或沒有任何一條時沒有。 */
  sentenceAt(positionMs: number): DisplaySentence | undefined {
    return this.spokenSentences().findLast(
      (sentence) => sentence.startTime() <= positionMs,
    )
  }

  /** 排在它前面最近的一條。 */
  sentenceBefore(sentence: DisplaySentence): DisplaySentence | undefined {
    return this.spokenSentences().findLast(
      (other) => other.startTime() < sentence.startTime(),
    )
  }

  /** 排在它後面最近的一條。 */
  sentenceAfter(sentence: DisplaySentence): DisplaySentence | undefined {
    return this.spokenSentences().find(
      (other) => other.startTime() > sentence.startTime(),
    )
  }

  firstSentence(): DisplaySentence | undefined {
    return this.spokenSentences()[0]
  }

  private spokenSentences(): readonly DisplaySentence[] {
    this.spoken ??= this.splitIntoSentences()
      .flatMap((sentence, index) =>
        sentence.splitIntoDisplaySentences(this.language, index),
      )
      .filter((sentence) => sentence.isSpoken())
    return this.spoken
  }

  /** 依句末標點、縮寫、段與段的間隔與說話的停頓切成字幕句。 */
  splitIntoSentences(): SubtitleSentence[] {
    const joiner = new Language(this.language).isSpaceSeparated() ? ' ' : ''
    const segments = this.segments
      .map((data) => new CaptionSegment(data, joiner))
      .filter((segment) => segment.getText() !== '')
    const track = new JoinedTrack(segments, joiner)
    const { text } = track
    const cuts = new Set<number>()
    const segmentEnds = new Set(
      track.placed.map((p) => p.charStart + p.segment.text.length),
    )

    let punctuated = false
    for (let index = 0; index < text.length; index += 1) {
      if (!ENDINGS.has(text[index] ?? '')) {
        continue
      }
      let end = index + 1
      while (
        end < text.length &&
        (ENDINGS.has(text[end] ?? '') || CLOSERS.has(text[end] ?? ''))
      ) {
        end += 1
      }
      punctuated = true
      const next = text[end] ?? ''
      const breaks =
        end >= text.length ||
        segmentEnds.has(end) ||
        ALWAYS_BREAK.has(text[index] ?? '') ||
        /\s/.test(next)
      if (
        breaks &&
        !(
          end === index + 1 &&
          text[index] === '.' &&
          isAbbreviation(text, index)
        )
      ) {
        cuts.add(end)
      }
      index = end - 1
    }

    track.placed.forEach((current, order) => {
      const next = track.placed[order + 1]
      if (
        next !== undefined &&
        current.segment.gapTo(next.segment) > MAX_GAP_MS
      ) {
        cuts.add(next.charStart)
      }
    })

    if (!punctuated) {
      const timed = track.placed.some((p) => p.segment.hasWordTimes)
      if (timed) {
        this.cutAtPauses(track, cuts)
      } else {
        for (const placed of track.placed.slice(1)) {
          cuts.add(placed.charStart)
        }
      }
    }

    const bounds = [0, ...[...cuts].sort((a, b) => a - b), text.length]
    const sentences: SubtitleSentence[] = []
    for (let order = 0; order + 1 < bounds.length; order += 1) {
      let from = bounds[order] ?? 0
      let to = bounds[order + 1] ?? text.length
      while (from < to && /\s/.test(text[from] ?? '')) {
        from += 1
      }
      while (to > from && /\s/.test(text[to - 1] ?? '')) {
        to -= 1
      }
      if (to > from) {
        sentences.push(new SubtitleSentence(track, from, to))
      }
    }
    return sentences
  }

  /** 自動產生的字幕沒有標點時，在說話的停頓切開。 */
  private cutAtPauses(track: JoinedTrack, cuts: Set<number>): void {
    const words = track.placed.flatMap(({ segment, charStart }) =>
      segment.words.map((word: WordTiming, order) => {
        const nextChar = segment.words[order + 1]?.char ?? segment.text.length
        return {
          char: charStart + word.char,
          ms: word.ms,
          length: segment.text.slice(word.char, nextChar).trim().length,
        }
      }),
    )
    for (let order = 1; order < words.length; order += 1) {
      const previous = words[order - 1]
      const current = words[order]
      if (previous === undefined || current === undefined) {
        continue
      }
      const gap = current.ms - (previous.ms + previous.length * MS_PER_CHAR)
      if (gap >= PAUSE_MS) {
        cuts.add(current.char)
      }
    }
  }
}
