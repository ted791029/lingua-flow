import { useEffect, useRef, useState } from 'react'
import {
  vocabularyApi,
  type VocabularyEntry,
} from '../../adapter/api/vocabularyApi'
import { vocabularyStrings as text } from '../strings'
import { ExplanationView, type AiState } from './ExplanationView'
import { TranslationEditor } from './TranslationEditor'
import styles from './VocabularyRow.module.css'

/** 單字庫的一筆（UI-06）：原文、翻譯（可修改）、狀態（可切換）、例句、刪除與查看解釋。 */
export function VocabularyRow({
  entry,
  language,
  nativeLanguage,
  explainOpen,
  onToggleExplain,
  onDelete,
  onChanged,
  announce,
}: {
  readonly entry: VocabularyEntry
  readonly language: string
  readonly nativeLanguage: string | null
  readonly explainOpen: boolean
  readonly onToggleExplain: (entry: VocabularyEntry) => void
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
  const [ai, setAi] = useState<AiState>({ kind: 'idle' })
  const aiSeq = useRef(0)
  const editButton = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      editButton.current?.focus()
    }
  }, [editing])

  // 解釋區收起時，進行中與已有的 AI 解釋一併捨棄
  const [wasOpen, setWasOpen] = useState(explainOpen)
  if (wasOpen !== explainOpen) {
    setWasOpen(explainOpen)
    if (!explainOpen) {
      setAi({ kind: 'idle' })
    }
  }
  useEffect(() => {
    aiSeq.current += 1
  }, [explainOpen])

  const other = entry.status === 'memorizing' ? 'mastered' : 'memorizing'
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

  const requestAi = async (sentence: string) => {
    if (nativeLanguage === null) {
      return
    }
    aiSeq.current += 1
    const seq = aiSeq.current
    setAi({ kind: 'loading', sentence })
    const reply = await vocabularyApi.explain(
      entry.text,
      sentence,
      language,
      nativeLanguage,
    )
    if (seq !== aiSeq.current) {
      return
    }
    setAi(
      reply.status === 'ok'
        ? { kind: 'ready', sentence, explanation: reply.value.explanation }
        : { kind: 'failed', sentence },
    )
  }

  const hasTranslation = entry.translation !== null && entry.translation !== ''
  return (
    <li className={styles.item} data-testid="web-vocab-item">
      <div>
        <span className={styles.srOnly}>{text.cellNames.text}</span>
        <span data-testid="web-vocab-text" lang={language}>
          {entry.text}
        </span>
      </div>
      <div>
        <span className={styles.srOnly}>{text.cellNames.translation}</span>
        <span
          data-testid="web-vocab-translation"
          lang={entry.translationLanguage ?? ''}
        >
          {entry.translation}
        </span>
        {editing ? (
          <TranslationEditor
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
          <div>
            <button
              ref={editButton}
              type="button"
              className={styles.button}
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
      <div>
        <span className={styles.srOnly}>{text.cellNames.examples}</span>
        <ul className={styles.examples}>
          {entry.examples.map((example) => (
            <li key={example.id} data-testid="web-example-item">
              <span data-testid="web-example-original" lang={language}>
                {example.original}
              </span>
              {explainOpen && nativeLanguage !== null && (
                <button
                  type="button"
                  className={styles.button}
                  data-testid="web-explain-ai-request"
                  aria-label={text.aiRequestName(example.original)}
                  onClick={() => void requestAi(example.original)}
                >
                  {text.aiRequest}
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.button}
            data-testid="web-vocab-toggle-status"
            aria-label={text.toggleName(entry.text, text.status[other])}
            disabled={toggle.kind === 'busy'}
            onClick={() => void switchStatus()}
          >
            {text.toggle[other]}
          </button>
          <button
            type="button"
            className={styles.button}
            data-testid="web-vocab-explain"
            aria-expanded={explainOpen}
            onClick={() => onToggleExplain(entry)}
          >
            {explainOpen ? text.collapse : text.explain}
          </button>
          <button
            type="button"
            className={styles.button}
            data-testid="web-vocab-delete"
            aria-label={text.deleteName(entry.text)}
            onClick={(event) => onDelete(entry, event.currentTarget)}
          >
            {text.delete}
          </button>
        </div>
        {toggle.kind === 'failed' && (
          <div className={styles.error}>
            <div data-testid="web-vocab-item-error">{text.itemFailed}</div>
            <div data-testid="web-vocab-item-error-detail">{toggle.reason}</div>
            <button
              type="button"
              className={styles.button}
              data-testid="web-vocab-item-retry"
              aria-label={text.itemRetryName}
              onClick={() => void switchStatus()}
            >
              {text.itemRetry}
            </button>
          </div>
        )}
      </div>
      {explainOpen && (
        <ExplanationView
          entry={entry}
          nativeLanguage={nativeLanguage}
          ai={ai}
          onRetryAi={(sentence) => void requestAi(sentence)}
        />
      )}
    </li>
  )
}
