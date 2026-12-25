import type { InterfaceTextCode } from 'core'
import type { Shadowing } from '../application/Shadowing'
import { ShadowingAction } from '../domain/ShadowingAction'

/** 停下時整排按鈕的其中一個：文字的代號、按鍵、能不能按與按下時執行的操作（20261221-205519/UI-04）。 */
export class ShadowingButton {
  constructor(
    readonly action: ShadowingAction,
    private readonly label: InterfaceTextCode,
    private readonly key: string,
    private readonly enabled: boolean,
  ) {}

  getLabel(): InterfaceTextCode {
    return this.label
  }

  getKey(): string {
    return this.key
  }

  isEnabled(): boolean {
    return this.enabled
  }

  /** 按下時執行的操作；目前不能做時由跟讀忽略。 */
  press(shadowing: Shadowing): void {
    switch (this.action) {
      case ShadowingAction.REPLAY:
        shadowing.replay()
        return
      case ShadowingAction.START_RECORDING:
      case ShadowingAction.STOP_RECORDING:
        shadowing.toggleRecording()
        return
      case ShadowingAction.SHOW_ANSWER:
        void shadowing.showAnswer()
        return
      case ShadowingAction.MERGE_NEXT:
        shadowing.mergeNext()
        return
      case ShadowingAction.GO_TO_NEXT:
        shadowing.goToNext()
    }
  }
}
