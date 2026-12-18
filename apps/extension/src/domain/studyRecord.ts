import { localDateOf, type StudyChunk } from './studyTimer'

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
export function toRecord(chunk: StudyChunk, id: string): StudyRecord {
  return {
    id,
    language: chunk.language,
    localDate: localDateOf(chunk.startedAt),
    startedAt: isoWithOffset(chunk.startedAt),
    durationMs: chunk.durationMs,
  }
}
