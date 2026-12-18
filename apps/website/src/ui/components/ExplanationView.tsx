import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  vocabularyApi,
  type DictionaryLookup,
  type VocabularyEntry,
} from '../../adapter/api/vocabularyApi'
import { vocabularyStrings as text } from '../strings'
import styles from './ExplanationView.module.css'

type Lookup =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: string }
  | { readonly kind: 'ready'; readonly value: DictionaryLookup }

/** 單字庫項目的 AI 解釋狀態：依哪一句、進行中、成功或失敗。 */
export type AiState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading'; readonly sentence: string }
  | {
      readonly kind: 'ready'
      readonly sentence: string
      readonly explanation: string
    }
  | { readonly kind: 'failed'; readonly sentence: string }

/** 一筆單字庫項目下方的解釋區（UI-06）：以母語顯示辭典解釋，並顯示依例句的 AI 解釋。 */
export function ExplanationView({
  entry,
  nativeLanguage,
  ai,
  onRetryAi,
}: {
  readonly entry: VocabularyEntry
  readonly nativeLanguage: string | null
  readonly ai: AiState
  readonly onRetryAi: (sentence: string) => void
}) {
  const [lookup, setLookup] = useState<Lookup>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (nativeLanguage === null) {
      return undefined
    }
    let active = true
    void vocabularyApi.dictionary(entry.id, nativeLanguage).then((reply) => {
      if (active) {
        setLookup(
          reply.status === 'ok'
            ? { kind: 'ready', value: reply.value }
            : { kind: 'failed', reason: reply.reason },
        )
      }
    })
    return () => {
      active = false
    }
  }, [entry.id, nativeLanguage, attempt])

  return (
    <div
      className={styles.explain}
      data-testid="web-explain"
      role="group"
      aria-label={text.explainName(entry.text)}
    >
      {nativeLanguage === null && (
        <div>
          <div data-testid="web-explain-no-native">{text.noNativeTitle}</div>
          <p className={styles.muted}>{text.noNativeDetail}</p>
          <Link to="/settings" data-testid="web-explain-open-settings">
            {text.openSettingsLink}
          </Link>
        </div>
      )}
      {nativeLanguage !== null && lookup.kind === 'loading' && (
        <p data-testid="web-explain-loading">{text.lookingUp}</p>
      )}
      {nativeLanguage !== null && lookup.kind === 'failed' && (
        <div className={styles.error}>
          <div data-testid="web-explain-lookup-error">{text.lookupFailed}</div>
          <div data-testid="web-explain-lookup-error-detail">
            {lookup.reason}
          </div>
          <button
            type="button"
            className={styles.button}
            data-testid="web-explain-lookup-retry"
            aria-label={text.lookupRetryName}
            onClick={() => {
              setLookup({ kind: 'loading' })
              setAttempt((count) => count + 1)
            }}
          >
            {text.itemRetry}
          </button>
        </div>
      )}
      {nativeLanguage !== null &&
        lookup.kind === 'ready' &&
        lookup.value.result === 'found' && (
          <div>
            <h3 className={styles.heading}>{text.dictionaryTitle}</h3>
            {lookup.value.lemma !== null && (
              <p className={styles.muted}>
                {text.lemma}
                <span data-testid="web-explain-lemma" lang={entry.language}>
                  {lookup.value.lemma}
                </span>
              </p>
            )}
            {lookup.value.phonetic !== null && (
              <p className={styles.muted}>{lookup.value.phonetic}</p>
            )}
            <ul className={styles.senses}>
              {lookup.value.senses.map((sense, index) => (
                <li key={index}>
                  {sense.partOfSpeech !== null && (
                    <span className={styles.muted}>{sense.partOfSpeech} </span>
                  )}
                  <span
                    data-testid="web-explain-dictionary"
                    lang={nativeLanguage}
                  >
                    {sense.definition}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      {nativeLanguage !== null &&
        lookup.kind === 'ready' &&
        lookup.value.result !== 'found' && (
          <div>
            <div data-testid="web-explain-dictionary-missing">
              {text.dictionaryMissing}
            </div>
            <p className={styles.muted}>{text.translateHint}</p>
          </div>
        )}
      {ai.kind === 'loading' && (
        <p data-testid="web-explain-ai-loading">{text.aiLoading}</p>
      )}
      {ai.kind === 'ready' && nativeLanguage !== null && (
        <div>
          <h3 className={styles.heading}>{text.aiTitle}</h3>
          <p className={styles.muted}>
            {text.aiSentence}
            <span data-testid="web-explain-ai-sentence" lang={entry.language}>
              {ai.sentence}
            </span>
          </p>
          <p data-testid="web-explain-ai-result" lang={nativeLanguage}>
            {ai.explanation}
          </p>
        </div>
      )}
      {ai.kind === 'failed' && (
        <div className={styles.error}>
          <div data-testid="web-explain-ai-error">{text.aiFailed}</div>
          <div data-testid="web-explain-ai-error-detail">
            {text.aiFailedDetail}
          </div>
          <button
            type="button"
            className={styles.button}
            data-testid="web-explain-ai-retry"
            aria-label={text.aiRetryName}
            onClick={() => onRetryAi(ai.sentence)}
          >
            {text.itemRetry}
          </button>
        </div>
      )}
    </div>
  )
}
