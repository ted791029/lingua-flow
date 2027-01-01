import { useEffect, useRef, useState } from 'react'
import { otherStatus, type Phrase } from 'core'
import {
  vocabularyApi,
  type VocabularyEntry,
} from '../../adapter/api/vocabularyApi'
import { Text, useText } from '../interfaceTexts'
import type { ExplanationArea, Website } from '../Website'
import { EntryExplanation } from './EntryExplanation'
import { TranslationEditor } from './TranslationEditor'
import shared from '../styles/shared.module.css'
import styles from './VocabularyRow.module.css'

/** 切換狀態的按鈕、它的名稱與完成後的說明：每種狀態各一段文字，不拼接。 */
const SWITCH = {
  memorizing: 'website.vocabulary.toggle.toMemorizing',
  mastered: 'website.vocabulary.toggle.toMastered',
} as const
const SWITCH_NAME = {
  memorizing: 'website.vocabulary.toggle.toMemorizingName',
  mastered: 'website.vocabulary.toggle.toMasteredName',
} as const
const DONE = {
  memorizing: 'website.vocabulary.toggle.doneMemorizing',
  mastered: 'website.vocabulary.toggle.doneMastered',
} as const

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
  readonly announce: (message: Phrase) => void
}) {
  const t = useText()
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
    announce({
      code: DONE[reply.value.status],
      values: { text: entry.text },
    })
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
    announce({ code: 'website.vocabulary.translation.saved' })
    return null
  }

  const hasTranslation = entry.translation !== null && entry.translation !== ''
  const failure =
    toggle.kind === 'failed'
      ? website.showFailure('common.updateFailed', toggle.reason)
      : null
  return (
    <li className={styles.item} data-testid="web-vocab-item">
      <div>
        <span className={styles.srOnly}>
          <Text code="website.vocabulary.cell.text" />
        </span>
        <h2
          className={styles.word}
          data-testid="web-vocab-text"
          lang={language}
        >
          {entry.text}
        </h2>
      </div>
      <div className={styles.translationCell}>
        <span className={styles.srOnly}>
          <Text code="website.vocabulary.cell.translation" />
        </span>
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
                  ? t('website.vocabulary.translation.editName', {
                      text: entry.text,
                    })
                  : t('website.vocabulary.translation.fillName', {
                      text: entry.text,
                    })
              }
              onClick={() => setEditing(true)}
            >
              <Text
                code={
                  hasTranslation
                    ? 'website.vocabulary.translation.edit'
                    : 'website.vocabulary.translation.fill'
                }
              />
            </button>
          </div>
        )}
      </div>
      <div>
        <span className={styles.srOnly}>
          <Text code="website.vocabulary.cell.status" />
        </span>
        <span
          className={styles.status}
          data-testid="web-vocab-status"
          data-status={entry.status}
        >
          <Text code={`common.status.${entry.status}`} />
        </span>
      </div>
      <div className={styles.exampleCell}>
        <span className={styles.srOnly}>
          <Text code="website.vocabulary.cell.examples" />
        </span>
        <ul className={styles.examples}>
          {entry.examples.map((example) => {
            const original = website.showExample(example.original)
            return (
              <li key={example.id} data-testid="web-example-item">
                <span data-testid="web-example-original" lang={language}>
                  {original}
                </span>
                {explanation?.canAskAi === true && (
                  <div className={styles.askAi}>
                    <button
                      type="button"
                      data-testid="web-explain-ai-request"
                      aria-label={t('website.vocabulary.explain.askAiName', {
                        sentence: original,
                      })}
                      disabled={explanation.ai.kind === 'loading'}
                      onClick={() => onAskAi(original)}
                    >
                      <Text code="website.vocabulary.explain.askAi" />
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <div className={`${shared.row} ${styles.actions}`}>
          <button
            type="button"
            data-testid="web-vocab-toggle-status"
            aria-label={t(SWITCH_NAME[other], { text: entry.text })}
            disabled={toggle.kind === 'busy'}
            onClick={() => void switchStatus()}
          >
            <Text
              code={toggle.kind === 'busy' ? 'common.saving' : SWITCH[other]}
            />
          </button>
          <button
            type="button"
            data-testid="web-vocab-explain"
            aria-expanded={explainOpen}
            onClick={() => onToggleExplain(entry)}
          >
            <Text
              code={
                explainOpen
                  ? 'website.vocabulary.explain.close'
                  : 'website.vocabulary.explain.open'
              }
            />
          </button>
          <button
            type="button"
            className={shared.dangerText}
            data-testid="web-vocab-delete"
            aria-label={t('website.vocabulary.delete.name', {
              text: entry.text,
            })}
            disabled={toggle.kind === 'busy'}
            onClick={(event) => onDelete(entry, event.currentTarget)}
          >
            <Text code="website.vocabulary.delete.button" />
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
              <Text {...failure.title} />
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-vocab-item-error-detail"
            >
              <Text {...failure.detail} />
            </div>
            <div className={shared.row}>
              <button
                type="button"
                data-testid="web-vocab-item-retry"
                aria-label={t('common.retrySwitchStatus')}
                onClick={() => void switchStatus()}
              >
                <Text code="common.retry" />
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
