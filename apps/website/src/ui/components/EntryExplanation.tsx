import { Link } from 'react-router'
import { TranscriptionKind, type TranslationState } from 'core'
import type { VocabularyEntry } from '../../adapter/api/vocabularyApi'
import { Text, useText } from '../interfaceTexts'
import { failureDetail } from '../failures'
import type { ExplanationArea } from '../Website'
import { Sound } from './Sound'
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
          <Text code="common.machineTranslation.loading" />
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
            <Text code="common.machineTranslation.label" />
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
            <Text code="common.machineTranslation.failed" />
          </p>
          <p data-testid="web-explain-translation-error-detail">
            <Text code="website.vocabulary.explain.untranslatableDetail" />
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
  withoutSound = false,
}: {
  readonly entry: VocabularyEntry
  readonly explanation: ExplanationArea
  readonly onRetryLookUp: () => void
  readonly onRetryAi: (sentence: string) => void
  /** 複習卡片的單字下方已有標音，卡片內展開的解釋不再顯示。 */
  readonly withoutSound?: boolean
}) {
  const t = useText()
  const { ai, baseForm, lookup, nativeLanguage, translation } = explanation
  const dictionary = lookup.kind === 'done' ? lookup.dictionary : null
  const hasDictionaryTitle =
    dictionary !== null && dictionary.result !== 'no_dictionary'
  // 日文項目展開的解釋不顯示讀音（UI-03）
  const sound = !withoutSound &&
    explanation.transcription?.getKind() === TranscriptionKind.KK && (
      <Sound
        transcription={explanation.transcription}
        testIdPrefix="web-explain"
        className={styles.sound}
      />
    )
  return (
    <div
      className={styles.explain}
      data-testid="web-explain"
      role="group"
      aria-label={t('website.vocabulary.explain.name', { text: entry.text })}
    >
      {!hasDictionaryTitle && sound}
      {lookup.kind === 'noNative' && (
        <div>
          <p className={styles.title} data-testid="web-explain-no-native">
            <Text code="website.vocabulary.explain.noNative" />
          </p>
          <p data-testid="web-explain-no-native-detail">
            <Text code="website.vocabulary.explain.noNativeDetail" />
          </p>
          <Link to="/settings" data-testid="web-explain-open-settings">
            <Text code="website.openSettings" />
          </Link>
        </div>
      )}
      {lookup.kind === 'loading' && (
        <p role="status" data-testid="web-explain-loading">
          <Text code="common.dictionary.loading" />
        </p>
      )}
      {lookup.kind === 'failed' && (
        <div>
          <div className={`${shared.error} ${styles.error}`} role="alert">
            <div
              className={shared.errorTitle}
              data-testid="web-explain-lookup-error"
            >
              <Text code="common.dictionary.failed" />
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-explain-lookup-error-detail"
            >
              <Text code={failureDetail(lookup.reason)} />
            </div>
          </div>
          <button
            type="button"
            data-testid="web-explain-lookup-retry"
            aria-label={t('common.dictionary.retryName')}
            onClick={onRetryLookUp}
          >
            <Text code="common.retry" />
          </button>
        </div>
      )}
      {dictionary !== null && dictionary.result !== 'no_dictionary' && (
        <div>
          <h3
            className={styles.heading}
            data-testid="web-explain-dictionary-title"
          >
            <Text code="common.dictionary.title" />
          </h3>
          {sound}
          {dictionary.result === 'not_found' ? (
            <div data-testid="web-explain-dictionary-missing">
              <Text code="common.dictionary.missing" />
            </div>
          ) : (
            <>
              {baseForm !== null && (
                <p>
                  <Text
                    code="common.dictionary.lemma"
                    values={{
                      lemma: (
                        <b
                          data-testid="web-explain-lemma"
                          lang={entry.language}
                        >
                          {baseForm}
                        </b>
                      ),
                    }}
                  />
                </p>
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
            <Text code="common.ai.title" />
          </h3>
          <p>
            <Text
              code="website.vocabulary.explain.aiSentence"
              values={{
                sentence: (
                  <span
                    data-testid="web-explain-ai-sentence"
                    lang={entry.language}
                  >
                    {ai.sentence}
                  </span>
                ),
              }}
            />
          </p>
          {ai.kind === 'loading' && (
            <p role="status" data-testid="web-explain-ai-loading">
              <Text code="common.ai.loading" />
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
              <Text code="common.ai.failed" />
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-explain-ai-error-detail"
            >
              <Text code="common.ai.failedDetail" />
            </div>
          </div>
          <button
            type="button"
            data-testid="web-explain-ai-retry"
            aria-label={t('common.ai.retryName')}
            onClick={() => onRetryAi(ai.sentence)}
          >
            <Text code="common.retry" />
          </button>
        </div>
      )}
    </div>
  )
}
