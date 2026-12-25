import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { SubtitleOverlay, wordIndexOf } from './SubtitleOverlay'
import { ExplanationPanel } from './ExplanationPanel'
import { usePluginView, type PluginUi, type ScreenPosition } from './PluginUi'
import { SettingsPanel } from './SettingsPanel'
import { QuickSwitchHint } from './QuickSwitchHint'
import { ShadowingBox } from './ShadowingBox'
import {
  conditionText,
  recordingTimeText,
  shadowingStrings,
} from './shadowingStrings'
import { CONTROLS_HOST_ID } from '../adapter/youtube/controlBar'
import { YouTube } from '../adapter/youtube/YouTube'
import { strings } from './strings'

export function App({ ui }: { readonly ui: PluginUi }) {
  const view = usePluginView(ui)
  const settingsOpen = view.settingsPanel !== null
  const rootRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)
  const [settingsStyle, setSettingsStyle] = useState<CSSProperties>({})
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})
  const subtitleRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // 影片播放時依位置更新目前句
  useEffect(() => {
    if (!view.switchOn) {
      return
    }
    let frame = requestAnimationFrame(function update() {
      ui.refresh()
      frame = requestAnimationFrame(update)
    })
    return () => cancelAnimationFrame(frame)
  }, [ui, view.switchOn])

  // 翻譯等待使用者操作時，在頁面任何地方點擊或按鍵就開始
  useEffect(() => {
    if (!view.switchOn) {
      return
    }
    const acted = () => ui.userActed()
    document.addEventListener('click', acted, true)
    document.addEventListener('keydown', acted, true)
    return () => {
      document.removeEventListener('click', acted, true)
      document.removeEventListener('keydown', acted, true)
    }
  }, [ui, view.switchOn])

  // 插件已有目前字幕軌的內容時才隱藏 YouTube 原本的字幕
  useEffect(() => {
    if (!view.replacesOriginalCaption) {
      return
    }
    const style = new YouTube().hideSubtitle()
    return () => style.remove()
  }, [view.replacesOriginalCaption])

  // 設定面板貼在控制列上方、右緣對齊設定按鈕；控制列的備援位置在播放器右上角時貼在它下方（R-05）
  useLayoutEffect(() => {
    const root = rootRef.current
    const host = document.getElementById(CONTROLS_HOST_ID)
    if (!settingsOpen || root === null || host === null) {
      return
    }
    const place = () => {
      const player = root.getBoundingClientRect()
      const bar = host.getBoundingClientRect()
      // 與整條控制列相隔 8px；按鈕比控制列矮，不能從按鈕的上緣算
      const controlsTop =
        host.parentElement?.getBoundingClientRect().top ?? bar.top
      // 播放器太窄時往內移，距播放器左右邊緣各 8px
      const width = settingsRef.current?.offsetWidth ?? 0
      const right = Math.max(
        8,
        Math.min(
          Math.round(player.right - bar.right),
          Math.round(player.width - width - 8),
        ),
      )
      const fallback = host.dataset.fallback === 'true'
      const offset = fallback
        ? Math.round(bar.bottom - player.top + 8)
        : Math.round(player.bottom - controlsTop + 8)
      setSettingsStyle({
        right,
        [fallback ? 'top' : 'bottom']: offset,
        // 最高到播放器邊緣減 8px；超過時只捲動標題下方的內容
        '--lf-settings-max': `${Math.max(80, Math.round(player.height - offset - 8))}px`,
      } as CSSProperties)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
  }, [settingsOpen])

  // 按 Esc 或在設定面板與設定按鈕以外按下滑鼠時關閉設定面板
  useEffect(() => {
    if (!settingsOpen) {
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        ui.closeSettingsPanel()
        // 以 Esc 關閉時焦點回到設定按鈕
        document
          .getElementById(CONTROLS_HOST_ID)
          ?.shadowRoot?.querySelector<HTMLElement>(
            '[data-testid="ext-settings-button"]',
          )
          ?.focus()
      }
    }
    const isInside = (event: Event) =>
      event
        .composedPath()
        .some(
          (target) =>
            target instanceof HTMLElement &&
            target.dataset.lfSettings !== undefined,
        )
    const onOutside = (event: Event) => {
      if (!isInside(event)) {
        ui.closeSettingsPanel()
      }
    }
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onOutside, true)
    // 焦點移到設定面板與設定按鈕以外時關閉
    document.addEventListener('focusin', onOutside, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onOutside, true)
      document.removeEventListener('focusin', onOutside, true)
    }
  }, [ui, settingsOpen])

  // 解釋面板貼在整個字幕框的上方、水平置中於選取的內容，距播放器邊緣 8px 以內（20261218-234241/UI-03「面板的位置」）
  const selectedKey = view.subtitle?.selected
    ? `${view.subtitle.selected.first}-${view.subtitle.selected.last}`
    : ''
  const hasPanel = view.panel !== null
  const hasSubtitle = view.subtitle !== null
  const panelAnchor = useRef<{ top: number; center: number } | null>(null)
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!hasPanel || root === null) {
      panelAnchor.current = null
      return
    }
    const place = () => {
      const panel = panelRef.current
      const box = subtitleRef.current
      if (panel === null) {
        return
      }
      const area = root.getBoundingClientRect()
      const kept = panelAnchor.current
      if (box !== null) {
        const top = box.getBoundingClientRect().top - area.top
        const words = Array.from(
          root.querySelectorAll<HTMLElement>('[data-selected="true"]'),
        ).map((word) => word.getBoundingClientRect())
        if (words.length > 0) {
          const left = Math.min(...words.map((rect) => rect.left))
          const right = Math.max(...words.map((rect) => rect.right))
          panelAnchor.current = { top, center: (left + right) / 2 - area.left }
        } else {
          // 字幕換句後留在原位置；新的字幕框比較高時往上移，不蓋住字幕
          panelAnchor.current = {
            top: kept === null ? top : Math.min(kept.top, top),
            center: kept === null ? area.width / 2 : kept.center,
          }
        }
      }
      const anchor = panelAnchor.current
      if (anchor === null) {
        return
      }
      const width = panel.offsetWidth
      setPanelStyle({
        left: Math.max(
          8,
          Math.min(anchor.center - width / 2, area.width - 8 - width),
        ),
        bottom: area.height - anchor.top,
        maxHeight: Math.max(48, anchor.top - 8),
      })
    }
    place()
    // 播放器大小改變，或翻譯準備好而字幕框變高時，跟著重新計算
    const observer = new ResizeObserver(place)
    observer.observe(root)
    if (subtitleRef.current !== null) {
      observer.observe(subtitleRef.current)
    }
    return () => observer.disconnect()
  }, [hasPanel, hasSubtitle, selectedKey, view.subtitle?.original])

  useEffect(() => {
    ui.watchSubtitleHover(() => subtitleRef.current?.matches(':hover') === true)
  }, [ui])

  // 滑鼠移動後所在的位置：詞、字幕框內沒有詞的地方、解釋面板，或這些以外；座標沒變的移動（版面改變產生的）不計停留
  useEffect(() => {
    let last: { x: number; y: number } | null = null
    const moved = (event: MouseEvent) => {
      const path = event.composedPath()
      const word = wordIndexOf(event)
      const box = subtitleRef.current
      const panel = panelRef.current
      let position: ScreenPosition = { kind: 'outside' }
      if (word !== null) {
        position = { kind: 'word', index: word }
      } else if (box !== null && path.includes(box)) {
        position = { kind: 'subtitle' }
      } else if (panel !== null && path.includes(panel)) {
        position = { kind: 'panel' }
      }
      const changed =
        last === null || last.x !== event.clientX || last.y !== event.clientY
      last = { x: event.clientX, y: event.clientY }
      ui.pointerMoved(position, (event.buttons & 1) === 1, changed)
    }
    const left = () => ui.pointerLeft()
    document.addEventListener('mousemove', moved, true)
    document.documentElement.addEventListener('mouseleave', left)
    return () => {
      document.removeEventListener('mousemove', moved, true)
      document.documentElement.removeEventListener('mouseleave', left)
    }
  }, [ui])

  return (
    <div className="lf-root" lang="zh-Hant" ref={rootRef}>
      <div className="lf-notices">
        {view.serviceNotice !== null && (
          <div
            className="lf-notice lf-service-notice"
            data-testid="ext-service-notice"
            role="status"
          >
            <button
              type="button"
              className="lf-notice-close"
              data-testid="ext-service-notice-close"
              aria-label={strings.serviceNoticeCloseName}
              onClick={() => ui.dismissServiceNotice()}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
            <div
              className="lf-notice-title"
              data-testid="ext-service-notice-title"
            >
              {view.serviceNotice === 'unreachable'
                ? strings.serviceUnreachableTitle
                : strings.serviceErrorTitle}
            </div>
            <div data-testid="ext-service-notice-detail">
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
            <div data-testid="ext-caption-notice-detail">
              {view.notice === 'captionsOff'
                ? strings.captionsOffDetail
                : strings.noContentDetail}
            </div>
          </div>
        )}
        {view.shadowing.suspended !== null && (
          <div
            className="lf-notice"
            data-testid="ext-shadowing-notice"
            role="status"
          >
            <div
              className="lf-notice-title"
              data-testid="ext-shadowing-notice-title"
            >
              {shadowingStrings.noticeTitle}
            </div>
            <div data-testid="ext-shadowing-notice-detail">
              <span data-testid="ext-shadowing-paused-reason">
                {conditionText(view.shadowing.suspended)[0]}
              </span>
              。{conditionText(view.shadowing.suspended)[1]}
              {shadowingStrings.noticeSuffix}
            </div>
          </div>
        )}
      </div>
      {view.subtitle !== null && (
        <SubtitleOverlay
          ref={subtitleRef}
          subtitle={view.subtitle}
          dragSelection={view.dragSelection}
          ui={ui}
        />
      )}
      {view.shadowing.box !== null && (
        <ShadowingBox
          box={view.shadowing.box}
          onPress={(button) => ui.pressShadowingButton(button)}
        />
      )}
      {view.shadowing.recordingSeconds !== null && (
        <div className="lf-recording" data-testid="ext-recording">
          <span className="lf-visually-hidden">
            {shadowingStrings.recordingPrefix}
          </span>
          <span
            className="lf-recording-dot"
            data-testid="ext-recording-dot"
            aria-hidden="true"
          />
          <span data-testid="ext-recording-time">
            {recordingTimeText(view.shadowing.recordingSeconds)}
          </span>
        </div>
      )}
      <div
        className="lf-visually-hidden"
        data-testid="ext-shadowing-announcement"
        aria-live="polite"
      >
        {view.shadowing.announcement}
      </div>
      {view.settingsPanel !== null && (
        <div className="lf-settings-anchor" style={settingsStyle}>
          <SettingsPanel
            ref={settingsRef}
            showTranslation={view.settingsPanel.showTranslation}
            onShowTranslation={(on) => void ui.setShowTranslation(on)}
            quickSwitchEnabled={view.settingsPanel.quickSwitchEnabled}
            onQuickSwitch={(on) => void ui.setQuickSwitchEnabled(on)}
            noiseEnabled={view.settingsPanel.noiseEnabled}
            onNoiseEnabled={(on) => void ui.setNoiseEnabled(on)}
            noiseType={view.settingsPanel.noiseType}
            onNoiseType={(type) => void ui.chooseNoiseType(type)}
            noiseVolume={view.settingsPanel.noiseVolume}
            onNoiseVolume={(volume) => void ui.setNoiseVolume(volume)}
            noiseUnplayable={view.settingsPanel.noiseUnplayable}
            onNoiseRetry={() => ui.retryNoise()}
          />
        </div>
      )}
      {view.panel !== null && (
        <ExplanationPanel
          ref={panelRef}
          style={panelStyle}
          view={view.panel}
          actions={ui}
        />
      )}
      {view.switchOn && <QuickSwitchHint message={view.switchHint} />}
    </div>
  )
}
