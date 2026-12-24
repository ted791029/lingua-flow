import {
  forwardRef,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import type {
  AddUnavailableReason,
  LookupState,
  TranslationState,
  VocabularyStatus,
} from 'core'
import type { PanelView } from './PluginUi'
import { languageName, statusName, strings } from './strings'

/** 面板上的按鈕轉達給流程的操作。 */
export interface PanelActions {
  dismissPanel(): void
  retryLookUp(): void
  askAi(): void
  chooseStatus(status: VocabularyStatus): void
  retrySaving(): void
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
  readonly title: string
  readonly detail: string
  readonly titleId: string
  readonly detailId?: string
  readonly action?: ReactNode
}) {
  return (
    <>
      <div role={role} className={error ? 'lf-panel-error' : undefined}>
        <strong className="lf-panel-notice-title" data-testid={titleId}>
          {title}
        </strong>
        <p className="lf-panel-notice-detail" data-testid={detailId}>
          {detail}
        </p>
      </div>
      {action}
    </>
  )
}

function Lookup({
  lookup,
  actions,
}: {
  readonly lookup: LookupState
  readonly actions: PanelActions
}) {
  switch (lookup.kind) {
    case 'loading':
      return (
        <p role="status" data-testid="ext-panel-lookup-loading">
          {strings.lookupLoading}
        </p>
      )
    case 'skipped':
      return null
    case 'noNative':
      return (
        <Notice
          role="status"
          title={strings.panelNoNativeTitle}
          detail={strings.panelNoNativeDetail}
          titleId="ext-panel-no-native"
          action={
            <a
              className="lf-panel-button"
              data-testid="ext-panel-open-settings"
              href={strings.settingsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {strings.openSettings}
            </a>
          }
        />
      )
    case 'failed':
      return (
        <Notice
          role="alert"
          error
          title={strings.lookupErrorTitle}
          detail={
            lookup.reason === 'unreachable'
              ? strings.lookupUnreachable
              : strings.lookupServiceError
          }
          titleId="ext-panel-lookup-error"
          detailId="ext-panel-lookup-error-detail"
          action={
            <button
              type="button"
              className="lf-panel-button"
              data-testid="ext-panel-lookup-retry"
              aria-label={strings.retryLookupName}
              onClick={() => actions.retryLookUp()}
            >
              {strings.retry}
            </button>
          }
        />
      )
    case 'done': {
      const { dictionary } = lookup
      if (dictionary.result === 'not_found') {
        return (
          <>
            <h3 className="lf-panel-title">{strings.dictionaryTitle}</h3>
            <p data-testid="ext-panel-dictionary-missing">
              {strings.dictionaryMissing}
            </p>
          </>
        )
      }
      if (dictionary.result === 'no_dictionary') {
        return null
      }
      return (
        <>
          <h3 className="lf-panel-title">{strings.dictionaryTitle}</h3>
          {dictionary.phonetic !== null && <span>{dictionary.phonetic}</span>}
          {dictionary.senses.map((sense, index) => (
            <p key={index}>
              {sense.partOfSpeech !== null && (
                <span className="lf-panel-pos">{sense.partOfSpeech} </span>
              )}
              <span data-testid="ext-panel-dictionary">{sense.definition}</span>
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
          {strings.translationLoading}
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
            {strings.translationLabel}
          </span>
        </p>
      )
    case 'unavailable':
      return (
        <Notice
          role="alert"
          title={strings.translationErrorTitle}
          detail={strings.translationErrorDetail}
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
          {strings.aiLoading}
        </p>
      )
    case 'result':
      return (
        <>
          <h3 className="lf-panel-title">{strings.aiTitle}</h3>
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
  if (view.ai.kind === 'failed') {
    return (
      <Notice
        role="alert"
        error
        title={strings.aiErrorTitle}
        detail={strings.aiErrorDetail}
        titleId="ext-panel-ai-error"
        detailId="ext-panel-ai-error-detail"
        action={
          <button
            type="button"
            className="lf-panel-button"
            data-testid="ext-panel-ai-retry"
            aria-label={strings.retryAiName}
            onClick={() => actions.askAi()}
          >
            {strings.retry}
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
            {strings.aiRequest}
          </button>
        </div>
      )}
    </>
  )
}

function reasonText(reason: AddUnavailableReason): string {
  switch (reason.kind) {
    case 'noSettings':
      return strings.reasonNoSettings
    case 'noLearningLanguage':
      return strings.reasonNoLearning
    case 'notLearningLanguage':
      return strings.reasonNotLearning(languageName(reason.language))
    case 'autoTranslated':
      return strings.reasonAutoTranslated
  }
}

/** 加入或切換失敗的原因：內容已被刪除、語言已不是學習語言要分別說明（20261125-220826/UI 共用約定「失敗原因」）。 */
function saveFailureText(
  save: Extract<PanelView['save'], { kind: 'failed' }>,
  language: string,
): string {
  if (save.reason === 'unreachable') {
    return strings.lookupUnreachable
  }
  if (save.code === 'entry_not_found') {
    return strings.entryDeleted
  }
  if (save.code === 'not_learning_language') {
    return strings.languageNoLongerLearning(languageName(language))
  }
  return strings.lookupServiceError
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
    const text = add.translationToSave ?? strings.lookupLoading
    return (
      <span className="lf-panel-save-line" id={SAVE_LINE_ID}>
        {strings.saveTranslationLabel}
        <span
          data-testid="ext-panel-save-translation"
          lang={view.nativeLanguage ?? undefined}
        >
          {text}
        </span>
      </span>
    )
  })()
  const buttonName = (status: 'memorizing' | 'mastered') => {
    const name = statusName(status)
    if (add.status === null) {
      return strings.addName(name)
    }
    return add.status === status
      ? strings.currentStatusName(name)
      : strings.switchStatusName(name)
  }
  return (
    <>
      {add.status !== null && (
        <p>
          {strings.vocabularyStatusLabel}
          <span
            className="lf-panel-vocab-status"
            data-testid="ext-panel-vocab-status"
            data-status={add.status}
          >
            {statusName(add.status)}
          </span>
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
                {status === 'memorizing'
                  ? strings.addMemorizing
                  : strings.addMastered}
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
          {reasonText(reason)}
        </p>
      ))}
      {busy && (
        <p role="status" data-testid="ext-panel-save-loading">
          {strings.saving}
        </p>
      )}
      {save.kind === 'failed' && (
        <Notice
          role="alert"
          error
          title={
            save.operation === 'add'
              ? strings.addFailedTitle
              : strings.switchFailedTitle
          }
          detail={saveFailureText(save, view.selection.language)}
          titleId="ext-panel-save-error"
          detailId="ext-panel-save-error-detail"
          action={
            <button
              type="button"
              className="lf-panel-button"
              data-testid="ext-panel-save-retry"
              aria-label={
                save.operation === 'add'
                  ? strings.retryAddName
                  : strings.retrySwitchName
              }
              onClick={() => actions.retrySaving()}
            >
              {strings.retry}
            </button>
          }
        />
      )}
    </>
  )
}

/** 放不下的區塊可以用鍵盤聚焦後捲動。 */
function setScrollable(element: HTMLElement, name: string | null) {
  if (name === null) {
    element.removeAttribute('tabindex')
    element.removeAttribute('role')
    element.removeAttribute('aria-label')
    return
  }
  element.tabIndex = 0
  element.setAttribute('role', 'group')
  element.setAttribute('aria-label', name)
}

/**
 * 內容超過最大高度時只捲動中間；中間不到一行高時改為除了關閉鈕以外一起捲動，剛失敗時捲到失敗的標題
 * （20261218-234241/UI-03「內容超過最大高度」）。同一個選取的內容更新時保留捲動的位置，換成另一個詞時回到頂端。
 */
function useFittedCard(view: PanelView) {
  const cardRef = useRef<HTMLDivElement>(null)
  const allRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const selectionRef = useRef(view.selection)
  const failureShown = useRef(false)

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

    card.classList.remove('lf-tight')
    const line = Number.parseFloat(getComputedStyle(content).lineHeight)
    const overflowing = [content, all].some(
      (element) => element.scrollHeight > element.clientHeight + 1,
    )
    const tight = overflowing && content.clientHeight < line
    card.classList.toggle('lf-tight', tight)
    setScrollable(
      content,
      overflowing && !tight ? strings.panelContentName : null,
    )
    setScrollable(all, tight ? strings.panelAllName : null)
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
  const { cardRef, allRef, contentRef } = useFittedCard(view)
  const { baseForm, completion, lookup, selection } = view
  return (
    <div
      className="lf-panel"
      data-testid="ext-panel"
      role="dialog"
      aria-label={strings.panelName}
      style={style}
      ref={ref}
    >
      <div
        className="lf-visually-hidden"
        data-testid="ext-panel-announcement"
        role="status"
      >
        {completion === null
          ? strings.panelAnnouncement(selection.text)
          : strings.saveCompletion[completion.kind](
              statusName(completion.status),
            )}
      </div>
      <div className="lf-panel-card" ref={cardRef}>
        <button
          type="button"
          className="lf-panel-close"
          data-testid="ext-panel-close"
          aria-label={strings.panelCloseName}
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
            {baseForm !== null && (
              <p className="lf-panel-lemma">
                {strings.lemmaLabel}
                <b data-testid="ext-panel-lemma" lang={selection.language}>
                  {baseForm}
                </b>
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
              <Lookup lookup={lookup} actions={actions} />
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
