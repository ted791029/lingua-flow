import { forwardRef } from 'react'
import {
  otherStatus,
  type AiState,
  type LookupState,
  type TranslationState,
} from 'core'
import type { AddReason } from '../domain/addEligibility'
import type {
  ExplanationPanel as PanelModel,
  PanelView,
} from '../application/explanationPanel'
import { languageName, statusName, strings } from './strings'

function Notice({
  title,
  detail,
  titleId,
  detailId,
  action,
}: {
  readonly title: string
  readonly detail: string
  readonly titleId: string
  readonly detailId?: string
  readonly action?: React.ReactNode
}) {
  return (
    <div className="lf-panel-notice">
      <div className="lf-panel-notice-title" data-testid={titleId}>
        {title}
      </div>
      <div className="lf-panel-notice-detail" data-testid={detailId}>
        {detail}
      </div>
      {action}
    </div>
  )
}

function Lookup({
  lookup,
  panel,
}: {
  readonly lookup: LookupState
  readonly panel: PanelModel
}) {
  switch (lookup.kind) {
    case 'loading':
      return (
        <div data-testid="ext-panel-lookup-loading">
          {strings.lookupLoading}
        </div>
      )
    case 'skipped':
      return null
    case 'noNative':
      return (
        <Notice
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
              onClick={() => panel.retryLookup()}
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
          <div data-testid="ext-panel-dictionary-missing">
            {strings.dictionaryMissing}
          </div>
        )
      }
      if (dictionary.result === 'no_dictionary') {
        return null
      }
      return (
        <div className="lf-panel-dictionary">
          {dictionary.phonetic !== null && (
            <span className="lf-panel-phonetic">{dictionary.phonetic}</span>
          )}
          {dictionary.senses.map((sense, index) => (
            <div key={index} className="lf-panel-sense">
              {sense.partOfSpeech !== null && (
                <span className="lf-panel-pos">{sense.partOfSpeech}</span>
              )}
              <span data-testid="ext-panel-dictionary">{sense.definition}</span>
            </div>
          ))}
          {dictionary.lemma !== null && (
            <div>
              {strings.lemmaLabel}
              <span data-testid="ext-panel-lemma">{dictionary.lemma}</span>
            </div>
          )}
        </div>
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
        <div data-testid="ext-panel-translation-loading">
          {strings.translationLoading}
        </div>
      )
    case 'text':
      return (
        <div>
          <div
            data-testid="ext-panel-translation"
            lang={nativeLanguage ?? undefined}
          >
            {translation.text}
          </div>
          <div
            className="lf-panel-label"
            data-testid="ext-panel-translation-label"
          >
            {strings.translationLabel}
          </div>
        </div>
      )
    case 'unavailable':
      return (
        <Notice
          title={strings.translationErrorTitle}
          detail={strings.translationErrorDetail}
          titleId="ext-panel-translation-error"
        />
      )
  }
}

function Ai({
  ai,
  view,
  panel,
}: {
  readonly ai: AiState
  readonly view: PanelView
  readonly panel: PanelModel
}) {
  switch (ai.kind) {
    case 'idle':
      return view.canRequestAi && view.lookup.kind !== 'loading' ? (
        <button
          type="button"
          className="lf-panel-button"
          data-testid="ext-panel-ai-request"
          onClick={() => panel.requestAi()}
        >
          {strings.aiRequest}
        </button>
      ) : null
    case 'loading':
      return <div data-testid="ext-panel-ai-loading">{strings.aiLoading}</div>
    case 'result':
      return (
        <div>
          <div className="lf-panel-label">{strings.aiTitle}</div>
          <div
            className="lf-panel-ai"
            data-testid="ext-panel-ai-result"
            lang={view.nativeLanguage ?? undefined}
          >
            {ai.text}
          </div>
        </div>
      )
    case 'failed':
      return (
        <Notice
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
              onClick={() => panel.requestAi()}
            >
              {strings.retry}
            </button>
          }
        />
      )
  }
}

function reasonText(reason: AddReason): string {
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

const SAVE_LINE_ID = 'lf-save-translation'

/** 加入區（UI-03「加入區的內容」）。 */
function AddArea({
  view,
  panel,
}: {
  readonly view: PanelView
  readonly panel: PanelModel
}) {
  const { add, save } = view
  const busy = save.kind === 'saving'
  const saveLine = (() => {
    if (!add.canAdd || view.lookup.kind === 'failed') {
      return null
    }
    const text =
      view.lookup.kind === 'loading'
        ? strings.lookupLoading
        : view.lookup.kind === 'done'
          ? (view.lookup.dictionary.translationToSave ?? '')
          : ''
    return (
      <div className="lf-panel-save-line" id={SAVE_LINE_ID}>
        {strings.saveTranslationLabel}
        <span
          data-testid="ext-panel-save-translation"
          lang={view.nativeLanguage ?? undefined}
        >
          {text}
        </span>
      </div>
    )
  })()
  return (
    <div className="lf-panel-add">
      {add.entry !== null && (
        <div>
          {strings.vocabularyStatusLabel}
          <span
            data-testid="ext-panel-vocab-status"
            data-status={add.entry.status}
          >
            {statusName(add.entry.status)}
          </span>
        </div>
      )}
      {add.canAdd && (
        <div className="lf-panel-buttons">
          {(['memorizing', 'mastered'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className="lf-panel-button"
              data-testid={`ext-panel-add-${status}`}
              aria-describedby={saveLine === null ? undefined : SAVE_LINE_ID}
              disabled={busy}
              onClick={() => panel.addToVocabulary(status)}
            >
              {status === 'memorizing'
                ? strings.addMemorizing
                : strings.addMastered}
            </button>
          ))}
        </div>
      )}
      {saveLine}
      {add.canToggle && add.entry !== null && (
        <button
          type="button"
          className="lf-panel-button"
          data-testid="ext-panel-toggle-status"
          disabled={busy}
          onClick={() => panel.toggleStatus()}
        >
          {strings.toSwitchTo(otherStatus(add.entry.status))}
        </button>
      )}
      {add.canReadd && (
        <div className="lf-panel-buttons">
          {(['memorizing', 'mastered'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className="lf-panel-button"
              data-testid={`ext-panel-readd-${status}`}
              disabled={busy}
              onClick={() => panel.addToVocabulary(status)}
            >
              {status === 'memorizing'
                ? strings.readdMemorizing
                : strings.readdMastered}
            </button>
          ))}
        </div>
      )}
      {add.reasons.map((reason) => (
        <div
          key={reason.kind}
          className="lf-panel-reason"
          data-testid="ext-panel-add-reason"
        >
          {reasonText(reason)}
        </div>
      ))}
      {busy && <div data-testid="ext-panel-save-loading">{strings.saving}</div>}
      {save.kind === 'failed' && (
        <Notice
          title={
            save.operation === 'add'
              ? strings.addFailedTitle
              : strings.switchFailedTitle
          }
          detail={
            save.reason === 'unreachable'
              ? strings.lookupUnreachable
              : strings.lookupServiceError
          }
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
              onClick={() => panel.retrySaving()}
            >
              {strings.retry}
            </button>
          }
        />
      )}
    </div>
  )
}

/** 解釋面板（UI-03）：不鎖住其他操作，開啟時不移動焦點。 */
export const ExplanationPanel = forwardRef<
  HTMLDivElement,
  { readonly view: PanelView; readonly panel: PanelModel }
>(function ExplanationPanel({ view, panel }, ref) {
  return (
    <div
      className="lf-panel"
      data-testid="ext-panel"
      role="dialog"
      aria-label={strings.panelName}
      ref={ref}
    >
      <div
        className="lf-visually-hidden"
        data-testid="ext-panel-announcement"
        role="status"
      >
        {view.completion ?? strings.panelAnnouncement(view.selection.text)}
      </div>
      <button
        type="button"
        className="lf-panel-close"
        data-testid="ext-panel-close"
        aria-label={strings.panelCloseName}
        onClick={() => panel.close()}
      >
        {strings.panelClose}
      </button>
      <div
        className="lf-panel-selected"
        data-testid="ext-panel-selected"
        lang={view.selection.language}
      >
        {view.selection.text}
      </div>
      <div
        className="lf-panel-sentence"
        data-testid="ext-panel-sentence"
        lang={view.selection.language}
      >
        {view.selection.sentence}
      </div>
      <Lookup lookup={view.lookup} panel={panel} />
      <Translation
        translation={view.translation}
        nativeLanguage={view.nativeLanguage}
      />
      <AddArea view={view} panel={panel} />
      <Ai ai={view.ai} view={view} panel={panel} />
    </div>
  )
})
