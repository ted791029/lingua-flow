/** 一次取樣的輸入。 */
export interface StudyTick {
  /** 現在時間（毫秒，自 1970-01-01T00:00:00Z 起）。 */
  readonly now: number
  /** 計時條件是否都成立（開關、播放、字幕、語言、音軌）。 */
  readonly counting: boolean
  /** 計入的語言（字幕語言的主語言子標籤）；條件不成立時為 null。 */
  readonly language: string | null
  /** 影片位置（秒）與播放速度。 */
  readonly positionSeconds: number
  readonly playbackRate: number
}

/** 累計好的一段學習時間。 */
export interface StudyChunk {
  readonly language: string
  /** 這一段開始累計的時間（毫秒）。 */
  readonly startedAt: number
  readonly durationMs: number
}

/** 毫秒時間所在的當地日期（YYYY-MM-DD）。 */
export function localDateOf(epochMs: number): string {
  const date = new Date(epochMs)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * 學習時間的累計（R-13）：每次取樣以「經過的實際時間」與「影片位置的前進量除以播放速度」兩者較小的值累計；
 * 跳轉、緩衝、廣告與任何計時條件不成立時重設基準、不累計。語言改變或跨過當地午夜時結束目前這一段。
 */
export class StudyTimeCounter {
  private base: {
    readonly now: number
    readonly positionSeconds: number
  } | null = null
  private language: string | null = null
  private startedAt = 0
  private accumulatedMs = 0

  /** 取樣一次；回傳因語言改變或跨日而結束的上一段（沒有時為 null）。 */
  tick(input: StudyTick): StudyChunk | null {
    if (!input.counting || input.language === null) {
      this.base = null
      return this.take()
    }
    let finished: StudyChunk | null = null
    if (
      this.language !== null &&
      (this.language !== input.language || this.crossedMidnight(input.now))
    ) {
      finished = this.take()
    }
    if (this.language === null) {
      this.language = input.language
      this.startedAt = input.now
    }
    if (this.base !== null) {
      const elapsedMs = input.now - this.base.now
      const advancedMs =
        ((input.positionSeconds - this.base.positionSeconds) * 1000) /
        input.playbackRate
      if (elapsedMs > 0 && advancedMs > 0) {
        this.accumulatedMs += Math.min(elapsedMs, advancedMs)
      }
    }
    this.base = { now: input.now, positionSeconds: input.positionSeconds }
    return finished
  }

  /** 交出目前累計的時間並重新累計（基準不變）；沒有累計時回傳 null。 */
  take(): StudyChunk | null {
    const language = this.language
    const durationMs = Math.round(this.accumulatedMs)
    const startedAt = this.startedAt
    this.accumulatedMs = 0
    if (this.base === null) {
      this.language = null
    } else {
      this.startedAt = this.base.now
    }
    return language !== null && durationMs >= 1
      ? { language, startedAt, durationMs }
      : null
  }

  private crossedMidnight(now: number): boolean {
    return localDateOf(now) !== localDateOf(this.startedAt)
  }
}
