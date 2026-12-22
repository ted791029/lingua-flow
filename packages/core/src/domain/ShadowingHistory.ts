import { dateText, type StatisticsPeriod } from './StatisticsPeriod'

/** 一種語言在一天內的跟讀句數（只留統計需要的欄位）。 */
export interface ShadowingEntry {
  /** 語言的主語言子標籤，例如 `en`。 */
  readonly language: string
  /** 跟讀當天的當地日期，`YYYY-MM-DD`。 */
  readonly localDate: string
  readonly count: number
}

/** 跟讀句數的唯讀查詢：依語言計數全部紀錄、依期間計數。 */
export class ShadowingHistory {
  constructor(private readonly records: readonly ShadowingEntry[]) {}

  /** 一種語言全部紀錄的句數，不受查看的期間影響。 */
  totalCount(language: string): number {
    return this.sum(
      this.records.filter((record) => record.language === language),
    )
  }

  /** 一種語言在期間內的句數。 */
  countIn(period: StatisticsPeriod, language: string): number {
    const from = dateText(period.getStartDate())
    const to = dateText(period.getEndDate())
    return this.sum(
      this.records.filter(
        (record) =>
          record.language === language &&
          from <= record.localDate &&
          record.localDate <= to,
      ),
    )
  }

  private sum(records: readonly ShadowingEntry[]): number {
    return records.reduce((total, record) => total + record.count, 0)
  }
}
