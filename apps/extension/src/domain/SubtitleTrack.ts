import { Language, SpeakerChangeMark } from 'core'
import { CaptionSegment } from './CaptionSegment'
import { CaptionSourceType } from './CaptionSourceType'
import type { DisplaySentence } from './DisplaySentence'
import type { CaptionSegmentData } from './captionTrack'
import { CaptionUnitSplitter, type CaptionUnit } from './captionUnits'
import type { JapanesePhraseSplitter } from './JapanesePhraseSplitter'
import { SentenceCutter } from './SentenceCutter'
import { endsSentence, sentenceEndsIn } from './sentenceEndings'
import { SubtitleSentence, type TrackTimeline } from './SubtitleSentence'
import type { WordTiming } from './WordTiming'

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

  /** 有每個字的時間（自動產生的字幕）。 */
  get hasWordTimes(): boolean {
    return this.placed.some(({ segment }) => segment.hasWordTimes)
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

/** 一份字幕軌：YouTube 提供的字幕段與它的語言，切成字幕句（R-01）。 */
export class SubtitleTrack {
  /** 切好的字幕句與顯示句；字幕的內容不會變，第一次用到時切好。 */
  private sentences: readonly SubtitleSentence[] | undefined
  private displays: readonly DisplaySentence[] | undefined
  /** 有人說話的顯示句，依時間排列。 */
  private spoken: readonly DisplaySentence[] | undefined

  constructor(
    private readonly segments: readonly CaptionSegmentData[],
    private readonly language: string,
    private readonly source: CaptionSourceType,
    private readonly phrases: JapanesePhraseSplitter,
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

  /** 全部的顯示句，依時間排列。 */
  displaySentences(): readonly DisplaySentence[] {
    this.displays ??= this.splitIntoSentences().flatMap((sentence, index) =>
      sentence.splitIntoDisplaySentences(this.language, index),
    )
    return this.displays
  }

  private spokenSentences(): readonly DisplaySentence[] {
    this.spoken ??= this.displaySentences().filter((sentence) =>
      sentence.isSpoken(),
    )
    return this.spoken
  }

  /** 依句末標點、換人說話的符號、段與段的間隔與說話的停頓切成字幕句，太長的再切短（20261230-233539/R-01）。 */
  splitIntoSentences(): readonly SubtitleSentence[] {
    this.sentences ??= this.cutSentences()
    return this.sentences
  }

  private cutSentences(): readonly SubtitleSentence[] {
    const joiner = new Language(this.language).isSpaceSeparated() ? ' ' : ''
    const segments = this.segments
      .map((data) => new CaptionSegment(data, joiner))
      .filter((segment) => segment.getText() !== '')
    const track = new JoinedTrack(segments, joiner)
    const segmentStarts = new Set(track.placed.map((p) => p.charStart))
    const cutter = new SentenceCutter(
      this.language,
      track.hasWordTimes,
      (index) => segmentStarts.has(index),
    )
    return this.unitsBySentence(track)
      .flatMap((units) => cutter.cutIntoSentences(units))
      .map((units) => new SubtitleSentence(track, units, cutter))
  }

  /** 句子的邊界：句末標點與超過 1 秒的間隔；整份沒有句末標點時再加上說話的停頓或分段處。 */
  private sentenceCuts(track: JoinedTrack): ReadonlySet<number> {
    const segmentEnds = new Set(
      track.placed.map((p) => p.charStart + p.segment.text.length),
    )
    const ends = sentenceEndsIn(track.text, (index) => segmentEnds.has(index))
    const cuts = new Set(ends)
    track.placed.forEach((current, order) => {
      const next = track.placed[order + 1]
      if (
        next !== undefined &&
        current.segment.gapTo(next.segment) > MAX_GAP_MS
      ) {
        cuts.add(next.charStart)
      }
    })
    if (ends.length === 0) {
      if (track.hasWordTimes) {
        this.cutAtPauses(track, cuts)
      } else {
        for (const placed of track.placed.slice(1)) {
          cuts.add(placed.charStart)
        }
      }
    }
    return cuts
  }

  /** 每個句子的單位；換人說話的符號不屬於任何句子，前後是不同的句子。 */
  private unitsBySentence(track: JoinedTrack): readonly CaptionUnit[][] {
    const cuts = [...this.sentenceCuts(track)].sort((a, b) => a - b)
    const splitter = new CaptionUnitSplitter(this.language, this.phrases)
    const sentences = new SpeakerChangeMark()
      .rangesBetween(track.text)
      .flatMap(({ from, to }) => {
        const bounds = [from, ...cuts.filter((c) => c > from && c < to), to]
        return bounds
          .slice(1)
          .map((end, order) =>
            this.unitsIn(track, bounds[order] ?? from, end, splitter),
          )
      })
      .filter((units) => units.length > 0)
    return withoutOverlap(sentences)
  }

  /** 人工字幕沒有句末標點的一段在原本的分段處分開，切詞時不把前後兩段的字併成一個詞；其他的不分開。 */
  private partsOf(
    track: JoinedTrack,
    from: number,
    to: number,
  ): readonly string[] {
    const sentence = track.text.slice(from, to)
    if (track.hasWordTimes || endsSentence(sentence)) {
      return [sentence]
    }
    const starts = track.placed
      .map((placed) => placed.charStart)
      .filter((start) => start > from && start < to)
    return [from, ...starts].map((start, order) =>
      track.text.slice(start, starts[order] ?? to),
    )
  }

  private unitsIn(
    track: JoinedTrack,
    from: number,
    to: number,
    splitter: CaptionUnitSplitter,
  ): CaptionUnit[] {
    const sentence = track.text.slice(from, to)
    const units: CaptionUnit[] = []
    let at = from + sentence.length - sentence.trimStart().length
    for (const raw of this.partsOf(
      track,
      at,
      from + sentence.trimEnd().length,
    ).flatMap((part) => splitter.split(part))) {
      const text = raw.trim()
      const start = at + raw.length - raw.trimStart().length
      at += raw.length
      if (text !== '') {
        units.push({
          from: start,
          to: at,
          text,
          words: splitter.countWords(text),
          startMs: track.timeAt(start),
          endMs: track.endAt(start + text.length),
        })
      }
    }
    return units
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

/** 每個單位說完的時間不晚於下一個單位的開始：自動產生的字幕標示的結束時間常和下一段重疊。 */
function withoutOverlap(
  sentences: readonly CaptionUnit[][],
): readonly CaptionUnit[][] {
  const starts = sentences.flat().map((unit) => unit.startMs)
  let order = 0
  return sentences.map((units) =>
    units.map((unit) => {
      order += 1
      const next = starts[order] ?? Infinity
      return next < unit.endMs
        ? { ...unit, endMs: Math.max(unit.startMs, next) }
        : unit
    }),
  )
}
