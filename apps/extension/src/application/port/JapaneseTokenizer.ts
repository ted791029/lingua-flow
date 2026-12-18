import type { TextSegment } from '../../domain/textSegment'

/** 日文分詞的 port：把原文切成詞與詞之間的標點，詞尾變化已合併（R-12）。 */
export interface JapaneseTokenizer {
  segment(text: string): Promise<readonly TextSegment[]>
}
