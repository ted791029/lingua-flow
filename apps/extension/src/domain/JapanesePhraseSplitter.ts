/** 日文詞組（文節，例如「レストランで」）的切分；詞組的邊界一定也是詞的邊界（20261230-233539/R-02）。 */
export interface JapanesePhraseSplitter {
  /** 依序切成詞組，全部接起來就是原文。 */
  split(text: string): readonly string[]
}
