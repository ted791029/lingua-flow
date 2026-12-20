/** 一種語言在一天內累計的學習時間（只留統計需要的欄位）。 */
export interface StudyTimeEntry {
  /** 語言的主語言子標籤，例如 `en`。 */
  readonly language: string
  /** 觀看當天的當地日期，`YYYY-MM-DD`。 */
  readonly localDate: string
  /** 計入的長度（毫秒，未四捨五入）。 */
  readonly durationMs: number
}

/** 毫秒四捨五入到分鐘，滿 30 秒進位。 */
export function minutesOf(durationMs: number): number {
  return Math.floor((durationMs + 30_000) / 60_000)
}

/** 全部計入的學習時間：先加總、再四捨五入到分鐘，不受查看的期間影響。 */
export class StudyTimeHistory {
  constructor(private readonly records: readonly StudyTimeEntry[]) {}

  /** 一種語言全部紀錄的分鐘數（先加總再四捨五入）。 */
  totalMinutes(language: string): number {
    return minutesOf(
      this.records
        .filter((record) => record.language === language)
        .reduce((sum, record) => sum + record.durationMs, 0),
    )
  }
}
