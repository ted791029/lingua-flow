/** 字幕原文的一個片段：詞，或詞與詞之間的空白與標點。所有片段依序接起來就是原文。 */
export interface TextSegment {
  readonly text: string
  /** 可以點選的詞；空白與標點為 false。 */
  readonly isWord: boolean
}
