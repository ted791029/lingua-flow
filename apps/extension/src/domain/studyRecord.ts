import { localDateOf, type StudyChunk } from './StudyTimeCounter'

/** 待補送的一筆學習時間紀錄（契約的 StudyTimeRecord）。 */
export interface StudyRecord {
  /** 紀錄的識別碼，重送時不變（後端以它去重）。 */
  readonly id: string
  readonly language: string
  /** 觀看當天的當地日期。 */
  readonly localDate: string
  /** 開始時間，帶時區位移的 ISO 8601。 */
  readonly startedAt: string
  readonly durationMs: number
}

/** 一筆學習時間紀錄：日期、時間長度與語言；欄位與契約的 StudyTimeRecord 相同，可以直接存進插件儲存空間與送給服務。 */
export class StudyTimeRecord implements StudyRecord {
  constructor(
    readonly id: string,
    readonly language: string,
    readonly localDate: string,
    readonly startedAt: string,
    readonly durationMs: number,
  ) {}

  getDate(): string {
    return this.localDate
  }

  getDuration(): number {
    return this.durationMs
  }

  getLanguage(): string {
    return this.language
  }
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, '0')
}

/** 毫秒時間換成帶當地時區位移的 ISO 8601。 */
export function isoWithOffset(epochMs: number): string {
  const date = new Date(epochMs)
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absolute = Math.abs(offsetMinutes)
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}` +
    `${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`
  )
}

/** 一段累計的時間換成待補送的紀錄；觀看當天以這一段開始的當地日期為準。 */
export function toRecord(chunk: StudyChunk, id: string): StudyTimeRecord {
  return new StudyTimeRecord(
    id,
    chunk.language,
    localDateOf(chunk.startedAt),
    isoWithOffset(chunk.startedAt),
    chunk.durationMs,
  )
}
