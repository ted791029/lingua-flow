import { Fragment, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { InterfaceTextCode } from 'core'
import type { DisplaySentence } from '../domain/DisplaySentence'
import { ShadowingAction } from '../domain/ShadowingAction'
import type { ShadowingResult } from '../domain/ShadowingResult'
import { TranslationStatus } from '../domain/TranslationStatus'
import { focusPlayer } from './focusPlayer'
import {
  Text,
  useFilledAttributes,
  useInterfaceTexts,
  useText,
} from './interfaceTexts'
import type { ShadowingBoxView } from './PluginUi'
import type { ShadowingButton } from './ShadowingButton'
import { selfCheckText, translationStatusText } from './shadowingTexts'
import { SETTINGS_URL } from './texts'

/** 沒有分詞結果時整句當成一段文字。 */
function Original({
  display,
  result,
}: {
  readonly display: DisplaySentence
  readonly result: ShadowingResult
}) {
  const t = useText()
  const parts = display.getParts()
  return (
    <div
      className="lf-original lf-result-original"
      data-testid="ext-shadowing-result-original"
      lang={display.getLanguageTag()}
      dir="auto"
    >
      {parts.length === 0
        ? display.text
        : parts.map((part, index) => {
            const text = part.getText()
            if (!display.getWords().includes(part)) {
              return text
            }
            const missed = result.isUnrecognized(part)
            return (
              <span
                key={index}
                className="lf-result-word"
                data-testid="ext-shadowing-word"
                data-missed={missed ? 'true' : undefined}
                title={missed ? t('extension.shadowing.missed') : undefined}
              >
                {text}
                {missed && (
                  // 只給讀螢幕軟體；以屬性提供，不改變原文的文字內容
                  <span
                    className="lf-visually-hidden"
                    role="img"
                    aria-label={t('extension.shadowing.missedName')}
                  />
                )}
              </span>
            )
          })}
    </div>
  )
}

/** 聽到的內容：一段文字，內容放在翻譯決定的位置，其餘文字是標題。 */
function Heard({ children }: { readonly children: ReactNode }) {
  const text = useInterfaceTexts().textOf('extension.shadowing.heard')
  const filled = useFilledAttributes()('extension.shadowing.heard')
  return (
    <p className="lf-shadow-note">
      {text.displayParts<ReactNode>({ heard: children }).map((part, index) =>
        typeof part === 'string' ? (
          <strong
            key={index}
            data-testid="ext-shadowing-heard-label"
            {...filled}
          >
            {part}
          </strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </p>
  )
}

function Result({ box }: { readonly box: ShadowingBoxView }) {
  const { result, translationStatus } = box
  if (result === null) {
    return null
  }
  const translations = result.getTranslations()
  const heard = result.getHeardText()
  return (
    <div data-testid="ext-shadowing-result">
      {result.getDisplaySentences().map((display) => (
        <Original key={display.startMs} display={display} result={result} />
      ))}
      {translations.map(({ status, text }, index) =>
        status === TranslationStatus.READY ? (
          <div
            key={index}
            className="lf-translation"
            data-testid="ext-shadowing-result-translation"
            lang={box.nativeLanguage ?? undefined}
          >
            {text}
          </div>
        ) : (
          translationStatus !== null &&
          // 尚未設定母語和翻譯的段數無關，只提示一次
          (status !== TranslationStatus.NATIVE_LANGUAGE_UNSET ||
            index === 0) && (
            <TranslationNote
              key={index}
              status={status}
              sourceLanguage={translationStatus.sourceLanguage}
              nativeLanguage={translationStatus.nativeLanguage}
            />
          )
        ),
      )}
      {(result.isComparing() || heard !== null) && (
        <Heard>
          {result.isComparing() ? (
            <span data-testid="ext-shadowing-heard-loading">
              <Text code="extension.shadowing.heardLoading" />
            </span>
          ) : (
            <span
              data-testid="ext-shadowing-heard"
              lang={result.getDisplaySentences()[0]?.getLanguageTag()}
            >
              {heard}
            </span>
          )}
        </Heard>
      )}
    </div>
  )
}

/** 一段原文還沒有翻譯的提示，在這段翻譯的位置。 */
function TranslationNote({
  status,
  sourceLanguage,
  nativeLanguage,
}: NonNullable<ShadowingBoxView['translationStatus']>) {
  const text = translationStatusText(
    useInterfaceTexts(),
    status,
    sourceLanguage,
    nativeLanguage,
  )
  return (
    text !== null && (
      <div className="lf-status">
        <div data-testid="ext-shadowing-result-status">
          <Text {...text.title} />
        </div>
        <div
          className="lf-status-detail"
          data-testid="ext-shadowing-result-status-detail"
        >
          <Text {...text.detail} />
        </div>
        {status === TranslationStatus.NATIVE_LANGUAGE_UNSET && (
          <a
            className="lf-caption-button"
            data-testid="ext-shadowing-open-settings"
            href={SETTINGS_URL}
            target="_blank"
            rel="noreferrer"
          >
            <Text code="extension.openSettings" />
          </a>
        )}
      </div>
    )
  )
}

function ActionButton({
  testId,
  keyName,
  label,
  enabled,
  primary,
  onPress,
}: {
  readonly testId: string
  readonly keyName: string
  readonly label: InterfaceTextCode
  readonly enabled: boolean
  readonly primary?: boolean
  readonly onPress: () => void
}): ReactNode {
  const t = useText()
  return (
    <button
      type="button"
      className={
        primary === true
          ? 'lf-caption-button lf-shadow-button lf-primary'
          : 'lf-caption-button lf-shadow-button'
      }
      data-testid={testId}
      aria-label={`${keyName} ${t(label)}`}
      aria-keyshortcuts={keyName}
      aria-disabled={enabled ? undefined : true}
      onClick={() => {
        if (enabled) {
          onPress()
        }
      }}
    >
      <kbd data-testid="ext-shadowing-key">{keyName}</kbd>
      <Text code={label} />
    </button>
  )
}

const BUTTON_TEST_IDS: Readonly<Record<ShadowingAction, string>> = {
  [ShadowingAction.REPLAY]: 'ext-shadowing-replay',
  [ShadowingAction.START_RECORDING]: 'ext-shadowing-record',
  [ShadowingAction.STOP_RECORDING]: 'ext-shadowing-record',
  [ShadowingAction.SHOW_ANSWER]: 'ext-shadowing-check',
  [ShadowingAction.MERGE_NEXT]: 'ext-shadowing-merge',
  [ShadowingAction.GO_TO_NEXT]: 'ext-shadowing-next',
}

/** 影片因跟讀停下時字幕位置的提示、結果與按鈕（20261221-205519/UI-04）。 */
export function ShadowingBox({
  box,
  onPress,
}: {
  readonly box: ShadowingBoxView
  readonly onPress: (button: ShadowingButton) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const t = useText()
  const texts = useInterfaceTexts()

  // 跟讀框因繼續播放而消失時，焦點在框內就移回播放器
  useLayoutEffect(() => {
    const element = ref.current
    return () => {
      const root = element?.getRootNode()
      const active =
        root instanceof ShadowRoot || root instanceof Document
          ? root.activeElement
          : null
      if (active !== null && element?.contains(active) === true) {
        focusPlayer()
      }
    }
  }, [])

  const selfCheck =
    box.selfCheck === null
      ? null
      : selfCheckText(texts, box.selfCheck.reason, box.selfCheck.language)

  return (
    <div
      className="lf-subtitle lf-shadowing"
      data-testid="ext-shadowing"
      role="group"
      aria-label={t('extension.shadowing.name')}
      ref={ref}
      // 以 Enter 按跟讀的按鈕時，不讓 YouTube 收到
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.stopPropagation()
        }
      }}
    >
      {box.result === null ? (
        <p className="lf-shadow-prompt" data-testid="ext-shadowing-prompt">
          <Text code="extension.shadowing.prompt" />
        </p>
      ) : (
        <Result box={box} />
      )}
      {box.nothingHeard && (
        <p className="lf-shadow-note">
          <strong data-testid="ext-shadowing-no-sound">
            <Text code="extension.shadowing.noSound" />
          </strong>
          <span data-testid="ext-shadowing-no-sound-detail">
            <Text code="extension.shadowing.noSoundDetail" />
          </span>
        </p>
      )}
      {selfCheck !== null && (
        <p className="lf-shadow-note" data-testid="ext-shadowing-self-check">
          <Text
            code="extension.shadowing.selfCheck"
            values={{
              reason: (
                <span data-testid="ext-shadowing-self-check-reason">
                  <Text {...selfCheck.reason} />
                </span>
              ),
              howTo: <Text {...selfCheck.howTo} />,
            }}
          />
        </p>
      )}
      <div
        className="lf-shadow-actions"
        data-testid="ext-shadowing-actions"
        role="group"
        aria-label={t('extension.shadowing.actionsName')}
      >
        {box.buttons.map((button) => (
          <ActionButton
            key={button.getKey()}
            testId={BUTTON_TEST_IDS[button.action]}
            keyName={button.getKey()}
            label={button.getLabel()}
            enabled={button.isEnabled()}
            primary={button.action === ShadowingAction.SHOW_ANSWER}
            onPress={() => onPress(button)}
          />
        ))}
      </div>
    </div>
  )
}
