/** 連續兩個以上的「>」或「＞」與它後面的空白。 */
const MARK = /[>＞]{2,}\s*/g

/** 換人說話的符號（箭頭）：只有一個時是一般的文字（20261230-233539/FR-014）。 */
export class SpeakerChangeMark {
  /** 去掉換人說話的符號。 */
  removeFrom(text: string): string {
    return text.replace(MARK, '')
  }

  /** 去掉符號後剩下的各段文字在 `text` 中的範圍：符號前後是不同人說的話，不能合併成一段（20261230-233539/FR-015）。 */
  rangesBetween(
    text: string,
  ): readonly { readonly from: number; readonly to: number }[] {
    const ranges: { from: number; to: number }[] = []
    let from = 0
    for (const mark of text.matchAll(MARK)) {
      ranges.push({ from, to: mark.index })
      from = mark.index + mark[0].length
    }
    ranges.push({ from, to: text.length })
    return ranges.filter((range) => range.from < range.to)
  }
}
