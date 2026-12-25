/** 按鍵模式：使用者按下的按鍵由誰處理，依跟讀開啟或關閉而不同。 */
export abstract class KeyMode {
  /** 這個按鍵現在要不要處理；預設不處理，按鍵照原本的用途。 */
  canPress(key: string): boolean
  canPress(): boolean {
    return false
  }

  /** 執行這個按鍵在目前模式下的操作。 */
  abstract press(key: string): void

  /** 跟讀開啟或關閉後，回傳接下來的按鍵模式。 */
  abstract shadowingSwitched(enabled: boolean): KeyMode
}
