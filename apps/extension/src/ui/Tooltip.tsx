import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, ReactNode, RefObject } from 'react'

/** 說明文字與按鈕、播放器邊緣的間距。 */
const GAP = 8

/** 說明文字什麼時候出現：滑鼠移入或鍵盤聚焦時顯示，按 Esc 收起。 */
export function useTooltip() {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const shown = (hovered || focused) && !dismissed

  useEffect(() => {
    if (!shown) {
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDismissed(true)
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [shown])

  return {
    shown,
    blur: () => setFocused(false),
    triggerProps: {
      onPointerEnter: () => {
        setHovered(true)
        setDismissed(false)
      },
      onPointerLeave: () => setHovered(false),
      onFocus: (event: FocusEvent) => {
        setFocused(event.currentTarget.matches(':focus-visible'))
        setDismissed(false)
      },
      onBlur: () => setFocused(false),
    },
  }
}

/** 控制列按鈕的說明文字：用 popover 疊在最上層，不被控制列裁切。 */
export function Tooltip({
  id,
  testId,
  anchorRef,
  shown,
  children,
}: {
  readonly id: string
  readonly testId: string
  readonly anchorRef: RefObject<HTMLElement | null>
  readonly shown: boolean
  readonly children: ReactNode
}) {
  const tipRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const tip = tipRef.current
    const button = anchorRef.current
    if (tip === null || button === null) {
      return
    }
    if (!shown) {
      if (tip.matches(':popover-open')) {
        tip.hidePopover()
      }
      return
    }
    if (!tip.matches(':popover-open')) {
      tip.showPopover()
    }
    const anchor = button.getBoundingClientRect()
    const player = document
      .querySelector('#movie_player')
      ?.getBoundingClientRect()
    const min = (player?.left ?? 0) + GAP
    const max = (player?.right ?? window.innerWidth) - GAP - tip.offsetWidth
    const centered = anchor.left + anchor.width / 2 - tip.offsetWidth / 2
    tip.style.left = `${Math.max(min, Math.min(centered, max))}px`
    // 找不到控制列而疊在播放器右上角時，說明放在按鈕下方
    const root = button.getRootNode()
    const below =
      root instanceof ShadowRoot &&
      (root.host as HTMLElement).dataset.fallback === 'true'
    tip.style.top = below
      ? `${anchor.bottom + GAP}px`
      : `${anchor.top - GAP - tip.offsetHeight}px`
  })

  return (
    <div
      ref={tipRef}
      id={id}
      className="lf-tip"
      data-testid={testId}
      role="tooltip"
      popover="manual"
    >
      {children}
    </div>
  )
}
