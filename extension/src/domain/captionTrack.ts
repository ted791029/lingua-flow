/** 字幕的一段（YouTube 的一個字幕事件）。 */
export interface CaptionSegment {
  readonly startMs: number
  readonly durationMs: number
  readonly text: string
}

/** 合併斷句後的字幕句：在第一段開始到最後一段結束之間持續顯示。 */
export interface CaptionSentence {
  readonly startMs: number
  readonly endMs: number
  readonly text: string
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
  return tag.split(/[-_]/)[0].toLowerCase()
}

export function isSameLanguage(a: string, b: string): boolean {
  return primaryLanguage(a) === primaryLanguage(b)
}

/** 不以空白分隔單字的語言：日文、中文、泰文、寮文、高棉文、緬甸文。 */
const UNSPACED_LANGUAGES: ReadonlySet<string> = new Set([
  'ja',
  'zh',
  'th',
  'lo',
  'km',
  'my',
])

export function isSpaceSeparated(language: string): boolean {
  return !UNSPACED_LANGUAGES.has(primaryLanguage(language))
}

/** 位置（毫秒）所在的句子；兩句時間重疊時取較晚開始的一句，不在任何句子內時回傳 undefined。 */
export function sentenceAt(
  sentences: readonly CaptionSentence[],
  positionMs: number,
): { readonly index: number; readonly sentence: CaptionSentence } | undefined {
  let low = 0
  let high = sentences.length - 1
  let last = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (sentences[middle].startMs <= positionMs) {
      last = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  // 較晚開始的句子可能比較早開始的先結束，往前找仍涵蓋這個位置的句子
  for (
    let index = last;
    index >= 0 && index > last - OVERLAP_LOOKBACK;
    index -= 1
  ) {
    if (positionMs < sentences[index].endMs) {
      return { index, sentence: sentences[index] }
    }
  }
  return undefined
}

/** 找句子時最多往前看的句數（時間重疊的句子很少）。 */
const OVERLAP_LOOKBACK = 8
