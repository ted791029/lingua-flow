import {
  dateText,
  ShadowingHistory,
  StatisticsPeriod,
  StudyTimeHistory,
  type PeriodUnit,
  type StudyTimeEntry,
} from 'core'
import type { ShadowingSummary } from '../adapter/api/shadowingApi'
import type { StudyTimeSummary } from '../adapter/api/studyTimeApi'

// 期間的起訖、前後期間與加總的規則在 core 的 StatisticsPeriod、StudyTimeHistory 與 ShadowingHistory，這裡只留顯示文字與服務回覆的轉換。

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

// 服務只回覆加總的結果：各當成一筆紀錄，交給 core 的規則計算。

/** 期間的學習時間；還沒取得時沒有紀錄。 */
export function periodStudyTime(
  period: StatisticsPeriod,
  summary: StudyTimeSummary | null,
  language: string,
): readonly StudyTimeEntry[] {
  return summary === null
    ? []
    : [
        {
          language,
          localDate: dateText(period.getStartDate()),
          durationMs: summary.durationMs,
        },
      ]
}

/** 全部計入的學習時間。 */
export function totalStudyTime(
  totalDurationMs: number,
  language: string,
): StudyTimeHistory {
  return new StudyTimeHistory([
    { language, localDate: dateText(new Date()), durationMs: totalDurationMs },
  ])
}

/** 期間的跟讀句數；還沒取得時沒有紀錄。 */
export function periodShadowing(
  period: StatisticsPeriod,
  summary: ShadowingSummary | null,
  language: string,
): ShadowingHistory {
  return new ShadowingHistory(
    summary === null
      ? []
      : [
          {
            language,
            localDate: dateText(period.getStartDate()),
            count: summary.count,
          },
        ],
  )
}

/** 全部的跟讀句數。 */
export function totalShadowing(
  totalCount: number,
  language: string,
): ShadowingHistory {
  return new ShadowingHistory([
    { language, localDate: dateText(new Date()), count: totalCount },
  ])
}
