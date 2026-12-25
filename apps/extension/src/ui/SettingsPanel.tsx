import { forwardRef, useEffect, useId, useRef, type Ref } from 'react'
import type { InterfaceTextCode } from 'core'
import { NoiseType } from '../domain/NoiseType'
import { Text, useFilledAttributes, useText } from './interfaceTexts'

/** 快速切換的按鍵與功能。 */
const SWITCH_KEYS: ReadonlyArray<{
  readonly key: string
  readonly name: InterfaceTextCode
}> = [
  { key: 'A', name: 'extension.quickSwitch.previous' },
  { key: 'S', name: 'extension.quickSwitch.replay' },
  { key: 'D', name: 'extension.quickSwitch.next' },
]

const NOISE_NAMES: Readonly<Record<NoiseType, InterfaceTextCode>> = {
  [NoiseType.WHITE_NOISE]: 'extension.settings.noiseWhite',
  [NoiseType.CAFE_CHATTER]: 'extension.settings.noiseCafe',
  [NoiseType.STREET]: 'extension.settings.noiseStreet',
  [NoiseType.RAIN]: 'extension.settings.noiseRain',
}

interface NoiseSettingsProps {
  readonly noiseEnabled: boolean
  readonly onNoiseEnabled: (on: boolean) => void
  readonly noiseType: NoiseType
  readonly onNoiseType: (type: NoiseType) => void
  readonly noiseVolume: number
  readonly onNoiseVolume: (volume: number) => void
  readonly noiseUnplayable: boolean
  readonly onNoiseRetry: () => void
}

interface SettingsPanelProps extends NoiseSettingsProps {
  readonly showTranslation: boolean
  readonly onShowTranslation: (on: boolean) => void
  readonly quickSwitchEnabled: boolean
  readonly onQuickSwitch: (on: boolean) => void
}

/** 「背景噪音」的開關、無法播放的訊息、種類與噪音音量。 */
function NoiseSettingsGroup({
  noiseEnabled,
  onNoiseEnabled,
  noiseType,
  onNoiseType,
  noiseVolume,
  onNoiseVolume,
  noiseUnplayable,
  onNoiseRetry,
}: NoiseSettingsProps) {
  const t = useText()
  const filled = useFilledAttributes()
  const typeId = useId()
  const volumeId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const retryFocused = useRef(false)
  // 焦點在「重試」上而訊息消失時，焦點移到「背景噪音」的開關
  useEffect(() => {
    if (!noiseUnplayable && retryFocused.current) {
      retryFocused.current = false
      toggleRef.current?.focus()
    }
  }, [noiseUnplayable])
  const percent = `${noiseVolume}%`
  return (
    <div className="lf-settings-group">
      <SettingToggle
        label="extension.settings.noise"
        testId="ext-settings-noise"
        checked={noiseEnabled}
        onChange={onNoiseEnabled}
        ref={toggleRef}
      />
      {noiseUnplayable && (
        <div className="lf-settings-error">
          <strong role="alert" data-testid="ext-settings-noise-error">
            <Text code="extension.settings.noiseFailed" />
          </strong>
          <button
            type="button"
            ref={retryRef}
            data-testid="ext-settings-noise-retry"
            aria-label={t('extension.settings.noiseRetryName')}
            onFocus={() => (retryFocused.current = true)}
            onBlur={(event) => {
              if (event.relatedTarget !== null) {
                retryFocused.current = false
              }
            }}
            onClick={onNoiseRetry}
          >
            <Text code="common.retry" />
          </button>
        </div>
      )}
      <div className="lf-settings-row">
        <label htmlFor={typeId} data-testid="ext-settings-noise-type-label">
          <Text code="extension.settings.noiseType" />
        </label>
        <select
          id={typeId}
          data-testid="ext-settings-noise-type"
          value={noiseType}
          onChange={(event) => onNoiseType(event.target.value as NoiseType)}
        >
          {Object.values(NoiseType).map((type) => (
            <option key={type} value={type} {...filled(NOISE_NAMES[type])}>
              {t(NOISE_NAMES[type])}
            </option>
          ))}
        </select>
      </div>
      <div className="lf-settings-row">
        <label htmlFor={volumeId} data-testid="ext-settings-noise-volume-label">
          <Text code="extension.settings.noiseVolume" />
        </label>
        <span
          className="lf-settings-value"
          data-testid="ext-settings-noise-volume"
        >
          {percent}
        </span>
      </div>
      <input
        id={volumeId}
        className="lf-settings-slider"
        data-testid="ext-settings-noise-volume-slider"
        type="range"
        min={0}
        max={100}
        step={1}
        value={noiseVolume}
        aria-valuetext={percent}
        onChange={(event) => onNoiseVolume(Number(event.target.value))}
      />
    </div>
  )
}

/** 一列設定：名稱與切換開關。 */
function SettingToggle({
  label,
  testId,
  checked,
  onChange,
  ref,
}: {
  readonly label: InterfaceTextCode
  readonly testId: string
  readonly checked: boolean
  readonly onChange: (on: boolean) => void
  readonly ref?: Ref<HTMLButtonElement>
}) {
  const labelId = useId()
  return (
    <div className="lf-settings-row">
      <span id={labelId} data-testid={`${testId}-label`}>
        <Text code={label} />
      </span>
      <button
        type="button"
        className="lf-toggle"
        data-testid={testId}
        ref={ref}
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
      />
    </div>
  )
}

/** 插件設定面板：「顯示字幕翻譯」「快速切換」與「背景噪音」（20261218-234241/UI-01、20261223-190509/UI-01）。 */
export const SettingsPanel = forwardRef<HTMLDivElement, SettingsPanelProps>(
  function SettingsPanel(
    {
      showTranslation,
      onShowTranslation,
      quickSwitchEnabled,
      onQuickSwitch,
      ...noise
    },
    ref,
  ) {
    const t = useText()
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
        aria-label={t('extension.settings.title')}
        ref={ref}
        // 焦點在設定控制項上時，按鍵不觸發 YouTube 的快捷鍵
        onKeyDown={(event) => {
          if (event.key !== 'Escape') {
            event.stopPropagation()
          }
        }}
      >
        <p className="lf-settings-title" data-testid="ext-settings-title">
          <Text code="extension.settings.title" />
        </p>
        <div className="lf-settings-content" data-testid="ext-settings-content">
          <div className="lf-settings-group">
            <SettingToggle
              label="extension.settings.showTranslation"
              testId="ext-settings-show-translation"
              checked={showTranslation}
              onChange={onShowTranslation}
              ref={toggleRef}
            />
          </div>
          <div className="lf-settings-group">
            <SettingToggle
              label="extension.settings.quickSwitch"
              testId="ext-settings-quick-switch"
              checked={quickSwitchEnabled}
              onChange={onQuickSwitch}
            />
            <div className="lf-settings-keys" data-testid="ext-settings-keys">
              {SWITCH_KEYS.map(({ key, name }) => (
                <span
                  key={key}
                  className="lf-settings-key"
                  data-testid="ext-settings-key-item"
                >
                  <kbd data-testid="ext-settings-key">{key}</kbd>
                  <span data-testid="ext-settings-key-name">
                    <Text code={name} />
                  </span>
                </span>
              ))}
            </div>
            <p
              className="lf-settings-note"
              data-testid="ext-settings-shadowing-keys"
            >
              <Text code="extension.settings.shadowingKeys" />
            </p>
          </div>
          <NoiseSettingsGroup {...noise} />
        </div>
      </div>
    )
  },
)
