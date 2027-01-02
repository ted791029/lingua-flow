import { useCallback, useState } from 'react'
import type { InterfaceTextCode, Phrase } from 'core'
import { settingsApi, type Settings } from '../../adapter/api/settingsApi'
import { ResourceState } from '../components/ResourceState'
import { VoiceSettings } from '../components/VoiceSettings'
import { useApiResource } from '../hooks/useApiResource'
import {
  LANGUAGES,
  LEARNING_LANGUAGES,
  type LanguageOption,
} from '../languages'
import {
  Text,
  useFilledAttributes,
  useInterfaceTexts,
  useText,
} from '../interfaceTexts'
import { refreshDueCount } from '../dueCount'
import { useWebsite, type SaveError } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './SettingsPage.module.css'

/** 母語與學習語言相同：選單標為不合格並指向說明。 */
function isConflict(error: SaveError | null): boolean {
  return error !== null && error.retryLanguage === null
}

const NATIVE_ERROR_ID = 'web-native-error'
const LEARNING_ERROR_ID = 'web-learning-error'

/** 「目前的母語：日文」這一段，語言名稱的位置由翻譯決定。 */
function CurrentLanguage({
  code,
  language,
  testId,
}: {
  readonly code: InterfaceTextCode
  readonly language: string
  readonly testId: string
}) {
  const texts = useInterfaceTexts()
  return (
    <p>
      <Text
        code={code}
        values={{
          language: (
            <span className={styles.current} data-testid={testId}>
              {texts.languageName(language, code)}
            </span>
          ),
        }}
      />
    </p>
  )
}

/** 語言的選項，各自標示自己的語言。 */
function LanguageOptions({
  languages,
}: {
  readonly languages: readonly LanguageOption[]
}) {
  return languages.map((language) => (
    <option key={language.tag} value={language.tag} lang={language.tag}>
      {language.name}
    </option>
  ))
}

export function SettingsPage() {
  const t = useText()
  const filled = useFilledAttributes()
  const website = useWebsite()
  const {
    state: load,
    retry: retryLoad,
    replace: setSettings,
  } = useApiResource(async () => {
    const reply = await settingsApi.get()
    if (reply.status !== 'ok') {
      return {
        ok: false as const,
        reason: reply.status === 'failed' ? reply.reason : '',
      }
    }
    website.applySettings(reply.settings)
    return { ok: true as const, value: reply.settings }
  }, [])
  const [selected, setSelected] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<SaveError | null>(null)
  const [message, setMessage] = useState<Phrase | null>(null)
  const [learningChoice, setLearningChoice] = useState<string | null>(null)
  const [savingLearning, setSavingLearning] = useState(false)
  const [learningError, setLearningError] = useState<SaveError | null>(null)

  const saveNative = useCallback(
    async (language: string) => {
      setSaving(true)
      setError(null)
      setLearningError(null)
      setMessage(null)
      const outcome = await website.saveNativeLanguage(language)
      setSaving(false)
      if (outcome.status === 'saved') {
        setSettings(outcome.settings)
        setSelected('')
        setMessage(outcome.message)
      } else {
        setError(outcome.error)
        if (outcome.error.retryLanguage === null) {
          setSelected('')
        }
      }
    },
    [setSettings, website],
  )

  const saveLearning = useCallback(
    async (language: string) => {
      setSavingLearning(true)
      setLearningError(null)
      setError(null)
      setMessage(null)
      const outcome = await website.saveLearningLanguage(language)
      setSavingLearning(false)
      if (outcome.status === 'saved') {
        // 到期張數依當前學習語言，換語言後重新取得（20261225-153844/R-08）
        void refreshDueCount()
        setSettings(outcome.settings)
        setLearningChoice(null)
        setMessage(outcome.message)
      } else {
        setLearningError(outcome.error)
      }
    },
    [setSettings, website],
  )

  return (
    <main className={styles.page} data-testid="web-settings-page">
      <h1 className={styles.title} data-testid="web-page-title">
        <Text code="website.nav.settings" />
      </h1>
      {message !== null && (
        <p
          className={styles.message}
          data-testid="web-settings-message"
          role="status"
        >
          <Text {...message} />
        </p>
      )}
      {load.kind !== 'ready' && (
        <ResourceState
          state={load}
          className={shared.box}
          errorTitle={'website.settings.load.failed'}
          retryName={'website.settings.load.retryName'}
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
          <h2 data-testid="web-native-title">
            <Text code="website.settings.native.title" />
          </h2>
          <p className={styles.muted} data-testid="web-native-description">
            <Text code="website.settings.native.description" />
          </p>
          {load.value.nativeLanguage === null ? (
            <p data-testid="web-native-empty">
              <Text code="website.settings.native.empty" />
            </p>
          ) : (
            <CurrentLanguage
              code="website.settings.native.current"
              language={load.value.nativeLanguage}
              testId="web-native-current"
            />
          )}
          <div className={shared.row}>
            <select
              data-testid="web-native-select"
              aria-label={t('website.settings.native.selectName')}
              aria-invalid={isConflict(error) || undefined}
              aria-describedby={isConflict(error) ? NATIVE_ERROR_ID : undefined}
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              <option value="" {...filled('website.settings.choose')}>
                {t('website.settings.choose')}
              </option>
              <LanguageOptions languages={LANGUAGES} />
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
              onClick={() => void saveNative(selected)}
            >
              <Text
                code={saving ? 'common.saving' : 'website.settings.native.save'}
              />
            </button>
          </div>
          {error !== null && (
            <div className={shared.error} role="alert" id={NATIVE_ERROR_ID}>
              <div className={shared.errorTitle} data-testid="web-native-error">
                <Text {...error.notice.title} />
              </div>
              <div
                className={shared.errorDetail}
                data-testid="web-native-error-detail"
              >
                <Text {...error.notice.detail} />
              </div>
              {error.retryLanguage !== null && (
                <div className={shared.row}>
                  <button
                    type="button"
                    data-testid="web-native-retry"
                    aria-label={t('website.settings.native.retryName')}
                    onClick={() => void saveNative(error.retryLanguage ?? '')}
                  >
                    <Text code="common.retry" />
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
          onSave={(language) => void saveLearning(language)}
        />
      )}
      {load.kind === 'ready' && (
        <VoiceSettings
          website={website}
          settings={load.value}
          onSaving={() => setMessage(null)}
          onSaved={(settings, saved) => {
            website.applySettings(settings)
            setSettings(settings)
            setMessage(saved)
          }}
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
  const t = useText()
  const filled = useFilledAttributes()
  const current = settings.learningLanguage
  const value = choice ?? current ?? ''
  return (
    <section
      className={`${shared.box} ${shared.striped} ${styles.section}`}
      data-testid="web-learning-card"
    >
      <h2 data-testid="web-learning-title">
        <Text code="website.settings.learning.title" />
      </h2>
      <p className={styles.muted} data-testid="web-learning-description">
        <Text code="website.settings.learning.description" />
      </p>
      {current === null ? (
        <p data-testid="web-learning-empty">
          <Text code="website.settings.learning.empty" />
        </p>
      ) : (
        <CurrentLanguage
          code="website.settings.learning.current"
          language={current}
          testId="web-learning-current"
        />
      )}
      <div className={shared.row}>
        <select
          data-testid="web-learning-select"
          aria-label={t('website.settings.learning.selectName')}
          aria-invalid={isConflict(error) || undefined}
          aria-describedby={isConflict(error) ? LEARNING_ERROR_ID : undefined}
          value={value}
          onChange={(event) => onChoose(event.target.value)}
        >
          {current === null && (
            <option value="" {...filled('website.settings.choose')}>
              {t('website.settings.choose')}
            </option>
          )}
          <LanguageOptions languages={LEARNING_LANGUAGES} />
        </select>
        <button
          type="button"
          className={shared.primary}
          data-testid="web-learning-save"
          disabled={saving || value === '' || value === current}
          onClick={() => onSave(value)}
        >
          <Text
            code={saving ? 'common.saving' : 'website.settings.learning.save'}
          />
        </button>
      </div>
      {error !== null && (
        <div className={shared.error} role="alert" id={LEARNING_ERROR_ID}>
          <div className={shared.errorTitle} data-testid="web-learning-error">
            <Text {...error.notice.title} />
          </div>
          <div
            className={shared.errorDetail}
            data-testid="web-learning-error-detail"
          >
            <Text {...error.notice.detail} />
          </div>
          {error.retryLanguage !== null && (
            <div className={shared.row}>
              <button
                type="button"
                data-testid="web-learning-retry"
                aria-label={t('website.settings.learning.retryName')}
                onClick={() => onSave(error.retryLanguage ?? '')}
              >
                <Text code="common.retry" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
