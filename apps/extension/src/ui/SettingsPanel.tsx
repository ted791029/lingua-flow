import { forwardRef, useEffect, useId, useRef } from 'react'
import { strings } from './strings'

interface SettingsPanelProps {
  readonly showTranslation: boolean
  readonly onShowTranslation: (on: boolean) => void
}

/** 插件設定面板：目前只有「顯示字幕翻譯」（20261218-234241/UI-01）。 */
export const SettingsPanel = forwardRef<HTMLDivElement, SettingsPanelProps>(
  function SettingsPanel({ showTranslation, onShowTranslation }, ref) {
    const labelId = useId()
    const toggleRef = useRef<HTMLButtonElement>(null)
    // 開啟時焦點移到「顯示字幕翻譯」的切換開關
    useEffect(() => toggleRef.current?.focus(), [])
    return (
      <div
        id="linguaflow-settings-panel"
        className="lf-settings-panel"
        data-testid="ext-settings-panel"
        data-lf-settings=""
        role="dialog"
        aria-label={strings.settingsTitle}
        ref={ref}
      >
        <p className="lf-settings-title" data-testid="ext-settings-title">
          {strings.settingsTitle}
        </p>
        <div className="lf-settings-row">
          <span id={labelId} data-testid="ext-settings-show-translation-label">
            {strings.showTranslationLabel}
          </span>
          <button
            type="button"
            className="lf-toggle"
            data-testid="ext-settings-show-translation"
            ref={toggleRef}
            role="switch"
            aria-checked={showTranslation}
            aria-labelledby={labelId}
            onClick={() => onShowTranslation(!showTranslation)}
          />
        </div>
      </div>
    )
  },
)
