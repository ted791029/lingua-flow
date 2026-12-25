import { useText } from './interfaceTexts'

interface SwitchButtonProps {
  readonly on: boolean
  /** 介面文字已取得，可以顯示滑鼠移入的說明。 */
  readonly textsReady: boolean
  readonly onToggle: () => void
}

/** 播放器上的開關（UI-01）。 */
export function SwitchButton({ on, textsReady, onToggle }: SwitchButtonProps) {
  const t = useText()
  return (
    <button
      type="button"
      className="lf-switch"
      data-testid="ext-switch"
      role="switch"
      aria-checked={on}
      aria-label={t('extension.switch.name')}
      title={
        textsReady
          ? t(on ? 'extension.switch.turnOff' : 'extension.switch.turnOn')
          : undefined
      }
      onClick={onToggle}
    >
      <span className="lf-switch-dot" aria-hidden="true" />
      LF
    </button>
  )
}
