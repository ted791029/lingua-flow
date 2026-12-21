import { primaryLanguage } from '../domain/captionTrack'
import { segmentByIntl, type TextSegment } from '../domain/textSegment'

export { segmentByIntl }

/** 選取的範圍：第一個與最後一個詞在片段清單中的位置（含）。 */
export interface WordRange {
  readonly first: number
  readonly last: number
}

export function isJapanese(language: string): boolean {
  return primaryLanguage(language) === 'ja'
}

/**
 * 選取範圍對應的文字：點一下選一個詞，從一個詞拖曳到另一個詞時選取相連的詞，
 * 文字取自原文，保留中間的空白與標點。
 */
export function selectedText(
  segments: readonly TextSegment[],
  range: WordRange,
): string {
  return segments
    .slice(range.first, range.last + 1)
    .map((segment) => segment.text)
    .join('')
}
