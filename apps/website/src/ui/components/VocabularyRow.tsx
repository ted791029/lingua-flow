import { useEffect, useRef, useState } from 'react'
import { otherStatus } from 'core'
import {
  vocabularyApi,
  type VocabularyEntry,
} from '../../adapter/api/vocabularyApi'
import { vocabularyStrings as text } from '../strings'
import type { ExplanationArea, Website } from '../Website'
import { EntryExplanation } from './EntryExplanation'
import { TranslationEditor } from './TranslationEditor'
import shared from '../styles/shared.module.css'
import styles from './VocabularyRow.module.css'

/** 單字庫的一筆（UI-06）：原文、翻譯（可修改）、狀態（可切換）、例句、刪除與查看解釋。 */
export function VocabularyRow({
  website,
  entry,
  language,
  explanation,
  onToggleExplain,
  onRetryLookUp,
  onAskAi,
  onDelete,
  onChanged,
  announce,
}: {
  readonly website: Website
  readonly entry: VocabularyEntry
  readonly language: string
  /** 展開中的解釋區；沒有展開時為 null。 */
  readonly explanation: ExplanationArea | null
  readonly onToggleExplain: (entry: VocabularyEntry) => void
  readonly onRetryLookUp: () => void
  readonly onAskAi: (sentence: string) => void
  readonly onDelete: (entry: VocabularyEntry, button: HTMLButtonElement) => void
  readonly onChanged: (entry: VocabularyEntry) => void
  readonly announce: (message: string) => void
}) {
  const [toggle, setToggle] = useState<
    | { readonly kind: 'idle' }
    | { readonly kind: 'busy' }
    | { readonly kind: 'failed'; readonly reason: string }
  >({
    kind: 'idle',
  })
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      editButton.current?.focus()
    }
  }, [editing])

  const explainOpen = explanation !== null
  const other = otherStatus(entry.status)
  const switchStatus = async () => {
    setToggle({ kind: 'busy' })
    const reply = await vocabularyApi.setStatus(entry.id, other)
    if (reply.status !== 'ok') {
      setToggle({ kind: 'failed', reason: reply.reason })
      return
    }
    setToggle({ kind: 'idle' })
    onChanged({ ...entry, status: reply.value.status })
    announce(text.toggled(entry.text, text.status[reply.value.status]))
  }

  const saveTranslation = async (
    translation: string,
  ): Promise<string | null> => {
    const reply = await vocabularyApi.setTranslation(entry.id, translation)
    if (reply.status !== 'ok') {
      return reply.reason
    }
    onChanged({
      ...entry,
      translation: reply.value.translation,
      translationLanguage: reply.value.translationLanguage,
    })
    announce(text.translationSaved)
    return null
  }

  const hasTranslation = entry.translation !== null && entry.translation !== ''
  const failure =
    toggle.kind === 'failed'
      ? website.showFailure(text.itemFailed, toggle.reason)
      : null
  return (
    <li className={styles.item} data-testid="web-vocab-item">
      <div>
        <span className={styles.srOnly}>{text.cellNames.text}</span>
        <h2
          className={styles.word}
          data-testid="web-vocab-text"
          lang={language}
        >
          {entry.text}
        </h2>
      </div>
      <div className={styles.translationCell}>
        <span className={styles.srOnly}>{text.cellNames.translation}</span>
        <span
          className={styles.translation}
          data-testid="web-vocab-translation"
          lang={entry.translationLanguage ?? ''}
        >
          {entry.translation}
        </span>
        {editing ? (
          <TranslationEditor
            website={website}
            entryText={entry.text}
            initial={entry.translation ?? ''}
            onSave={saveTranslation}
            onClose={(saved) => {
              refocus.current = true
              setEditing(false)
              if (saved) {
                refocus.current = true
              }
            }}
          />
        ) : (
          <div className={styles.edit}>
            <button
              ref={editButton}
              type="button"
              data-testid="web-vocab-translation-edit"
              aria-label={
                hasTranslation
                  ? text.editName(entry.text)
                  : text.fillName(entry.text)
              }
              onClick={() => setEditing(true)}
            >
              {hasTranslation ? text.editTranslation : text.fillTranslation}
            </button>
          </div>
        )}
      </div>
      <div>
        <span className={styles.srOnly}>{text.cellNames.status}</span>
        <span
          className={styles.status}
          data-testid="web-vocab-status"
          data-status={entry.status}
        >
          {text.status[entry.status]}
        </span>
      </div>
      <div className={styles.exampleCell}>
        <span className={styles.srOnly}>{text.cellNames.examples}</span>
        <ul className={styles.examples}>
          {entry.examples.map((example) => (
            <li key={example.id} data-testid="web-example-item">
              <span data-testid="web-example-original" lang={language}>
                {example.original}
              </span>
              {explanation?.canAskAi === true && (
                <div className={styles.askAi}>
                  <button
                    type="button"
                    data-testid="web-explain-ai-request"
                    aria-label={text.aiRequestName(example.original)}
                    disabled={explanation.ai.kind === 'loading'}
                    onClick={() => onAskAi(example.original)}
                  >
                    {text.aiRequest}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <div className={`${shared.row} ${styles.actions}`}>
          <button
            type="button"
            data-testid="web-vocab-toggle-status"
            aria-label={text.toggleName(entry.text, text.status[other])}
            disabled={toggle.kind === 'busy'}
            onClick={() => void switchStatus()}
          >
            {toggle.kind === 'busy' ? text.saving : text.toggle[other]}
          </button>
          <button
            type="button"
            data-testid="web-vocab-explain"
            aria-expanded={explainOpen}
            onClick={() => onToggleExplain(entry)}
          >
            {explainOpen ? text.collapse : text.explain}
          </button>
          <button
            type="button"
            className={shared.dangerText}
            data-testid="web-vocab-delete"
            aria-label={text.deleteName(entry.text)}
            disabled={toggle.kind === 'busy'}
            onClick={(event) => onDelete(entry, event.currentTarget)}
          >
            {text.delete}
          </button>
        </div>
      </div>
      {failure !== null && (
        <div className={styles.full}>
          <div className={shared.error} role="alert">
            <div
              className={shared.errorTitle}
              data-testid="web-vocab-item-error"
            >
              {failure.title}
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-vocab-item-error-detail"
            >
              {failure.detail}
            </div>
            <div className={shared.row}>
              <button
                type="button"
                data-testid="web-vocab-item-retry"
                aria-label={text.itemRetryName}
                onClick={() => void switchStatus()}
              >
                {text.itemRetry}
              </button>
            </div>
          </div>
        </div>
      )}
      {explanation !== null && (
        <div className={styles.full}>
          <EntryExplanation
            entry={entry}
            explanation={explanation}
            onRetryLookUp={onRetryLookUp}
            onRetryAi={onAskAi}
          />
        </div>
      )}
    </li>
  )
}
