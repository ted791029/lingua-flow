import type { Word } from 'core'
import type { TextSegment } from './textSegment'

/** 日文分詞的 port：把原文切成詞與詞之間的標點，詞尾變化已合併（R-12）。 */
export interface JapaneseTokenizer {
  segment(text: string): Promise<readonly TextSegment[]>
  /** 原文的詞（不含標點），帶詞形原形。 */
  tokenize(text: string): Promise<readonly Word[]>
  /** 原文的讀音（片假名）。 */
  readingOf(text: string): Promise<string>
}
