import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { SubtitleSession } from '../application/translateSubtitles'
import { SubtitleOverlay } from './SubtitleOverlay'
import { ExplanationPanel } from './ExplanationPanel'
import { SwitchButton } from './SwitchButton'
import { strings } from './strings'

/** 隱藏 YouTube 原本字幕的樣式（開關關閉時移除）。 */
const HIDE_ORIGINAL_STYLE_ID = 'linguaflow-hide-original-caption'
const HIDE_ORIGINAL_CSS =
  '.ytp-caption-window-container { display: none !important; }'

export function App({ session }: { readonly session: SubtitleSession }) {
  const view = useSyncExternalStore(session.subscribe, () => session.view())
  const panelView = useSyncExternalStore(session.panel.subscribe, () =>
    session.panel.view(),
  )
  const subtitleRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // 影片播放時依位置更新目前句
  useEffect(() => {
    if (!view.switchOn) {
      return
    }
    let frame = requestAnimationFrame(function update() {
      session.refresh()
      frame = requestAnimationFrame(update)
    })
    return () => cancelAnimationFrame(frame)
  }, [session, view.switchOn])

  // 插件已有目前字幕軌的內容時才隱藏 YouTube 原本的字幕
  useEffect(() => {
    if (!view.hideOriginalCaption) {
      return
    }
    const style = document.createElement('style')
    style.id = HIDE_ORIGINAL_STYLE_ID
    style.textContent = HIDE_ORIGINAL_CSS
    document.documentElement.appendChild(style)
    return () => style.remove()
  }, [view.hideOriginalCaption])

  // 滑鼠移動（座標改變）後在字幕框內或框外
  useEffect(() => {
    const moved = (event: MouseEvent) => {
      const box = subtitleRef.current
      const panel = panelRef.current
      const path = event.composedPath()
      session.mouseMoved(
        (box !== null && path.includes(box)) ||
          (panel !== null && path.includes(panel)),
      )
    }
    const left = () => session.mouseMoved(false)
    document.addEventListener('mousemove', moved, true)
    document.documentElement.addEventListener('mouseleave', left)
    return () => {
      document.removeEventListener('mousemove', moved, true)
      document.documentElement.removeEventListener('mouseleave', left)
    }
  }, [session])

  return (
    <div className="lf-root">
      <SwitchButton
        on={view.switchOn}
        onToggle={() => void session.toggleSwitch()}
      />
      {view.serviceNotice !== null && (
        <div
          className="lf-notice lf-service-notice"
          data-testid="ext-service-notice"
          role="status"
        >
          <div
            className="lf-notice-title"
            data-testid="ext-service-notice-title"
          >
            {view.serviceNotice === 'unreachable'
              ? strings.serviceUnreachableTitle
              : strings.serviceErrorTitle}
          </div>
          <div
            className="lf-notice-detail"
            data-testid="ext-service-notice-detail"
          >
            {view.serviceNotice === 'unreachable'
              ? strings.serviceUnreachableDetail
              : strings.serviceErrorDetail}
          </div>
        </div>
      )}
      {view.notice !== null && (
        <div
          className="lf-notice"
          data-testid="ext-caption-notice"
          role="status"
        >
          <div
            className="lf-notice-title"
            data-testid="ext-caption-notice-title"
          >
            {view.notice === 'captionsOff'
              ? strings.captionsOffTitle
              : strings.noContentTitle}
          </div>
          <div
            className="lf-notice-detail"
            data-testid="ext-caption-notice-detail"
          >
            {view.notice === 'captionsOff'
              ? strings.captionsOffDetail
              : strings.noContentDetail}
          </div>
        </div>
      )}
      {view.subtitle !== null && (
        <SubtitleOverlay
          ref={subtitleRef}
          subtitle={view.subtitle}
          onSelect={(text, type) => session.select(text, type)}
        />
      )}
      {panelView !== null && (
        <ExplanationPanel
          ref={panelRef}
          view={panelView}
          panel={session.panel}
        />
      )}
    </div>
  )
}
