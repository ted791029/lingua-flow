import type { PeriodUnit } from './PeriodUnit'
import { minutesOf, type StudyTimeEntry } from './StudyTimeHistory'

/** 當地日期的 `YYYY-MM-DD`。 */
export function dateText(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 當天正午，避開夏令時間造成的日期位移。 */
function noon(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
}

/** 統計期間：一種單位與期間的第一天；一週從星期一開始。 */
export class StatisticsPeriod {
  private readonly unit: PeriodUnit
  private readonly startDate: Date

  /** 包含 `day` 這一天的期間。 */
  constructor(unit: PeriodUnit, day: Date) {
    this.unit = unit
    this.startDate = StatisticsPeriod.startOf(unit, day)
  }

  private static startOf(unit: PeriodUnit, day: Date): Date {
    if (unit === 'day') {
      return noon(day)
    }
    if (unit === 'week') {
      const offset = (day.getDay() + 6) % 7
      return noon(
        new Date(day.getFullYear(), day.getMonth(), day.getDate() - offset),
      )
    }
    return noon(new Date(day.getFullYear(), day.getMonth(), 1))
  }

  getUnit(): PeriodUnit {
    return this.unit
  }

  getStartDate(): Date {
    return this.startDate
  }

  /** 期間的最後一天。 */
  getEndDate(): Date {
    const start = this.startDate
    if (this.unit === 'day') {
      return start
    }
    if (this.unit === 'week') {
      return noon(
        new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6),
      )
    }
    return noon(new Date(start.getFullYear(), start.getMonth() + 1, 0))
  }

  /** 前一個期間。 */
  previous(): StatisticsPeriod {
    return this.shifted(-1)
  }

  /** 後一個期間。 */
  next(): StatisticsPeriod {
    return this.shifted(1)
  }

  private shifted(direction: -1 | 1): StatisticsPeriod {
    const start = this.startDate
    const moved =
      this.unit === 'day'
        ? new Date(
            start.getFullYear(),
            start.getMonth(),
            start.getDate() + direction,
          )
        : this.unit === 'week'
          ? new Date(
              start.getFullYear(),
              start.getMonth(),
              start.getDate() + 7 * direction,
            )
          : new Date(start.getFullYear(), start.getMonth() + direction, 1)
    return new StatisticsPeriod(this.unit, moved)
  }

  /** `day` 是否落在這個期間內。 */
  contains(day: Date): boolean {
    const text = dateText(day)
    return (
      dateText(this.startDate) <= text && text <= dateText(this.getEndDate())
    )
  }

  /** 一種語言在這個期間內的分鐘數（先加總再四捨五入）。 */
  totalMinutes(records: readonly StudyTimeEntry[], language: string): number {
    const from = dateText(this.startDate)
    const to = dateText(this.getEndDate())
    return minutesOf(
      records
        .filter(
          (record) =>
            record.language === language &&
            from <= record.localDate &&
            record.localDate <= to,
        )
        .reduce((sum, record) => sum + record.durationMs, 0),
    )
  }
}
