/** 一句計入的跟讀紀錄：不含原文與辨識到的文字（20261221-205519/R-07）。 */
export interface ShadowingRecord {
  readonly id: string
  /** 跟讀的字幕語言的主要語言子標籤。 */
  readonly language: string
  /** 按「對答案」時電腦的當地日期，`YYYY-MM-DD`。 */
  readonly date: string
}
