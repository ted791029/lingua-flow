import { useId, useRef } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import type { ShadowingView } from './PluginUi'
import { focusPlayer } from './focusPlayer'
import { Text, useInterfaceTexts, useText } from './interfaceTexts'
import { conditionText } from './shadowingTexts'
import { Tooltip, useTooltip } from './Tooltip'

/**
 * 控制列上的「跟讀」（20261221-205519/UI-01）：只有說話的人圖示，名稱與不能使用的原因寫在說明文字。
 */
export function ShadowingSwitchButton({
  view,
  textsReady,
  onToggle,
}: {
  readonly view: ShadowingView
  /** 介面文字已取得，可以顯示滑鼠移入的說明。 */
  readonly textsReady: boolean
  readonly onToggle: () => void
}) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const tipId = useId()
  const tooltip = useTooltip()
  const t = useText()
  const texts = useInterfaceTexts()
  const unavailable = view.on ? null : view.unavailable
  const condition =
    unavailable === null ? null : conditionText(texts, unavailable)

  const click = (event: ReactMouseEvent) => {
    onToggle()
    // 以滑鼠按時焦點移回播放器，之後按 Space 照播放器原本的用途
    if (event.detail > 0) {
      tooltip.blur()
      focusPlayer()
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="lf-shadow"
        data-testid="ext-shadowing-switch"
        role="switch"
        aria-checked={view.on}
        aria-label={t('extension.shadowing.name')}
        aria-disabled={unavailable === null ? undefined : true}
        aria-describedby={tipId}
        onClick={click}
        {...tooltip.triggerProps}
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
          <path d="M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.8 5.8 0 0 1 .029 2.758L2 20" />
          <path d="M19.8 17.8a7.5 7.5 0 0 0 .003-10.603" />
          <path d="M17 15a3.5 3.5 0 0 0-.025-4.975" />
        </svg>
      </button>
      <Tooltip
        id={tipId}
        testId="ext-shadowing-tooltip"
        anchorRef={buttonRef}
        shown={tooltip.shown && textsReady}
      >
        {condition === null ? (
          <Text
            code={
              view.on
                ? 'extension.shadowing.turnOff'
                : 'extension.shadowing.turnOn'
            }
          />
        ) : (
          <Text
            code="extension.shadowing.unavailable"
            values={{
              reason: (
                <span data-testid="ext-shadowing-unavailable-reason">
                  <Text {...condition.reason} />
                </span>
              ),
              howTo: <Text {...condition.howTo} />,
            }}
          />
        )}
      </Tooltip>
    </>
  )
}
