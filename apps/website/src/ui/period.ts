import {
  dateText,
  ShadowingHistory,
  StatisticsPeriod,
  StudyTimeHistory,
  type InterfaceTextCode,
  type InterfaceTexts,
  type PeriodUnit,
  type StudyTimeEntry,
} from 'core'
import type { ShadowingSummary } from '../adapter/api/shadowingApi'
import type { StudyTimeSummary } from '../adapter/api/studyTimeApi'

// 期間的起訖、前後期間與加總的規則在 core 的 StatisticsPeriod、StudyTimeHistory 與 ShadowingHistory，這裡只留顯示文字與服務回覆的轉換。

/** 每個變動內容開頭的記號：只能在這些位置換行。 */
const BREAK = '\uE000'

const CURRENT = {
  day: 'website.home.period.today',
  week: 'website.home.period.thisWeek',
  month: 'website.home.period.thisMonth',
} as const

/** 包含今天的期間。 */
export function currentPeriod(unit: PeriodUnit): StatisticsPeriod {
  return new StatisticsPeriod(unit, new Date())
}

/** 期間的標題最外層的文字；過去的月份只有日期，和目前的月份用同一段文字判斷語言。 */
export function labelCodeOf(period: StatisticsPeriod): InterfaceTextCode {
  const unit = period.getUnit()
  if (unit === 'month' || period.contains(new Date())) {
    return CURRENT[unit]
  }
  return unit === 'day'
    ? 'website.home.period.dayLabel'
    : 'website.home.period.weekLabel'
}

/** 期間的標題，依介面語言寫出；包含今天的期間在前面說明是今天、本週或本月。 */
function titleOf(period: StatisticsPeriod, texts: InterfaceTexts): string {
  const language = texts.interfaceLanguage().getTag()
  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    BREAK + new Intl.DateTimeFormat(language, options).format(date)
  const day = (date: Date) =>
    format(date, { year: 'numeric', month: 'short', day: 'numeric' })
  const from = period.getStartDate()
  const unit = period.getUnit()
  const title =
    unit === 'day'
      ? texts.display('website.home.period.dayLabel', {
          date: day(from),
          weekday: format(from, { weekday: 'long' }),
        })
      : unit === 'week'
        ? texts.display('website.home.period.weekLabel', {
            from: day(from),
            to: day(period.getEndDate()),
          })
        : format(from, { year: 'numeric', month: 'long' })
  return period.contains(new Date())
    ? texts.display(CURRENT[unit], { period: title })
    : title
}

/**
 * 期間的標題，分成放不下時可以換行的幾段：在第二個日期或星期之前換行，緊接在前的左括弧一起移到下一段；
 * 「Today: 」這類以空白結尾的前綴之後也可以換行。
 */
export function labelOf(
  period: StatisticsPeriod,
  texts: InterfaceTexts,
): readonly string[] {
  const [prefix = '', first = '', second] = titleOf(period, texts).split(BREAK)
  if (second === undefined) {
    return joinUnlessSpaced(prefix, first)
  }
  const bracket = /[（(「『[]*$/.exec(first)?.[0] ?? ''
  return [
    ...joinUnlessSpaced(prefix, first.slice(0, first.length - bracket.length)),
    bracket + second,
  ]
}

function joinUnlessSpaced(prefix: string, content: string): readonly string[] {
  return /\s$/.test(prefix) ? [prefix, content] : [prefix + content]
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
