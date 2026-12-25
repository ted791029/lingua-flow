import { useText } from './interfaceTexts'

interface SettingsButtonProps {
  readonly open: boolean
  /** 介面文字已取得，可以顯示滑鼠移入的說明。 */
  readonly textsReady: boolean
  readonly onToggle: () => void
}

/** 控制列上開關右邊的設定按鈕（20261218-234241/UI-01）。 */
export function SettingsButton({
  open,
  textsReady,
  onToggle,
}: SettingsButtonProps) {
  const name = useText()('extension.settings.title')
  return (
    <button
      type="button"
      className="lf-settings-button"
      data-testid="ext-settings-button"
      data-lf-settings=""
      aria-label={name}
      title={textsReady ? name : undefined}
      aria-expanded={open}
      aria-controls="linguaflow-settings-panel"
      onClick={onToggle}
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
        <line x1="21" x2="14" y1="4" y2="4" />
        <line x1="10" x2="3" y1="4" y2="4" />
        <line x1="21" x2="12" y1="12" y2="12" />
        <line x1="8" x2="3" y1="12" y2="12" />
        <line x1="21" x2="16" y1="20" y2="20" />
        <line x1="12" x2="3" y1="20" y2="20" />
        <line x1="14" x2="14" y1="2" y2="6" />
        <line x1="8" x2="8" y1="10" y2="14" />
        <line x1="16" x2="16" y1="18" y2="22" />
      </svg>
    </button>
  )
}
