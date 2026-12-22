import type { ShadowingRecord } from '../../domain/ShadowingRecord'

export type ShadowingSubmitResult =
  | { readonly status: 'ok'; readonly ids: readonly string[] }
  | { readonly status: 'failed' }

/** 把跟讀紀錄交給 LinguaFlow 服務。 */
export interface ShadowingStore {
  saveShadowing(
    records: readonly ShadowingRecord[],
  ): Promise<ShadowingSubmitResult>
}
