import type { CountedRecording } from '../domain/ShadowingCounter'

/** 一次錄音最長的秒數（20261221-205519/FR-024）。 */
const MAX_SECONDS = 60

/**
 * 一次錄音：辨識可能分成好幾段（辨識自行結束後續接），聽到的內容依序接在一起（20261221-205519/R-02）。
 */
export class Recording implements CountedRecording {
  private inProgress = true
  private duration = 0
  /** 已經結束的各段聽到的內容。 */
  private readonly finished: string[] = []
  /** 目前這一段到目前為止聽到的內容。 */
  private current = ''

  /** 目前這一段聽到的全部內容；錄音停止後辨識送出的最後結果一樣收下。 */
  hear(text: string): void {
    this.current = text
  }

  /** 目前這一段辨識結束。 */
  segmentEnded(): void {
    if (this.current !== '') {
      this.finished.push(this.current)
      this.current = ''
    }
  }

  elapse(seconds: number): void {
    this.duration += seconds
  }

  stop(): void {
    this.inProgress = false
  }

  isInProgress(): boolean {
    return this.inProgress
  }

  isTimeUp(): boolean {
    return this.duration >= MAX_SECONDS
  }

  getDuration(): number {
    return this.duration
  }

  getHeardText(): string {
    return [...this.finished, this.current]
      .map((text) => text.trim())
      .filter((text) => text !== '')
      .join(' ')
  }

  hasHeardContent(): boolean {
    return this.getHeardText() !== ''
  }
}
