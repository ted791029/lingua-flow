import type { StudyTimeOutbox, StudyTimeService } from './port/StudyTimeOutbox'

/** 一次最多送出的紀錄數（契約限制）。 */
const BATCH_SIZE = 100

/** 補送暫存的學習時間紀錄：每批送出，後端回覆後才從暫存刪除；失敗時留著等下一次。 */
export class StudyTimeFlusher {
  private running: Promise<void> | null = null
  private again = false

  constructor(
    private readonly outbox: StudyTimeOutbox,
    private readonly service: StudyTimeService,
    private readonly onBusyChange: (busy: boolean) => void = () => undefined,
  ) {}

  /** 補送一次；上一次還沒結束時沿用它，並在它結束後再補送一次，送出它進行中新增的紀錄。 */
  flush(): Promise<void> {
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
      const result = await this.service.submit(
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
