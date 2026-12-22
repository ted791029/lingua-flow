/** 原文中一段沒辨識到的範圍（字元位置，不含 `end`）。 */
export interface CharRange {
  readonly start: number
  readonly end: number
}

/** 對答案的比對：回傳每一條原文中沒辨識到的詞的範圍（定義在 domain，由 AnswerComparison 實作）。 */
export interface AnswerComparer {
  unrecognizedWords(
    originals: readonly string[],
    heardText: string,
    language: string,
  ): Promise<CharRange[][]>
}
