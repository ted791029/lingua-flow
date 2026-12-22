import { dateText } from 'core'
import type { ShadowingRecord } from './ShadowingRecord'
import type { ShadowingSentence } from './ShadowingSentence'
import type { ShadowingSink } from './ShadowingSink'

/** 計入時看的錄音：有沒有念出聲。由 Recording 實作。 */
export interface CountedRecording {
  hasHeardContent(): boolean
}

/** 跟讀句數的計入：念出聲並對過答案的句子，離開前同一句只計一次。 */
export class ShadowingCounter {
  constructor(
    private readonly now: () => number,
    private readonly newId: () => string,
    private readonly sink: ShadowingSink,
  ) {}

  /** `pressedAt` 為按「對答案」的時刻，辨識結果晚到時日期仍依它。 */
  count(
    sentence: ShadowingSentence,
    recording: CountedRecording | null,
    pressedAt: number = this.now(),
  ): void {
    if (sentence.isCounted() || recording?.hasHeardContent() !== true) {
      return
    }
    sentence.markCounted()
    const record: ShadowingRecord = {
      id: this.newId(),
      language: sentence.getLanguage().getCode(),
      date: dateText(new Date(pressedAt)),
    }
    void this.sink.add(record)
  }
}
