import type { SwitchHint } from '../application/port/QuickSwitchScreen'
import { Text } from './interfaceTexts'

/** 播放器上方的快速切換提示；外層的狀態區一直存在，輔助科技才會播報（UI-04）。 */
export function QuickSwitchHint({
  message,
}: {
  readonly message: SwitchHint | null
}) {
  return (
    <div
      className="lf-switch-status"
      data-testid="ext-quick-switch-status"
      role="status"
    >
      {message !== null && (
        <div className="lf-switch-hint" data-testid="ext-quick-switch-hint">
          <Text code={`extension.quickSwitch.${message}`} />
        </div>
      )}
    </div>
  )
}
