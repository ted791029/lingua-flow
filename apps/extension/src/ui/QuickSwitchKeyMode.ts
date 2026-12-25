import type { QuickSwitch } from '../application/QuickSwitch'
import { KeyMode } from './KeyMode'

const SWITCHES: ReadonlyMap<string, (quickSwitch: QuickSwitch) => void> =
  new Map([
    ['a', (quickSwitch: QuickSwitch) => quickSwitch.goToPrevious()],
    ['s', (quickSwitch: QuickSwitch) => quickSwitch.replayCurrent()],
    ['d', (quickSwitch: QuickSwitch) => quickSwitch.goToNext()],
  ])

/** 跟讀關閉時的按鍵：A、S、D 切換句子（20261223-190509/R-01）。 */
export class QuickSwitchKeyMode extends KeyMode {
  constructor(
    private readonly quickSwitch: QuickSwitch,
    /** 跟讀開啟時換成的模式；兩種模式互相給定，用到時才取得。 */
    private readonly whenShadowingOn: () => KeyMode,
  ) {
    super()
  }

  override canPress(key: string): boolean {
    return SWITCHES.has(key.toLowerCase()) && this.quickSwitch.isTriggerable()
  }

  override press(key: string): void {
    SWITCHES.get(key.toLowerCase())?.(this.quickSwitch)
  }

  override shadowingSwitched(enabled: boolean): KeyMode {
    return enabled ? this.whenShadowingOn() : this
  }
}
