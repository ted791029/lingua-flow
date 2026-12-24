import type { ShadowingRecord } from '../../domain/ShadowingRecord'

/** 還沒送到服務的跟讀紀錄的暫存。 */
export interface ShadowingOutbox {
  add(records: readonly ShadowingRecord[]): Promise<void>
  all(): Promise<readonly ShadowingRecord[]>
  remove(ids: readonly string[]): Promise<void>
}
