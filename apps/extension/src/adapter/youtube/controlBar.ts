// YouTube 播放器的選擇器集中在這個模組與 playerReader，改版時只改這裡（R-05、R-08）。
const CONTROLS_SELECTOR = '.ytp-right-controls'
const PLAYER_SELECTOR = '#movie_player'
/** 插件的開關與設定按鈕的宿主元素；設定面板依它的位置排版。 */
export const CONTROLS_HOST_ID = 'linguaflow-controls'
/** 影片頁載入這麼久都找不到控制列時，改疊在播放器右上角（毫秒）。 */
const FALLBACK_AFTER_MS = 10_000

export interface ControlBarMount {
  remove(): void
}

/**
 * 在播放器控制列右側最前面插入插件的宿主元素（Shadow DOM），位在 YouTube 自己的按鈕左邊，
 * 隨控制列一起出現與隱藏；宿主被 YouTube 移除時重新插入，找不到控制列超過 10 秒時改疊在播放器右上角。
 * `render` 在 Shadow DOM 的容器內繪製畫面並回傳卸載的函式。
 */
export function mountControlBar(options: {
  readonly css: string
  readonly render: (container: HTMLElement) => () => void
}): ControlBarMount {
  const host = document.createElement('div')
  host.id = CONTROLS_HOST_ID
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = options.css
  const container = document.createElement('div')
  container.className = 'lf-controls'
  shadow.append(style, container)
  // 在控制列上的點擊不能讓 YouTube 切換播放或全螢幕
  for (const type of ['click', 'dblclick']) {
    host.addEventListener(type, (event) => event.stopPropagation())
  }
  // 聚焦在插件按鈕上按 Space、Enter 只操作按鈕，不讓 YouTube 切換播放
  host.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.stopPropagation()
    }
  })
  const unmount = options.render(container)

  const startedAt = Date.now()
  const place = () => {
    const controls = document.querySelector(CONTROLS_SELECTOR)
    if (controls !== null) {
      if (controls.firstElementChild !== host) {
        controls.insertBefore(host, controls.firstChild)
      }
      delete host.dataset.fallback
      host.style.cssText =
        'display:inline-flex;align-items:center;gap:6px;margin-right:6px;'
      return
    }
    const player = document.querySelector(PLAYER_SELECTOR)
    if (
      player !== null &&
      Date.now() - startedAt >= FALLBACK_AFTER_MS &&
      host.parentElement !== player
    ) {
      player.append(host)
      host.dataset.fallback = 'true'
      host.style.cssText =
        'position:absolute;top:12px;right:12px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;'
    }
  }
  place()
  const observer = new MutationObserver(place)
  observer.observe(document.documentElement, { childList: true, subtree: true })
  const timer = window.setTimeout(place, FALLBACK_AFTER_MS)

  return {
    remove() {
      observer.disconnect()
      window.clearTimeout(timer)
      unmount()
      host.remove()
    },
  }
}
