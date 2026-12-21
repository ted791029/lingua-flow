/** 一個分頁在學習時間計時上的角色。 */
export type TimingMode =
  /** 這段時間由這個分頁累計。 */
  | 'own'
  /** 最近開始播放的分頁正在暫記：先不定案，暫記判定不符合時才計入這個分頁。 */
  | 'shadow'
  /** 其他分頁累計，這個分頁不累計。 */
  | 'standby'

interface TabState {
  eligible: boolean
  pending: boolean
  /** 最近一次開始播放的順序，越大越近。 */
  startedOrder: number
}

/**
 * 多個分頁同時符合計時條件時，同一段實際時間只計入一次（20261125-220826/UI-04「跨分頁」）：
 * 由最近開始播放的分頁累計；它正在暫記時，次近的分頁先暫記同一段時間，等暫記判定後再決定。
 */
export class TabArbiter {
  private readonly tabs = new Map<number, TabState>()
  private order = 0
  /** 暫記剛結束（回報不再暫記）的分頁與先暫記同一段時間的分頁：暫記結果還要送給後者。 */
  private readonly settling = new Map<number, number>()

  /** 分頁回報目前是否符合計時條件、是否在暫記，以及這次是不是剛開始播放（影片第一次播放、換影片後、暫停後繼續）。 */
  report(
    tabId: number,
    state: { eligible: boolean; pending: boolean; started: boolean },
  ): void {
    const known = this.tabs.get(tabId)
    const shadow = this.shadowOf(tabId)
    if (shadow !== undefined && !state.pending) {
      this.settling.set(tabId, shadow)
    } else if (state.pending) {
      this.settling.delete(tabId)
    }
    this.order += state.started ? 1 : 0
    this.tabs.set(tabId, {
      eligible: state.eligible,
      pending: state.pending,
      startedOrder: state.started ? this.order : (known?.startedOrder ?? 0),
    })
  }

  remove(tabId: number): void {
    this.tabs.delete(tabId)
    this.settling.delete(tabId)
    for (const [leader, shadow] of this.settling) {
      if (shadow === tabId) {
        this.settling.delete(leader)
      }
    }
  }

  /** 符合條件的分頁，最近開始播放的在最前面。 */
  private ranked(): number[] {
    return [...this.tabs.entries()]
      .filter(([, state]) => state.eligible)
      .sort(([, a], [, b]) => b.startedOrder - a.startedOrder)
      .map(([tabId]) => tabId)
  }

  /** 正在暫記的分頁所對應的、先暫記同一段時間的分頁；沒有時為 undefined。 */
  shadowOf(tabId: number): number | undefined {
    const [leader, next] = this.ranked()
    return leader === tabId && this.tabs.get(tabId)?.pending === true
      ? next
      : this.settling.get(tabId)
  }

  /** 分頁的暫記有了結果：回傳該通知的分頁（先暫記同一段時間的分頁）並結束這次暫記。 */
  resolvedBy(tabId: number): number | undefined {
    const shadow = this.shadowOf(tabId)
    this.settling.delete(tabId)
    return shadow
  }

  modes(): ReadonlyMap<number, TimingMode> {
    const [leader, next] = this.ranked()
    const result = new Map<number, TimingMode>()
    for (const tabId of this.tabs.keys()) {
      if (tabId === leader || !this.tabs.get(tabId)?.eligible) {
        result.set(tabId, 'own')
      } else if (
        tabId === next &&
        leader !== undefined &&
        this.tabs.get(leader)?.pending === true
      ) {
        result.set(tabId, 'shadow')
      } else {
        result.set(tabId, 'standby')
      }
    }
    return result
  }
}
