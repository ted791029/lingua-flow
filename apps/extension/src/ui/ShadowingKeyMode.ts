import type { Shadowing } from '../application/Shadowing'
import { KeyMode } from './KeyMode'
import type { PluginUi } from './PluginUi'
import type { ShadowingButton } from './ShadowingButton'

/** 焦點在滑桿、勾選框等輸入元件上（包含插件自己的 Shadow DOM 內）。 */
function isInputFocused(): boolean {
  let focused = document.activeElement
  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement
  }
  return focused instanceof HTMLInputElement
}

/**
 * 跟讀開啟時的按鍵，包含暫停作用與播放廣告的期間（20261221-205519/R-06）：
 * 影片因跟讀停下時，按鍵和畫面上的按鈕效果相同；其他時候照原本的用途。
 */
export class ShadowingKeyMode extends KeyMode {
  constructor(
    private readonly shadowing: Shadowing,
    private readonly ui: PluginUi,
    /** 跟讀關閉時換成的模式；兩種模式互相給定，用到時才取得。 */
    private readonly whenShadowingOff: () => KeyMode,
  ) {
    super()
  }

  /** 焦點在滑桿或勾選框時不處理，例如 Space 照原本的用途切換勾選框。 */
  override canPress(key: string): boolean {
    let able = false
    this.shadowing.guard(() => {
      able =
        this.shadowing.isPausedByShadowing() &&
        this.buttonOf(key) !== undefined &&
        !isInputFocused()
    })
    return able
  }

  /** 目前不能按的按鈕由跟讀忽略。 */
  override press(key: string): void {
    this.shadowing.guard(() => this.buttonOf(key)?.press(this.shadowing))
  }

  override shadowingSwitched(enabled: boolean): KeyMode {
    return enabled ? this : this.whenShadowingOff()
  }

  private buttonOf(key: string): ShadowingButton | undefined {
    return this.ui
      .shownShadowingButtons()
      .find((button) => button.getKey().toLowerCase() === key.toLowerCase())
  }
}
