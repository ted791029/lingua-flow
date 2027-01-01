import { Language } from 'core'
import { CaptionSourceType } from './CaptionSourceType'

/** 自動產生字幕一個字的開始時間：相對於所屬字幕段的開始（`tOffsetMs`），文字可含前導空白（R-01）。 */
export interface WordTimingData {
  readonly text: string
  readonly offsetMs: number
}

/** 字幕的一段（YouTube 的一個字幕事件）；自動產生的字幕帶每個字的時間。 */
export interface CaptionSegmentData {
  readonly startMs: number
  readonly durationMs: number
  readonly text: string
  readonly words?: readonly WordTimingData[]
}

/** YouTube 播放器目前選擇的字幕軌。 */
export interface CaptionTrackRef {
  readonly language: string
  /** `asr` 為自動產生的字幕。 */
  readonly kind?: string
  /** 自動翻譯成的語言；有值時顯示的字幕語言是它。 */
  readonly translationLanguage?: string
}

export function trackKeyOf(track: CaptionTrackRef): string {
  return `${track.language}|${track.kind ?? ''}|${track.translationLanguage ?? ''}`
}

/** 字幕實際顯示的語言：自動翻譯的字幕是翻譯後的語言。 */
export function displayLanguageOf(track: CaptionTrackRef): string {
  return track.translationLanguage ?? track.language
}

/** 語言標籤的主語言子標籤（小寫）；`en-US`、`en-GB` 為 `en`，`zh-Hant` 為 `zh`（R-04）。 */
export function primaryLanguage(tag: string): string {
  return new Language(tag).getCode()
}

export function isSameLanguage(a: string, b: string): boolean {
  return new Language(a).isSameAs(new Language(b))
}

/** 不以空白分隔單字的語言：日文、中文、泰文、寮文、高棉文、緬甸文。 */
export function isSpaceSeparated(language: string): boolean {
  return new Language(language).isSpaceSeparated()
}

/** 每行的字數上限依字幕語言的主語言子標籤：`ja` 13、`zh` 與 `ko` 16、其他 42。 */
export function charsPerLine(language: string): number {
  return new Language(language).charsPerLine()
}

/** 字幕軌的來源：自動翻譯的字幕、YouTube 自動產生的字幕（`asr`），或人工字幕。 */
export function sourceTypeOf(track: CaptionTrackRef): CaptionSourceType {
  if (track.translationLanguage !== undefined) {
    return CaptionSourceType.AUTO_TRANSLATED
  }
  return track.kind === 'asr'
    ? CaptionSourceType.AUTO_GENERATED
    : CaptionSourceType.MANUAL
}

/** 開始時間不晚於 `positionMs` 的最後一句的順序；還沒有任何一句開始時為 -1。 */
export function lastStartedBy(
  sentences: readonly { readonly startMs: number }[],
  positionMs: number,
): number {
  let low = 0
  let high = sentences.length - 1
  let last = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if ((sentences[middle]?.startMs ?? Infinity) <= positionMs) {
      last = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return last
}

/** 位置（毫秒）所在的句子；兩句時間重疊時取較晚開始的一句，不在任何句子內時回傳 undefined。 */
export function sentenceAt<
  T extends { readonly startMs: number; readonly endMs: number },
>(
  sentences: readonly T[],
  positionMs: number,
): { readonly index: number; readonly sentence: T } | undefined {
  const last = lastStartedBy(sentences, positionMs)
  // 較晚開始的句子可能比較早開始的先結束，往前找仍涵蓋這個位置的句子
  for (
    let index = last;
    index >= 0 && index > last - OVERLAP_LOOKBACK;
    index -= 1
  ) {
    const sentence = sentences[index]
    if (sentence !== undefined && positionMs < sentence.endMs) {
      return { index, sentence }
    }
  }
  return undefined
}

/** 找句子時最多往前看的句數（時間重疊的句子很少）。 */
const OVERLAP_LOOKBACK = 8
