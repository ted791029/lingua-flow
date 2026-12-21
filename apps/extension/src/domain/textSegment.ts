/** 字幕原文的一個片段：詞，或詞與詞之間的空白與標點。所有片段依序接起來就是原文。 */
export interface TextSegment {
  readonly text: string
  /** 可以點選的詞；空白與標點為 false。 */
  readonly isWord: boolean
}

/** 含有文字（字母）：數字、標點與音樂符號等沒有文字的內容不能點選或停留開啟（20261218-234241/UI-02）。 */
export function hasLetter(text: string): boolean {
  return /\p{L}/u.test(text)
}

/** 非日文以 `Intl.Segmenter` 的單字粒度切詞（R-12）。 */
export function segmentByIntl(text: string, language: string): TextSegment[] {
  const segmenter = new Intl.Segmenter(language, { granularity: 'word' })
  return Array.from(segmenter.segment(text), (part) => ({
    text: part.segment,
    isWord: part.isWordLike === true && hasLetter(part.segment),
  }))
}
