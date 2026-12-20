import {
  dateText,
  StatisticsPeriod,
  StudyTimeHistory,
  type PeriodUnit,
} from 'core'
import type { StudyTimeSummary } from '../adapter/api/studyTimeApi'

// 期間的起訖、前後期間與加總後四捨五入到分鐘的規則在 core 的 StatisticsPeriod 與 StudyTimeHistory，這裡只留顯示文字。

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const

function ymd(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

/** 包含今天的期間。 */
export function currentPeriod(unit: PeriodUnit): StatisticsPeriod {
  return new StatisticsPeriod(unit, new Date())
}

/** 期間的標題；包含今天的期間前面加「今天：」「本週：」「本月：」。 */
export function labelOf(
  period: StatisticsPeriod,
  prefixes: Record<PeriodUnit, string>,
): string {
  const from = period.getStartDate()
  const to = period.getEndDate()
  const unit = period.getUnit()
  const prefix = period.contains(new Date()) ? prefixes[unit] : ''
  if (unit === 'day') {
    return `${prefix}${ymd(from)}（星期${WEEKDAYS[from.getDay()]}）`
  }
  if (unit === 'week') {
    return `${prefix}${ymd(from)}～${ymd(to)}`
  }
  return `${prefix}${from.getFullYear()}年${from.getMonth() + 1}月`
}

/** 期間的學習時間（分鐘）：服務回覆的加總毫秒四捨五入到分鐘。 */
export function periodMinutes(
  period: StatisticsPeriod,
  summary: StudyTimeSummary,
): number {
  const language = summary.language ?? ''
  return period.totalMinutes(
    [
      {
        language,
        localDate: dateText(period.getStartDate()),
        durationMs: summary.durationMs,
      },
    ],
    language,
  )
}

/** 總學習時數（分鐘）：全部紀錄加總後四捨五入到分鐘。 */
export function totalMinutes(
  totalDurationMs: number,
  language: string,
): number {
  return new StudyTimeHistory([
    { language, localDate: dateText(new Date()), durationMs: totalDurationMs },
  ]).totalMinutes(language)
}
