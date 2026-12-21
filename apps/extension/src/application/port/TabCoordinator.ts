import type { TimingMode } from '../../domain/TabArbiter'

/** 這個分頁目前的計時狀況，回報給背景服務協調。 */
export interface TabTimingReport {
  /** 符合計時條件（含暫記中）。 */
  readonly eligible: boolean
  /** 音軌語言未定，時間暫記中。 */
  readonly pending: boolean
  /** 剛開始播放。 */
  readonly started: boolean
}

/** 多個分頁的計時協調：同一段實際時間只計入一處（插件的背景服務實作）。 */
export interface TabCoordinator {
  report(state: TabTimingReport): void
  /** 暫記判定完成：符合（計入這個分頁）或不符合（捨棄）。 */
  resolved(counted: boolean): void
  onMode(listener: (mode: TimingMode) => void): void
  /** 最近開始播放的分頁暫記判定完成：不符合時這個分頁暫記的時間才計入。 */
  onShadowResult(listener: (counted: boolean) => void): void
}
