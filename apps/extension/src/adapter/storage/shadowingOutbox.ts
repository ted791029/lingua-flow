import type { ShadowingOutbox } from '../../application/port/ShadowingOutbox'
import type { ShadowingRecord } from '../../domain/ShadowingRecord'

/** 待補送的跟讀紀錄在 `chrome.storage.local` 的鍵，與學習時間分開；只由背景服務讀寫。 */
export const PENDING_SHADOWING_KEY = 'pendingShadowing'

/** 把待補送的跟讀紀錄存在 `chrome.storage.local`；寫入依序進行，避免同時讀寫互相覆蓋。 */
export class ChromeShadowingOutbox implements ShadowingOutbox {
  private queue: Promise<unknown> = Promise.resolve()

  add(records: readonly ShadowingRecord[]): Promise<void> {
    return this.update((current) => [...current, ...records])
  }

  async all(): Promise<readonly ShadowingRecord[]> {
    await this.queue
    return this.read()
  }

  remove(ids: readonly string[]): Promise<void> {
    const removed = new Set(ids)
    return this.update((current) =>
      current.filter((record) => !removed.has(record.id)),
    )
  }

  private async read(): Promise<readonly ShadowingRecord[]> {
    const stored = await chrome.storage.local.get(PENDING_SHADOWING_KEY)
    return (
      (stored[PENDING_SHADOWING_KEY] as
        readonly ShadowingRecord[] | undefined) ?? []
    )
  }

  private update(
    change: (current: readonly ShadowingRecord[]) => readonly ShadowingRecord[],
  ): Promise<void> {
    const next = this.queue.then(async () => {
      try {
        await chrome.storage.local.set({
          [PENDING_SHADOWING_KEY]: change(await this.read()),
        })
      } catch {
        // 儲存空間寫入失敗時不影響跟讀；這一句無法補送
      }
    })
    this.queue = next
    return next
  }
}
