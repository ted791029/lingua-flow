import { strings } from './strings'

interface SwitchButtonProps {
  readonly on: boolean
  readonly onToggle: () => void
}

/** 播放器上的開關（UI-01）。 */
export function SwitchButton({ on, onToggle }: SwitchButtonProps) {
  return (
    <button
      type="button"
      className="lf-switch"
      data-testid="ext-switch"
      role="switch"
      aria-checked={on}
      aria-label={strings.switchName}
      title={on ? strings.switchTitleOn : strings.switchTitleOff}
      onClick={onToggle}
    >
      <span className="lf-switch-dot" aria-hidden="true" />
      {strings.switchLabel}
    </button>
  )
}
