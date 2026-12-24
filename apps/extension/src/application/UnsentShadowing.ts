import type { ShadowingRecord } from '../domain/ShadowingRecord'
import type { ShadowingOutbox } from './port/ShadowingOutbox'
import type { ShadowingSink } from './port/ShadowingSink'
import type { ShadowingStore } from './port/ShadowingStore'

/** 一次最多送出的紀錄數（契約限制）。 */
const BATCH_SIZE = 100

/**
 * 還沒送到服務的跟讀紀錄：先寫進暫存（add）並立即補送，之後定時與瀏覽器啟動時再補送（resend）；
 * 依日期排序分批送出，服務回覆後才從暫存刪除，失敗時以同一個識別碼重送。
 */
export class UnsentShadowing implements ShadowingSink {
  private running: Promise<void> | null = null
  private again = false

  constructor(
    private readonly outbox: ShadowingOutbox,
    private readonly store: ShadowingStore,
  ) {}

  async add(record: ShadowingRecord): Promise<void> {
    await this.outbox.add([record])
    void this.resend()
  }

  /** 補送一次；上一次還沒結束時沿用它，並在它結束後再補送一次。 */
  resend(): Promise<void> {
    if (this.running !== null) {
      this.again = true
    } else {
      this.running = this.runAgain().finally(() => {
        this.running = null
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

  private async run(): Promise<boolean> {
    const pending = [...(await this.outbox.all())].sort((a, b) =>
      a.date.localeCompare(b.date),
    )
    for (let start = 0; start < pending.length; start += BATCH_SIZE) {
      const result = await this.store.saveShadowing(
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
