import type { StudyTimeOutbox } from '../../application/port/StudyTimeOutbox'
import type { StudyRecord } from '../../domain/studyRecord'

/** 待補送的學習時間紀錄在 `chrome.storage.local` 的鍵。 */
export const PENDING_KEY = 'pendingStudyTime'

/** 把待補送的紀錄存在 `chrome.storage.local`；寫入依序進行，避免同時讀寫互相覆蓋。 */
export class ChromeStudyTimeOutbox implements StudyTimeOutbox {
  private queue: Promise<unknown> = Promise.resolve()

  add(records: readonly StudyRecord[]): Promise<void> {
    return this.update((current) => [...current, ...records])
  }

  async all(): Promise<readonly StudyRecord[]> {
    await this.queue
    return this.read()
  }

  remove(ids: readonly string[]): Promise<void> {
    const removed = new Set(ids)
    return this.update((current) =>
      current.filter((record) => !removed.has(record.id)),
    )
  }

  private async read(): Promise<readonly StudyRecord[]> {
    const stored = await chrome.storage.local.get(PENDING_KEY)
    return (stored[PENDING_KEY] as readonly StudyRecord[] | undefined) ?? []
  }

  private update(
    change: (current: readonly StudyRecord[]) => readonly StudyRecord[],
  ): Promise<void> {
    const next = this.queue.then(async () => {
      try {
        await chrome.storage.local.set({
          [PENDING_KEY]: change(await this.read()),
        })
      } catch {
        // 儲存空間寫入失敗時下一個時機再試（UI-08「錯誤」）；這一批留在記憶體由下一次補送處理的情況不在此處理
      }
    })
    this.queue = next
    return next
  }
}
