import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  Language,
  PronunciationResult,
  type AddUnavailableReason,
  type InterfaceTextCode,
  type InterfaceTexts,
  type LookupState,
  type Phrase,
  type SaveCompletion,
  type TranslationState,
  type VocabularyStatus,
} from 'core'
import { failureDetail } from './failures'
import { Text, useInterfaceTexts, useText } from './interfaceTexts'
import type { PanelView } from './PluginUi'
import { setScrollable } from './scrollable'
import { Sound } from './Sound'
import { phraseWithLanguages, SETTINGS_URL, STATUS_NAMES } from './texts'

/** 面板上的按鈕轉達給流程的操作。 */
export interface PanelActions {
  dismissPanel(): void
  retryLookUp(): void
  askAi(): void
  chooseStatus(status: VocabularyStatus): void
  retrySaving(): void
  pronounce(): void
  canPronounce(): boolean
  /** 語音清單改變時通知。 */
  readonly subscribeVoices: (listener: () => void) => () => void
}

/** 一則標題與說明；`error` 為失敗（標題用錯誤的顏色），其餘為一般的提示。 */
function Notice({
  role,
  error = false,
  title,
  detail,
  titleId,
  detailId,
  action,
}: {
  readonly role: 'alert' | 'status'
  readonly error?: boolean
  readonly title: InterfaceTextCode
  readonly detail: Phrase
  readonly titleId: string
  readonly detailId?: string
  readonly action?: ReactNode
}) {
  return (
    <>
      <div role={role} className={error ? 'lf-panel-error' : undefined}>
        <strong className="lf-panel-notice-title" data-testid={titleId}>
          <Text code={title} />
        </strong>
        <p className="lf-panel-notice-detail" data-testid={detailId}>
          <Text {...detail} />
        </p>
      </div>
      {action}
    </>
  )
}

function Lookup({
  lookup,
  nativeLanguage,
  actions,
}: {
  readonly lookup: LookupState
  /** 辭典解釋使用的語言。 */
  readonly nativeLanguage: string | null
  readonly actions: PanelActions
}) {
  const t = useText()
  switch (lookup.kind) {
    case 'loading':
      return (
        <p role="status" data-testid="ext-panel-lookup-loading">
          <Text code="common.dictionary.loading" />
        </p>
      )
    case 'skipped':
      return null
    case 'noNative':
      return (
        <Notice
          role="status"
          title="extension.noNative"
          detail={{ code: 'extension.panel.noNativeDetail' }}
          titleId="ext-panel-no-native"
          action={
            <a
              className="lf-panel-button"
              data-testid="ext-panel-open-settings"
              href={SETTINGS_URL}
              target="_blank"
              rel="noreferrer"
            >
              <Text code="extension.openSettings" />
            </a>
          }
        />
      )
    case 'failed':
      return (
        <Notice
          role="alert"
          error
          title="common.dictionary.failed"
          detail={{
            code:
              lookup.reason === 'unreachable'
                ? 'common.error.unreachable'
                : 'common.error.service',
          }}
          titleId="ext-panel-lookup-error"
          detailId="ext-panel-lookup-error-detail"
          action={
            <button
              type="button"
              className="lf-panel-button"
              data-testid="ext-panel-lookup-retry"
              aria-label={t('common.dictionary.retryName')}
              onClick={() => actions.retryLookUp()}
            >
              <Text code="common.retry" />
            </button>
          }
        />
      )
    case 'done': {
      const { dictionary } = lookup
      if (dictionary.result === 'not_found') {
        return (
          <>
            <h3 className="lf-panel-title">
              <Text code="common.dictionary.title" />
            </h3>
            <p data-testid="ext-panel-dictionary-missing">
              <Text code="common.dictionary.missing" />
            </p>
          </>
        )
      }
      if (dictionary.result === 'no_dictionary') {
        return null
      }
      return (
        <>
          <h3 className="lf-panel-title">
            <Text code="common.dictionary.title" />
          </h3>
          {dictionary.senses.map((sense, index) => (
            <p key={index}>
              {sense.partOfSpeech !== null && (
                <span className="lf-panel-pos">{sense.partOfSpeech} </span>
              )}
              <span
                data-testid="ext-panel-dictionary"
                lang={nativeLanguage ?? undefined}
              >
                {sense.definition}
              </span>
            </p>
          ))}
        </>
      )
    }
  }
}

function Translation({
  translation,
  nativeLanguage,
}: {
  readonly translation: TranslationState
  readonly nativeLanguage: string | null
}) {
  switch (translation.kind) {
    case 'none':
      return null
    case 'loading':
      return (
        <p role="status" data-testid="ext-panel-translation-loading">
          <Text code="common.machineTranslation.loading" />
        </p>
      )
    case 'text':
      return (
        <p>
          <span
            data-testid="ext-panel-translation"
            lang={nativeLanguage ?? undefined}
          >
            {translation.text}
          </span>{' '}
          <span
            className="lf-panel-tag"
            data-testid="ext-panel-translation-label"
          >
            <Text code="common.machineTranslation.label" />
          </span>
        </p>
      )
    case 'unavailable':
      return (
        <Notice
          role="alert"
          title="common.machineTranslation.failed"
          detail={{ code: 'extension.panel.untranslatableDetail' }}
          titleId="ext-panel-translation-error"
        />
      )
  }
}

function AiResult({ view }: { readonly view: PanelView }) {
  const { ai } = view
  switch (ai.kind) {
    case 'loading':
      return (
        <p role="status" data-testid="ext-panel-ai-loading">
          <Text code="common.ai.loading" />
        </p>
      )
    case 'result':
      return (
        <>
          <h3 className="lf-panel-title">
            <Text code="common.ai.title" />
          </h3>
          <p
            className="lf-panel-ai"
            data-testid="ext-panel-ai-result"
            lang={view.nativeLanguage ?? undefined}
          >
            {ai.text}
          </p>
        </>
      )
    default:
      return null
  }
}

function Ai({
  view,
  actions,
}: {
  readonly view: PanelView
  readonly actions: PanelActions
}) {
  const t = useText()
  if (view.ai.kind === 'failed') {
    return (
      <Notice
        role="alert"
        error
        title="common.ai.failed"
        detail={{ code: 'common.ai.failedDetail' }}
        titleId="ext-panel-ai-error"
        detailId="ext-panel-ai-error-detail"
        action={
          <button
            type="button"
            className="lf-panel-button"
            data-testid="ext-panel-ai-retry"
            aria-label={t('common.ai.retryName')}
            onClick={() => actions.askAi()}
          >
            <Text code="common.retry" />
          </button>
        }
      />
    )
  }
  return (
    <>
      <AiResult view={view} />
      {view.canAskAi && (
        <div className="lf-panel-buttons">
          <button
            type="button"
            className="lf-panel-button"
            data-testid="ext-panel-ai-request"
            disabled={view.ai.kind === 'loading'}
            onClick={() => actions.askAi()}
          >
            <Text code="extension.panel.askAi" />
          </button>
        </div>
      )}
    </>
  )
}

/** 不能加入單字庫的原因。 */
function reasonText(
  texts: InterfaceTexts,
  reason: AddUnavailableReason,
): Phrase {
  switch (reason.kind) {
    case 'noSettings':
      return { code: 'extension.settingsUnavailable' }
    case 'noLearningLanguage':
      return { code: 'extension.panel.chooseLearning' }
    case 'notLearningLanguage':
      return phraseWithLanguages(texts, 'extension.panel.notLearning', {
        language: reason.language,
      })
    case 'autoTranslated':
      return { code: 'extension.panel.autoTranslated' }
  }
}

/** 按鈕的名稱：加入、目前的狀態或切換；每種狀態各一段文字。 */
const BUTTON_NAMES: Readonly<
  Record<
    VocabularyStatus,
    Readonly<Record<'add' | 'current' | 'switch', InterfaceTextCode>>
  >
> = {
  memorizing: {
    add: 'extension.panel.addMemorizingName',
    current: 'extension.panel.currentMemorizingName',
    switch: 'extension.panel.switchToMemorizingName',
  },
  mastered: {
    add: 'extension.panel.addMasteredName',
    current: 'extension.panel.currentMasteredName',
    switch: 'extension.panel.switchToMasteredName',
  },
}

/** 完成加入或切換後的播報。 */
const COMPLETIONS: Readonly<
  Record<SaveCompletion, Readonly<Record<VocabularyStatus, InterfaceTextCode>>>
> = {
  added: {
    memorizing: 'extension.panel.addedMemorizing',
    mastered: 'extension.panel.addedMastered',
  },
  alreadyAdded: {
    memorizing: 'extension.panel.alreadyMemorizing',
    mastered: 'extension.panel.alreadyMastered',
  },
  switched: {
    memorizing: 'extension.panel.switchedMemorizing',
    mastered: 'extension.panel.switchedMastered',
  },
}

const SAVE_LINE_ID = 'lf-save-translation'

/** 加入區（UI-03「加入區的內容」）。 */
function AddArea({
  view,
  actions,
}: {
  readonly view: PanelView
  readonly actions: PanelActions
}) {
  const t = useText()
  const texts = useInterfaceTexts()
  const { add, save } = view
  const busy = save.kind === 'saving'
  const saveLine = (() => {
    if (
      !add.canChoose ||
      add.status !== null ||
      view.lookup.kind === 'failed'
    ) {
      return null
    }
    return (
      <span className="lf-panel-save-line" id={SAVE_LINE_ID}>
        <Text
          code="extension.panel.saveAs"
          values={{
            translation:
              add.translationToSave === null ? (
                <span data-testid="ext-panel-save-translation">
                  <Text code="common.dictionary.loading" />
                </span>
              ) : (
                <span
                  data-testid="ext-panel-save-translation"
                  lang={view.nativeLanguage ?? undefined}
                >
                  {add.translationToSave}
                </span>
              ),
          }}
        />
      </span>
    )
  })()
  const buttonName = (status: VocabularyStatus) => {
    const names = BUTTON_NAMES[status]
    if (add.status === null) {
      return t(names.add)
    }
    return t(add.status === status ? names.current : names.switch)
  }
  return (
    <>
      {add.status !== null && (
        <p>
          <Text
            code="extension.panel.vocabularyStatus"
            values={{
              status: (
                <span
                  className="lf-panel-vocab-status"
                  data-testid="ext-panel-vocab-status"
                  data-status={add.status}
                >
                  <Text code={STATUS_NAMES[add.status]} />
                </span>
              ),
            }}
          />
        </p>
      )}
      {view.dailyPace !== null && (
        <p className="lf-panel-pace" data-testid="ext-panel-daily-pace">
          <Text
            code="extension.panel.dailyPace"
            values={{ count: view.dailyPace }}
          />
        </p>
      )}
      {add.canChoose && (
        <div className="lf-panel-buttons">
          {(['memorizing', 'mastered'] as const).map((status) => {
            const current = add.status === status
            return (
              <button
                key={status}
                type="button"
                className="lf-panel-button"
                data-testid={`ext-panel-add-${status}`}
                aria-label={buttonName(status)}
                aria-describedby={saveLine === null ? undefined : SAVE_LINE_ID}
                aria-pressed={current}
                disabled={busy || current}
                onClick={() => actions.chooseStatus(status)}
              >
                <Text code={STATUS_NAMES[status]} />
              </button>
            )
          })}
          {saveLine}
        </div>
      )}
      {add.reasons.map((reason) => (
        <p
          key={reason.kind}
          className="lf-panel-reason"
          data-testid="ext-panel-add-reason"
        >
          <Text {...reasonText(texts, reason)} />
        </p>
      ))}
      {busy && (
        <p role="status" data-testid="ext-panel-save-loading">
          <Text code="common.saving" />
        </p>
      )}
      {save.kind === 'failed' && (
        <Notice
          role="alert"
          error
          title={
            save.operation === 'add'
              ? 'extension.panel.addFailed'
              : 'common.updateFailed'
          }
          detail={failureDetail(texts, save, view.selection.language)}
          titleId="ext-panel-save-error"
          detailId="ext-panel-save-error-detail"
          action={
            <button
              type="button"
              className="lf-panel-button"
              data-testid="ext-panel-save-retry"
              aria-label={t(
                save.operation === 'add'
                  ? 'extension.panel.retryAddName'
                  : 'common.retrySwitchStatus',
              )}
              onClick={() => actions.retrySaving()}
            >
              <Text code="common.retry" />
            </button>
          }
        />
      )}
    </>
  )
}

/** 發音按鈕與標音，以及下方不能發音、發音失敗的說明。 */
function Speak({
  view,
  actions,
}: {
  readonly view: PanelView
  readonly actions: PanelActions
}) {
  const texts = useInterfaceTexts()
  const available = useSyncExternalStore(actions.subscribeVoices, () =>
    actions.canPronounce(),
  )
  const language = new Language(view.selection.language).getCode()
  const errorCode =
    view.speechError === PronunciationResult.OFFLINE
      ? 'common.speech.offline'
      : 'common.speech.failed'
  return (
    <>
      <div className="lf-panel-say">
        <button
          type="button"
          className="lf-panel-button lf-panel-speak"
          data-testid="ext-panel-speak"
          aria-disabled={available ? undefined : true}
          aria-describedby={available ? undefined : SPEAK_WHY_ID}
          onClick={() => actions.pronounce()}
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
            <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
            <path d="M16 9a5 5 0 0 1 0 6" />
            <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
          </svg>
          <span>
            <Text code="common.speech.speak" />
          </span>
        </button>
        {view.transcription !== null && (
          <Sound transcription={view.transcription} />
        )}
      </div>
      {!available && (
        <p
          className="lf-speak-note"
          id={SPEAK_WHY_ID}
          data-testid="ext-panel-speak-unavailable"
        >
          <Text
            code="common.speech.unavailable"
            values={{
              language: texts.languageName(
                language,
                'common.speech.unavailable',
              ),
            }}
          />
        </p>
      )}
      {available && view.speechError !== null && (
        <p
          className="lf-speak-note lf-speak-fail"
          role="alert"
          data-testid="ext-panel-speak-error"
        >
          <Text
            code={errorCode}
            values={{ language: texts.languageName(language, errorCode) }}
          />
        </p>
      )}
    </>
  )
}

const SPEAK_WHY_ID = 'lf-speak-why'

/**
 * 內容超過最大高度時只捲動中間；中間不到一行高時改為除了關閉鈕以外一起捲動，剛失敗時捲到失敗的標題
 * （20261218-234241/UI-03「內容超過最大高度」）。同一個選取的內容更新時保留捲動的位置，換成另一個詞時回到頂端。
 */
function useFittedCard(view: PanelView) {
  const t = useText()
  const cardRef = useRef<HTMLDivElement>(null)
  const allRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const selectionRef = useRef(view.selection)
  const failureShown = useRef(false)
  const paceShown = useRef(false)

  // 每次畫面更新（內容或最大高度改變）後重新判定
  useLayoutEffect(() => {
    const card = cardRef.current
    const all = allRef.current
    const content = contentRef.current
    if (card === null || all === null || content === null) {
      return
    }
    const kept =
      selectionRef.current === view.selection
        ? { all: all.scrollTop, content: content.scrollTop }
        : { all: 0, content: 0 }
    selectionRef.current = view.selection

    card.classList.remove('lf-tight', 'lf-snug')
    const line = Number.parseFloat(getComputedStyle(content).lineHeight)
    const overflowing = [content, all].some(
      (element) => element.scrollHeight > element.clientHeight + 1,
    )
    const tight = overflowing && content.clientHeight < line
    card.classList.toggle('lf-tight', tight)
    // 一起捲動而高度放得下操作列與兩行時，操作列黏在底部
    const foot = card.querySelector<HTMLElement>(
      '[data-testid="ext-panel-add-area"]',
    )
    card.classList.toggle(
      'lf-snug',
      tight &&
        foot !== null &&
        all.clientHeight >= foot.offsetHeight + 2 * line,
    )
    setScrollable(
      content,
      overflowing && !tight ? t('extension.panel.contentName') : null,
    )
    setScrollable(all, tight ? t('extension.panel.allName') : null)
    all.scrollTop = kept.all
    content.scrollTop = kept.content

    const failed = view.save.kind === 'failed'
    if (tight && failed && !failureShown.current) {
      const title = card.querySelector('[data-testid="ext-panel-save-error"]')
      if (title !== null) {
        all.scrollTop +=
          title.getBoundingClientRect().top -
          all.getBoundingClientRect().top -
          8
      }
    }
    failureShown.current = failed

    // 提醒剛出現時捲到加入區，狀態、提醒與兩個按鈕都看得到（20261225-153844/UI-04）
    const paced = view.dailyPace !== null
    if (tight && paced && !paceShown.current) {
      const area = card.querySelector('[data-testid="ext-panel-add-area"]')
      if (area !== null) {
        all.scrollTop +=
          area.getBoundingClientRect().top - all.getBoundingClientRect().top
      }
    }
    paceShown.current = paced
  })

  return { cardRef, allRef, contentRef }
}

/** 解釋面板（UI-03）：不鎖住其他操作，開啟時不移動焦點。 */
export const ExplanationPanel = forwardRef<
  HTMLDivElement,
  {
    readonly view: PanelView
    readonly actions: PanelActions
    readonly style?: CSSProperties
  }
>(function ExplanationPanel({ view, actions, style }, ref) {
  const t = useText()
  const { cardRef, allRef, contentRef } = useFittedCard(view)
  const { baseForm, completion, lookup, selection } = view
  return (
    <div
      className="lf-panel"
      data-testid="ext-panel"
      role="dialog"
      aria-label={t('extension.panel.name')}
      style={style}
      ref={ref}
    >
      <div
        className="lf-visually-hidden"
        data-testid="ext-panel-announcement"
        role="status"
      >
        {completion === null
          ? t('extension.panel.opened', { text: selection.text })
          : t(COMPLETIONS[completion.kind][completion.status])}
      </div>
      <div className="lf-panel-card" ref={cardRef}>
        <button
          type="button"
          className="lf-panel-close"
          data-testid="ext-panel-close"
          aria-label={t('extension.panel.closeName')}
          onClick={() => actions.dismissPanel()}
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
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
        <div className="lf-panel-all" ref={allRef}>
          <div className="lf-panel-head">
            <h2
              className="lf-panel-selected"
              data-testid="ext-panel-selected"
              lang={selection.language}
            >
              {selection.text}
            </h2>
            <Speak view={view} actions={actions} />
            {baseForm !== null && (
              <p className="lf-panel-lemma">
                <Text
                  code="common.dictionary.lemma"
                  values={{
                    lemma: (
                      <b
                        data-testid="ext-panel-lemma"
                        lang={selection.language}
                      >
                        {baseForm}
                      </b>
                    ),
                  }}
                />
              </p>
            )}
          </div>
          <div
            className="lf-panel-content"
            data-testid="ext-panel-content"
            ref={contentRef}
          >
            <p
              className="lf-panel-sentence"
              data-testid="ext-panel-sentence"
              lang={selection.language}
            >
              {selection.sentence}
            </p>
            <section className="lf-panel-section">
              <Lookup
                lookup={lookup}
                nativeLanguage={view.nativeLanguage}
                actions={actions}
              />
              <Translation
                translation={view.translation}
                nativeLanguage={view.nativeLanguage}
              />
              <Ai view={view} actions={actions} />
            </section>
          </div>
          <section
            className="lf-panel-add-area"
            data-testid="ext-panel-add-area"
          >
            <AddArea view={view} actions={actions} />
          </section>
        </div>
      </div>
    </div>
  )
})
