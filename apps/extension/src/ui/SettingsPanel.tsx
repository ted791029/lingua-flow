import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type FocusEvent,
  type Ref,
  type RefObject,
} from 'react'
import type { InterfaceTextCode } from 'core'
import { ListeningInterference } from '../domain/ListeningInterference'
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

const INTERFERENCE_NAMES: Readonly<
  Record<ListeningInterference, InterfaceTextCode>
> = {
  [ListeningInterference.OFF]: 'extension.settings.interferenceOff',
  [ListeningInterference.BLUR]: 'extension.settings.interferenceBlur',
  [ListeningInterference.NOISE]: 'extension.settings.interferenceNoise',
}

interface InterferenceSettingsProps {
  readonly interference: ListeningInterference
  readonly onInterference: (option: ListeningInterference) => void
  readonly shadowingEnabled: boolean
  readonly blurUnavailable: boolean
  readonly onBlurRetry: () => void
  readonly blurLevel: number
  readonly onBlurLevel: (level: number) => void
  readonly noiseVolume: number
  readonly onNoiseVolume: (volume: number) => void
  readonly noiseUnplayable: boolean
  readonly onNoiseRetry: () => void
}

interface SettingsPanelProps extends InterferenceSettingsProps {
  readonly showTranslation: boolean
  readonly onShowTranslation: (on: boolean) => void
  readonly quickSwitchEnabled: boolean
  readonly onQuickSwitch: (on: boolean) => void
}

/** 焦點在可能消失的元素上而它消失時，焦點移到 `fallback`。 */
function useFocusFallback(fallback: RefObject<HTMLElement | null>) {
  const focused = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (focused.current !== null && !focused.current.isConnected) {
      focused.current = null
      fallback.current?.focus()
    }
  })
  return {
    onFocus: (event: FocusEvent<HTMLElement>) => {
      focused.current = event.currentTarget
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      // 元素被移除時沒有下一個焦點，要留著記錄
      if (event.relatedTarget !== null) {
        focused.current = null
      }
    },
  }
}

/** 「聽力干擾」無法使用的一列：左側錯誤標題，右側「重試」。 */
function InterferenceError({
  title,
  testId,
  retryName,
  announced = false,
  focusHandlers,
  onRetry,
}: {
  readonly title: InterfaceTextCode
  /** 標題與重試鈕的 testid 是它加上 `-error` 與 `-retry`。 */
  readonly testId: string
  readonly retryName?: string
  /** 出現時由輔助科技讀出。 */
  readonly announced?: boolean
  readonly focusHandlers: ReturnType<typeof useFocusFallback>
  readonly onRetry: () => void
}) {
  return (
    <div className="lf-settings-error">
      <strong
        role={announced ? 'alert' : undefined}
        data-testid={`${testId}-error`}
      >
        <Text code={title} />
      </strong>
      <button
        type="button"
        data-testid={`${testId}-retry`}
        aria-label={retryName}
        {...focusHandlers}
        onClick={onRetry}
      >
        <Text code="common.retry" />
      </button>
    </div>
  )
}

/** 一組百分比滑桿：名稱與百分比一列，下方是 0～100%、每格 1% 的滑桿。 */
function SettingSlider({
  label,
  testId,
  value,
  focusHandlers,
  onChange,
}: {
  readonly label: InterfaceTextCode
  /** 百分比的 testid；名稱與滑桿的 testid 是它加上 `-label` 與 `-slider`。 */
  readonly testId: string
  readonly value: number
  readonly focusHandlers: ReturnType<typeof useFocusFallback>
  readonly onChange: (value: number) => void
}) {
  const sliderId = useId()
  const percent = `${value}%`
  return (
    <>
      <div className="lf-settings-row">
        <label htmlFor={sliderId} data-testid={`${testId}-label`}>
          <Text code={label} />
        </label>
        <span className="lf-settings-value" data-testid={testId}>
          {percent}
        </span>
      </div>
      <input
        id={sliderId}
        className="lf-settings-slider"
        data-testid={`${testId}-slider`}
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-valuetext={percent}
        {...focusHandlers}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </>
  )
}

/** 「聽力干擾」的選單、跟讀時的說明或無法使用的訊息，以及模糊程度或噪音音量。 */
function InterferenceSettingsGroup({
  interference,
  onInterference,
  shadowingEnabled,
  blurUnavailable,
  onBlurRetry,
  blurLevel,
  onBlurLevel,
  noiseVolume,
  onNoiseVolume,
  noiseUnplayable,
  onNoiseRetry,
}: InterferenceSettingsProps) {
  const t = useText()
  const filled = useFilledAttributes()
  const selectId = useId()
  const selectRef = useRef<HTMLSelectElement>(null)
  const focusHandlers = useFocusFallback(selectRef)
  return (
    <div className="lf-settings-group">
      <div className="lf-settings-row">
        <label htmlFor={selectId} data-testid="ext-settings-interference-label">
          <Text code="extension.settings.interference" />
        </label>
        <select
          id={selectId}
          ref={selectRef}
          data-testid="ext-settings-interference"
          value={interference}
          onChange={(event) =>
            onInterference(event.target.value as ListeningInterference)
          }
        >
          {Object.values(ListeningInterference).map((option) => (
            <option
              key={option}
              value={option}
              {...filled(INTERFERENCE_NAMES[option])}
            >
              {t(INTERFERENCE_NAMES[option])}
            </option>
          ))}
        </select>
      </div>
      {shadowingEnabled ? (
        <p
          className="lf-settings-note"
          data-testid="ext-settings-interference-note"
        >
          <Text code="extension.settings.interferenceShadowing" />
        </p>
      ) : (
        <>
          {blurUnavailable && (
            <InterferenceError
              title="extension.settings.blurFailed"
              testId="ext-settings-blur"
              focusHandlers={focusHandlers}
              onRetry={onBlurRetry}
            />
          )}
          {noiseUnplayable && (
            <InterferenceError
              title="extension.settings.noiseFailed"
              testId="ext-settings-noise"
              retryName={t('extension.settings.noiseRetryName')}
              announced
              focusHandlers={focusHandlers}
              onRetry={onNoiseRetry}
            />
          )}
        </>
      )}
      {interference === ListeningInterference.BLUR && (
        <SettingSlider
          label="extension.settings.blurLevel"
          testId="ext-settings-blur-level"
          value={blurLevel}
          focusHandlers={focusHandlers}
          onChange={onBlurLevel}
        />
      )}
      {interference === ListeningInterference.NOISE && (
        <SettingSlider
          label="extension.settings.noiseVolume"
          testId="ext-settings-noise-volume"
          value={noiseVolume}
          focusHandlers={focusHandlers}
          onChange={onNoiseVolume}
        />
      )}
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

/** 插件設定面板：「顯示字幕翻譯」「快速切換」與「聽力干擾」（20261218-234241/UI-01、20261223-190509/UI-01、20261225-154448/UI-01）。 */
export const SettingsPanel = forwardRef<HTMLDivElement, SettingsPanelProps>(
  function SettingsPanel(
    {
      showTranslation,
      onShowTranslation,
      quickSwitchEnabled,
      onQuickSwitch,
      ...interference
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
          <InterferenceSettingsGroup {...interference} />
        </div>
      </div>
    )
  },
)
