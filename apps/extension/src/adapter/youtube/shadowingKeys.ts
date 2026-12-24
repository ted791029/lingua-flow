/** 跟讀按鍵的處理對象。 */
export interface ShadowingKeyHandler {
  /** 回傳這次按鍵是否不再交給 YouTube。 */
  pressShadowingKey(
    key: string,
    typing: boolean,
    modifierDown: boolean,
    repeated: boolean,
  ): boolean
}

/** `Space` 依按鍵位置判定；字母不是拉丁字母時（例如中文輸入法）改看按鍵位置（R-06）。 */
function keyOf(event: KeyboardEvent): string {
  if (event.code === 'Space') {
    return 'Space'
  }
  const key = event.key.toLowerCase()
  return /^[a-z]$/.test(key)
    ? key
    : event.code.replace(/^Key/, '').toLowerCase()
}

/** 正在輸入文字時按鍵照原本的用途。 */
function isTyping(event: KeyboardEvent): boolean {
  const target = event.composedPath()[0]
  return (
    event.isComposing ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

/**
 * 在 `window` 的捕獲階段接跟讀的按鍵（R-06）：由跟讀處理的按鍵攔下，不讓 YouTube 收到。
 * 需在 `document_start` 註冊，才早於 YouTube 的監聽。
 */
export function registerShadowingKeys(
  handler: ShadowingKeyHandler,
  /** 使用者按了跟讀的按鍵（瀏覽器視為使用者操作）。 */
  onPressed: () => void,
): void {
  /** 按下時攔下的按鍵：放開時一樣攔下，這時影片可能已經開始播放。 */
  const held = new Set<string>()
  const block = (event: KeyboardEvent) => {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  window.addEventListener(
    'keydown',
    (event) => {
      const taken = handler.pressShadowingKey(
        keyOf(event),
        isTyping(event),
        event.ctrlKey || event.altKey || event.shiftKey || event.metaKey,
        event.repeat,
      )
      if (!taken) {
        return
      }
      block(event)
      held.add(event.code)
      if (!event.repeat) {
        onPressed()
      }
    },
    true,
  )
  window.addEventListener(
    'keypress',
    (event) => {
      if (held.has(event.code)) {
        block(event)
      }
    },
    true,
  )
  window.addEventListener(
    'keyup',
    (event) => {
      if (held.delete(event.code)) {
        block(event)
      }
    },
    true,
  )
}
