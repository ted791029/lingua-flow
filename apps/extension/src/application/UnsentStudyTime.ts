import type { StudyRecord } from '../domain/studyRecord'
import type { StudyTimeOutbox } from './port/StudyTimeOutbox'
import type { StudyTimeStore } from './port/StudyTimeStore'
import type { StudyTimeSink } from './port/StudyTimeSink'

/** 一次最多送出的紀錄數（契約限制）。 */
const BATCH_SIZE = 100

/**
 * 還沒送到服務的學習時間紀錄：先暫存在插件儲存空間（add），再補送（resend）；
 * 每批送出，後端回覆後才從暫存刪除；失敗時留著等下一次。
 */
export class UnsentStudyTime implements StudyTimeSink {
  private running: Promise<void> | null = null
  private again = false

  constructor(
    private readonly outbox: StudyTimeOutbox,
    private readonly store: StudyTimeStore,
    private readonly onBusyChange: (busy: boolean) => void = () => undefined,
  ) {}

  add(record: StudyRecord): Promise<void> {
    return this.outbox.add([record])
  }

  /** 補送一次；上一次還沒結束時沿用它，並在它結束後再補送一次，送出它進行中新增的紀錄。 */
  resend(): Promise<void> {
    if (this.running !== null) {
      this.again = true
    } else {
      this.onBusyChange(true)
      this.running = this.runAgain().finally(() => {
        this.running = null
        this.onBusyChange(false)
      })
    }
    return this.running
  }

  private async runAgain(): Promise<void> {
    do {
      this.again = false
      if (!(await this.run())) {
        return
      }
    } while (this.again)
  }

  /** 送出目前暫存的全部紀錄，失敗時回傳 false。 */
  private async run(): Promise<boolean> {
    const pending = await this.outbox.all()
    for (let start = 0; start < pending.length; start += BATCH_SIZE) {
      const result = await this.store.submit(
        pending.slice(start, start + BATCH_SIZE),
      )
      if (result.status !== 'ok') {
        return false
      }
      await this.outbox.remove(result.ids)
    }
    return true
  }
}
