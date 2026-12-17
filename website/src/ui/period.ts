export type PeriodKind = 'day' | 'week' | 'month'

export interface Period {
  readonly kind: PeriodKind
  /** 期間內任一天（當地日期，時間固定為正午以避開夏令時間）。 */
  readonly anchor: Date
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const

function noon(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
}

export function today(): Date {
  return noon(new Date())
}

export function dateText(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function weekStart(date: Date): Date {
  const offset = (date.getDay() + 6) % 7
  return noon(
    new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset),
  )
}

/** 期間的第一天與最後一天（含首尾）。一週從星期一開始。 */
export function rangeOf(period: Period): { from: Date; to: Date } {
  const { kind, anchor } = period
  if (kind === 'day') {
    return { from: anchor, to: anchor }
  }
  if (kind === 'week') {
    const from = weekStart(anchor)
    return {
      from,
      to: noon(
        new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6),
      ),
    }
  }
  return {
    from: noon(new Date(anchor.getFullYear(), anchor.getMonth(), 1)),
    to: noon(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)),
  }
}

/** 往前或往後移動一個期間。 */
export function shift(period: Period, direction: -1 | 1): Period {
  const { kind, anchor } = period
  const next =
    kind === 'day'
      ? new Date(
          anchor.getFullYear(),
          anchor.getMonth(),
          anchor.getDate() + direction,
        )
      : kind === 'week'
        ? new Date(
            anchor.getFullYear(),
            anchor.getMonth(),
            anchor.getDate() + 7 * direction,
          )
        : new Date(anchor.getFullYear(), anchor.getMonth() + direction, 1)
  return { kind, anchor: noon(next) }
}

export function isCurrent(period: Period): boolean {
  const { from, to } = rangeOf(period)
  const now = today()
  return dateText(from) <= dateText(now) && dateText(now) <= dateText(to)
}

function ymd(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

/** 期間的標題；包含今天的期間前面加「今天：」「本週：」「本月：」。 */
export function labelOf(
  period: Period,
  prefixes: Record<PeriodKind, string>,
): string {
  const { from, to } = rangeOf(period)
  const prefix = isCurrent(period) ? prefixes[period.kind] : ''
  if (period.kind === 'day') {
    return `${prefix}${ymd(from)}（星期${WEEKDAYS[from.getDay()]}）`
  }
  if (period.kind === 'week') {
    return `${prefix}${ymd(from)}～${ymd(to)}`
  }
  return `${prefix}${from.getFullYear()}年${from.getMonth() + 1}月`
}

/** 毫秒四捨五入到分鐘，滿 30 秒進位。 */
export function roundedMinutes(durationMs: number): number {
  return Math.floor((durationMs + 30_000) / 60_000)
}
