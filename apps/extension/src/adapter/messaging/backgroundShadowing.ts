import type { ShadowingSink } from '../../application/port/ShadowingSink'
import type { ShadowingRecord } from '../../domain/ShadowingRecord'
import type { FlushTracker } from './flushTracker'

/** 內容腳本把計入的跟讀紀錄交給背景服務暫存與補送的訊息類型（R-07）。 */
export const ADD_SHADOWING_MESSAGE = 'linguaflow:add-shadowing'

/** 內容腳本端：計入後立刻交給背景服務。 */
export class BackgroundShadowingSink implements ShadowingSink {
  constructor(private readonly tracker: FlushTracker) {}

  add(record: ShadowingRecord): Promise<void> {
    return this.tracker.send({ type: ADD_SHADOWING_MESSAGE, record })
  }
}
