import { Link } from 'react-router'
import type { TranslationState } from 'core'
import type { VocabularyEntry } from '../../adapter/api/vocabularyApi'
import { vocabularyStrings as text } from '../strings'
import type { ExplanationArea } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './EntryExplanation.module.css'

/** 沒有辭典解釋時代替它的機器翻譯。 */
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
        <p role="status" data-testid="web-explain-translation-loading">
          {text.translating}
        </p>
      )
    case 'text':
      return (
        <p>
          <span
            data-testid="web-explain-translation"
            lang={nativeLanguage ?? undefined}
          >
            {translation.text}
          </span>{' '}
          <span
            className={styles.tag}
            data-testid="web-explain-translation-label"
          >
            {text.translationLabel}
          </span>
        </p>
      )
    case 'unavailable':
      return (
        <div>
          <p
            className={styles.title}
            role="alert"
            data-testid="web-explain-translation-error"
          >
            {text.untranslatable}
          </p>
          <p data-testid="web-explain-translation-error-detail">
            {text.untranslatableDetail}
          </p>
        </div>
      )
  }
}

/** 一筆單字庫項目下方的解釋區（UI-06）：以母語顯示辭典解釋或機器翻譯，並顯示依例句的 AI 解釋。 */
export function EntryExplanation({
  entry,
  explanation,
  onRetryLookUp,
  onRetryAi,
}: {
  readonly entry: VocabularyEntry
  readonly explanation: ExplanationArea
  readonly onRetryLookUp: () => void
  readonly onRetryAi: (sentence: string) => void
}) {
  const { ai, baseForm, lookup, nativeLanguage, translation } = explanation
  const dictionary = lookup.kind === 'done' ? lookup.dictionary : null
  return (
    <div
      className={styles.explain}
      data-testid="web-explain"
      role="group"
      aria-label={text.explainName(entry.text)}
    >
      {lookup.kind === 'noNative' && (
        <div>
          <p className={styles.title} data-testid="web-explain-no-native">
            {text.noNativeTitle}
          </p>
          <p data-testid="web-explain-no-native-detail">
            {text.noNativeDetail}
          </p>
          <Link to="/settings" data-testid="web-explain-open-settings">
            {text.openSettingsLink}
          </Link>
        </div>
      )}
      {lookup.kind === 'loading' && (
        <p role="status" data-testid="web-explain-loading">
          {text.lookingUp}
        </p>
      )}
      {lookup.kind === 'failed' && (
        <div>
          <div className={`${shared.error} ${styles.error}`} role="alert">
            <div
              className={shared.errorTitle}
              data-testid="web-explain-lookup-error"
            >
              {text.lookupFailed}
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-explain-lookup-error-detail"
            >
              {lookup.reason}
            </div>
          </div>
          <button
            type="button"
            data-testid="web-explain-lookup-retry"
            aria-label={text.lookupRetryName}
            onClick={onRetryLookUp}
          >
            {text.itemRetry}
          </button>
        </div>
      )}
      {dictionary !== null && dictionary.result !== 'no_dictionary' && (
        <div>
          <h3
            className={styles.heading}
            data-testid="web-explain-dictionary-title"
          >
            {text.dictionaryTitle}
          </h3>
          {dictionary.result === 'not_found' ? (
            <div data-testid="web-explain-dictionary-missing">
              {text.dictionaryMissing}
            </div>
          ) : (
            <>
              {baseForm !== null && (
                <p>
                  {text.lemma}
                  <b data-testid="web-explain-lemma" lang={entry.language}>
                    {baseForm}
                  </b>
                </p>
              )}
              {dictionary.phonetic !== null && (
                <p className={styles.muted}>{dictionary.phonetic}</p>
              )}
              <ul className={styles.senses}>
                {dictionary.senses.map((sense, index) => (
                  <li key={index}>
                    {sense.partOfSpeech !== null && (
                      <span className={styles.muted}>
                        {sense.partOfSpeech}{' '}
                      </span>
                    )}
                    <span
                      data-testid="web-explain-dictionary"
                      lang={nativeLanguage ?? undefined}
                    >
                      {sense.definition}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      <Translation translation={translation} nativeLanguage={nativeLanguage} />
      {ai.kind !== 'idle' && (
        <div className={styles.ai}>
          <h3 className={styles.heading} data-testid="web-explain-ai-title">
            {text.aiTitle}
          </h3>
          <p>
            {text.aiSentence}
            <span data-testid="web-explain-ai-sentence" lang={entry.language}>
              {ai.sentence}
            </span>
          </p>
          {ai.kind === 'loading' && (
            <p role="status" data-testid="web-explain-ai-loading">
              {text.aiLoading}
            </p>
          )}
          {ai.kind === 'result' && (
            <p
              data-testid="web-explain-ai-result"
              lang={nativeLanguage ?? undefined}
            >
              {ai.explanation}
            </p>
          )}
        </div>
      )}
      {ai.kind === 'failed' && (
        <div>
          <div className={`${shared.error} ${styles.error}`} role="alert">
            <div
              className={shared.errorTitle}
              data-testid="web-explain-ai-error"
            >
              {text.aiFailed}
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-explain-ai-error-detail"
            >
              {text.aiFailedDetail}
            </div>
          </div>
          <button
            type="button"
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
