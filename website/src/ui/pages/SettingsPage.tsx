import { useCallback, useState } from 'react'
import {
  settingsApi,
  type Settings,
  type SettingsReply,
} from '../../adapter/api/settingsApi'
import { ResourceState } from '../components/ResourceState'
import { useApiResource } from '../hooks/useApiResource'
import { languageName, LANGUAGES, LEARNING_LANGUAGES } from '../languages'
import { settingsStrings as text } from '../strings'
import styles from './SettingsPage.module.css'

type NativeError =
  | {
      readonly kind: 'failed'
      readonly reason: string
      readonly language: string
    }
  | { readonly kind: 'conflict'; readonly detail: string }

type LearningError =
  | {
      readonly kind: 'failed'
      readonly reason: string
      readonly language: string
    }
  | { readonly kind: 'conflict'; readonly detail: string }

export function SettingsPage() {
  const {
    state: load,
    retry: retryLoad,
    replace: setSettings,
  } = useApiResource(async () => {
    const reply = await settingsApi.get()
    return reply.status === 'ok'
      ? { ok: true as const, value: reply.settings }
      : {
          ok: false as const,
          reason: reply.status === 'failed' ? reply.reason : '',
        }
  }, [])
  const [selected, setSelected] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<NativeError | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [learningChoice, setLearningChoice] = useState<string | null>(null)
  const [savingLearning, setSavingLearning] = useState(false)
  const [learningError, setLearningError] = useState<LearningError | null>(null)

  const saveNative = useCallback(
    async (language: string, current: Settings) => {
      setSaving(true)
      setError(null)
      setLearningError(null)
      setMessage(null)
      const reply: SettingsReply = await settingsApi.setNativeLanguage(language)
      setSaving(false)
      if (reply.status === 'ok') {
        setSettings(reply.settings)
        setSelected('')
        setMessage(text.nativeChanged(languageName(language)))
      } else if (reply.status === 'conflict') {
        setError({
          kind: 'conflict',
          detail: text.nativeConflictDetail(
            languageName(current.learningLanguage ?? ''),
          ),
        })
      } else {
        setError({ kind: 'failed', reason: reply.reason, language })
      }
    },
    [setSettings],
  )

  const saveLearning = useCallback(
    async (language: string, current: Settings) => {
      setSavingLearning(true)
      setLearningError(null)
      setError(null)
      setMessage(null)
      const reply: SettingsReply =
        await settingsApi.setLearningLanguage(language)
      setSavingLearning(false)
      if (reply.status === 'ok') {
        setSettings(reply.settings)
        setLearningChoice(null)
        setMessage(
          current.learningLanguage === null
            ? text.learningChosen(languageName(language))
            : text.learningSwitched(languageName(language)),
        )
      } else if (reply.status === 'conflict') {
        setLearningError({
          kind: 'conflict',
          detail: text.learningConflictDetail(
            languageName(current.nativeLanguage ?? ''),
          ),
        })
      } else {
        setLearningError({ kind: 'failed', reason: reply.reason, language })
      }
    },
    [setSettings],
  )

  return (
    <main className={styles.page} data-testid="web-settings-page">
      <h1 className={styles.title}>{text.pageTitle}</h1>
      {load.kind !== 'ready' && (
        <ResourceState
          state={load}
          loadingText={text.loading}
          errorTitle={text.loadErrorTitle}
          retryLabel={text.loadRetry}
          retryName={text.loadRetryName}
          onRetry={retryLoad}
          testIds={{
            loading: 'web-settings-loading',
            error: 'web-settings-load-error',
            detail: 'web-settings-load-error-detail',
            retry: 'web-settings-load-retry',
          }}
        >
          {() => null}
        </ResourceState>
      )}
      {load.kind === 'ready' && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{text.nativeTitle}</h2>
          <p className={styles.muted}>{text.nativeDescription}</p>
          {load.value.nativeLanguage === null ? (
            <p data-testid="web-native-empty">{text.nativeEmpty}</p>
          ) : (
            <p>
              {text.nativeCurrent}
              <span data-testid="web-native-current">
                {languageName(load.value.nativeLanguage)}
              </span>
            </p>
          )}
          <div className={styles.row}>
            <select
              className={styles.select}
              data-testid="web-native-select"
              aria-label={text.nativeSelectName}
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              <option value="">{text.pleaseChoose}</option>
              {LANGUAGES.map((language) => (
                <option key={language.tag} value={language.tag}>
                  {language.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={styles.button}
              data-testid="web-native-save"
              disabled={
                saving ||
                selected === '' ||
                selected === load.value.nativeLanguage
              }
              onClick={() => void saveNative(selected, load.value)}
            >
              {saving ? text.saving : text.nativeSave}
            </button>
          </div>
          {error !== null && (
            <div className={styles.error}>
              <div className={styles.errorTitle} data-testid="web-native-error">
                {error.kind === 'conflict'
                  ? text.conflictTitle
                  : text.saveFailed}
              </div>
              <div data-testid="web-native-error-detail">
                {error.kind === 'conflict' ? error.detail : error.reason}
              </div>
              {error.kind === 'failed' && (
                <button
                  type="button"
                  className={`${styles.button} ${styles.secondary}`}
                  data-testid="web-native-retry"
                  aria-label={text.nativeRetryName}
                  onClick={() => void saveNative(error.language, load.value)}
                >
                  {text.nativeRetry}
                </button>
              )}
            </div>
          )}
        </section>
      )}
      {load.kind === 'ready' && (
        <LearningSection
          settings={load.value}
          choice={learningChoice}
          saving={savingLearning}
          error={learningError}
          onChoose={setLearningChoice}
          onSave={(language) => void saveLearning(language, load.value)}
        />
      )}
      {message !== null && (
        <p
          className={styles.message}
          data-testid="web-settings-message"
          role="status"
        >
          {message}
        </p>
      )}
    </main>
  )
}

function LearningSection({
  settings,
  choice,
  saving,
  error,
  onChoose,
  onSave,
}: {
  readonly settings: Settings
  readonly choice: string | null
  readonly saving: boolean
  readonly error: LearningError | null
  readonly onChoose: (language: string) => void
  readonly onSave: (language: string) => void
}) {
  const current = settings.learningLanguage
  const value = choice ?? current ?? ''
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{text.learningTitle}</h2>
      <p className={styles.muted}>{text.learningDescription}</p>
      {current === null ? (
        <p data-testid="web-learning-empty">{text.learningEmpty}</p>
      ) : (
        <p>
          {text.learningCurrent}
          <span data-testid="web-learning-current">
            {languageName(current)}
          </span>
        </p>
      )}
      <div className={styles.row}>
        <select
          className={styles.select}
          data-testid="web-learning-select"
          aria-label={text.learningSelectName}
          value={value}
          onChange={(event) => onChoose(event.target.value)}
        >
          {current === null && <option value="">{text.pleaseChoose}</option>}
          {LEARNING_LANGUAGES.map((language) => (
            <option key={language.tag} value={language.tag}>
              {language.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={styles.button}
          data-testid="web-learning-save"
          disabled={saving || value === '' || value === current}
          onClick={() => onSave(value)}
        >
          {saving ? text.saving : text.learningSave}
        </button>
      </div>
      {error !== null && (
        <div className={styles.error}>
          <div className={styles.errorTitle} data-testid="web-learning-error">
            {error.kind === 'conflict' ? text.conflictTitle : text.saveFailed}
          </div>
          <div data-testid="web-learning-error-detail">
            {error.kind === 'conflict' ? error.detail : error.reason}
          </div>
          {error.kind === 'failed' && (
            <button
              type="button"
              className={`${styles.button} ${styles.secondary}`}
              data-testid="web-learning-retry"
              aria-label={text.learningRetryName}
              onClick={() => onSave(error.language)}
            >
              {text.learningRetry}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
