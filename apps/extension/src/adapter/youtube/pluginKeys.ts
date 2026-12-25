/** 按鍵的處理對象，插件的 PluginUi 實作。 */
export interface KeyHandler {
  /** 回傳這次按鍵是否不再交給 YouTube。 */
  pressKey(
    key: string,
    typing: boolean,
    modifierDown: boolean,
    repeated: boolean,
  ): boolean
}

/** 單獨按下時不算一次按鍵操作；按著其他鍵時按下它們，不影響那個鍵的重複。 */
const MODIFIER_KEYS = new Set([
  'Alt',
  'AltGraph',
  'CapsLock',
  'Control',
  'Fn',
  'Meta',
  'NumLock',
  'ScrollLock',
  'Shift',
])

/** 不能輸入文字的 input 種類。 */
const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
])

/** `Space` 依按鍵位置判定；字母不是拉丁字母時（例如中文輸入法）改看按鍵位置（20261221-205519/R-06、20261223-190509/R-01）。 */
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
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && !NON_TEXT_INPUTS.has(target.type)) ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

/**
 * 在 `window` 的捕獲階段接插件的按鍵，跟讀與快速切換共用（20261221-205519/R-06、20261223-190509/R-01）：
 * 插件處理的按鍵攔下，不讓 YouTube 收到；不處理的原封放行。
 * 需在 `document_start` 註冊，才早於 YouTube 的監聽。
 */
export function registerPluginKeys(
  handler: KeyHandler,
  /** 使用者按了插件處理的按鍵（瀏覽器視為使用者操作）；攔下的按鍵傳不到其他監聽器。 */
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
      if (MODIFIER_KEYS.has(event.key)) {
        return
      }
      const taken = handler.pressKey(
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
