import type { ShadowingRecord } from './ShadowingRecord'

/** 收下一句計入的跟讀紀錄（定義在 domain，讓 ShadowingCounter 使用）。 */
export interface ShadowingSink {
  add(record: ShadowingRecord): Promise<void>
}
