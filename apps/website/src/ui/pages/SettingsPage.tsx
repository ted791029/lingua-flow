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
import { useWebsite, type ErrorNotice } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './SettingsPage.module.css'

/** 一個設定區的錯誤；`retryLanguage` 為儲存失敗時可以重試的語言，語言衝突時為 null。 */
interface SaveError {
  readonly notice: ErrorNotice
  readonly retryLanguage: string | null
}

/** 母語與學習語言相同：選單標為不合格並指向說明。 */
function isConflict(error: SaveError | null): boolean {
  return error !== null && error.retryLanguage === null
}

const NATIVE_ERROR_ID = 'web-native-error'
const LEARNING_ERROR_ID = 'web-learning-error'

export function SettingsPage() {
  const website = useWebsite()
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
  const [error, setError] = useState<SaveError | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [learningChoice, setLearningChoice] = useState<string | null>(null)
  const [savingLearning, setSavingLearning] = useState(false)
  const [learningError, setLearningError] = useState<SaveError | null>(null)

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
          notice: website.showSameLanguageError(
            text.nativeConflictDetail(
              languageName(current.learningLanguage ?? ''),
            ),
          ),
          retryLanguage: null,
        })
      } else {
        setError({
          notice: website.showFailure(text.saveFailed, reply.reason),
          retryLanguage: language,
        })
      }
    },
    [setSettings, website],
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
          notice: website.showSameLanguageError(
            text.learningConflictDetail(
              languageName(current.nativeLanguage ?? ''),
            ),
          ),
          retryLanguage: null,
        })
      } else {
        setLearningError({
          notice: website.showFailure(text.saveFailed, reply.reason),
          retryLanguage: language,
        })
      }
    },
    [setSettings, website],
  )

  return (
    <main className={styles.page} data-testid="web-settings-page">
      <h1 className={styles.title} data-testid="web-page-title">
        {text.pageTitle}
      </h1>
      {message !== null && (
        <p
          className={styles.message}
          data-testid="web-settings-message"
          role="status"
        >
          {message}
        </p>
      )}
      {load.kind !== 'ready' && (
        <ResourceState
          state={load}
          className={shared.box}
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
        <section
          className={`${shared.box} ${shared.striped} ${styles.section}`}
          data-testid="web-native-card"
        >
          <h2 data-testid="web-native-title">{text.nativeTitle}</h2>
          <p className={styles.muted} data-testid="web-native-description">
            {text.nativeDescription}
          </p>
          {load.value.nativeLanguage === null ? (
            <p data-testid="web-native-empty">{text.nativeEmpty}</p>
          ) : (
            <p>
              {text.nativeCurrent}
              <span className={styles.current} data-testid="web-native-current">
                {languageName(load.value.nativeLanguage)}
              </span>
            </p>
          )}
          <div className={shared.row}>
            <select
              data-testid="web-native-select"
              aria-label={text.nativeSelectName}
              aria-invalid={isConflict(error) || undefined}
              aria-describedby={isConflict(error) ? NATIVE_ERROR_ID : undefined}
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
              className={shared.primary}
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
            <div className={shared.error} role="alert" id={NATIVE_ERROR_ID}>
              <div className={shared.errorTitle} data-testid="web-native-error">
                {error.notice.title}
              </div>
              <div
                className={shared.errorDetail}
                data-testid="web-native-error-detail"
              >
                {error.notice.detail}
              </div>
              {error.retryLanguage !== null && (
                <div className={shared.row}>
                  <button
                    type="button"
                    data-testid="web-native-retry"
                    aria-label={text.nativeRetryName}
                    onClick={() =>
                      void saveNative(error.retryLanguage ?? '', load.value)
                    }
                  >
                    {text.nativeRetry}
                  </button>
                </div>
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
  readonly error: SaveError | null
  readonly onChoose: (language: string) => void
  readonly onSave: (language: string) => void
}) {
  const current = settings.learningLanguage
  const value = choice ?? current ?? ''
  return (
    <section
      className={`${shared.box} ${shared.striped} ${styles.section}`}
      data-testid="web-learning-card"
    >
      <h2 data-testid="web-learning-title">{text.learningTitle}</h2>
      <p className={styles.muted} data-testid="web-learning-description">
        {text.learningDescription}
      </p>
      {current === null ? (
        <p data-testid="web-learning-empty">{text.learningEmpty}</p>
      ) : (
        <p>
          {text.learningCurrent}
          <span className={styles.current} data-testid="web-learning-current">
            {languageName(current)}
          </span>
        </p>
      )}
      <div className={shared.row}>
        <select
          data-testid="web-learning-select"
          aria-label={text.learningSelectName}
          aria-invalid={isConflict(error) || undefined}
          aria-describedby={isConflict(error) ? LEARNING_ERROR_ID : undefined}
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
          className={shared.primary}
          data-testid="web-learning-save"
          disabled={saving || value === '' || value === current}
          onClick={() => onSave(value)}
        >
          {saving ? text.saving : text.learningSave}
        </button>
      </div>
      {error !== null && (
        <div className={shared.error} role="alert" id={LEARNING_ERROR_ID}>
          <div className={shared.errorTitle} data-testid="web-learning-error">
            {error.notice.title}
          </div>
          <div
            className={shared.errorDetail}
            data-testid="web-learning-error-detail"
          >
            {error.notice.detail}
          </div>
          {error.retryLanguage !== null && (
            <div className={shared.row}>
              <button
                type="button"
                data-testid="web-learning-retry"
                aria-label={text.learningRetryName}
                onClick={() => onSave(error.retryLanguage ?? '')}
              >
                {text.learningRetry}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
