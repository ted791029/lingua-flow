import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  Language,
  PronunciationResult,
  Voice,
  voiceDisplayName,
  type InterfaceTextCode,
  type Phrase,
} from 'core'
import type { Settings } from '../../adapter/api/settingsApi'
import { SAMPLES } from '../../voiceSamples'
import { failureDetail } from '../failures'
import { Text, useInterfaceTexts, useText } from '../interfaceTexts'
import { usePronunciation } from '../pronunciation'
import shared from '../styles/shared.module.css'
import type { Website } from '../Website'
import page from '../pages/SettingsPage.module.css'
import styles from './VoiceSettings.module.css'

/** Windows「新增語音」清單上的地區、裝好後的語音例子與它的地區；沒有列出的語言只寫語言名稱。 */
const WINDOWS_VOICES: Readonly<
  Record<
    string,
    {
      readonly region?: string
      readonly voice: string
      readonly voiceRegion: string
    }
  >
> = {
  en: { region: 'GB', voice: 'Microsoft Hazel', voiceRegion: 'GB' },
  fr: { region: 'FR', voice: 'Microsoft Hortense', voiceRegion: 'FR' },
  ja: { voice: 'Microsoft Haruka', voiceRegion: 'JP' },
}

const regionName = (display: string, region: string) =>
  new Intl.DisplayNames([display], { type: 'region' }).of(region) ?? region

function Icon({
  children,
  className,
}: {
  readonly children: ReactNode
  readonly className?: string | undefined
}) {
  return (
    <svg
      className={`${styles.icon} ${className ?? ''}`}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const CHEVRON = <path d="m6 9 6 6 6-6" />

interface Props {
  readonly website: Website
  readonly settings: Settings
  /** 儲存語音之前：移除先前的完成訊息。 */
  readonly onSaving: () => void
  readonly onSaved: (settings: Settings, message: Phrase) => void
}

/** 學習語言的發音（20261230-233556/UI-03 設定頁）：目前的語音、選擇、試聽、儲存與新增語音的步驟。 */
export function VoiceSettings(props: Props) {
  const language = props.settings.learningLanguage
  if (language === null) {
    return (
      <Card title="website.settings.voice.titleNoLearning">
        <p data-testid="web-voice-no-learning">
          <Text code="website.settings.voice.noLearning" />
        </p>
      </Card>
    )
  }
  // 換學習語言時重新開始：沒儲存的選擇、試聽與提問的開合都不保留
  return <LanguageVoice key={language} language={language} {...props} />
}

function Card({
  title,
  language,
  children,
}: {
  readonly title: InterfaceTextCode
  readonly language?: string
  readonly children: ReactNode
}) {
  const texts = useInterfaceTexts()
  return (
    <section
      className={`${shared.box} ${shared.striped} ${page.section}`}
      data-testid="web-voice-card"
    >
      <h2 data-testid="web-voice-title">
        <Text
          code={title}
          values={
            language === undefined
              ? {}
              : { language: texts.languageName(language, title) }
          }
        />
      </h2>
      {children}
    </section>
  )
}

function LanguageVoice({
  website,
  settings,
  language,
  onSaving,
  onSaved,
}: Props & { readonly language: string }) {
  const t = useText()
  const texts = useInterfaceTexts()
  const pronunciation = usePronunciation()
  /** 語音清單改變時重新渲染。 */
  const [, setVoicesVersion] = useState(0)
  /** 選單上還沒儲存的選擇；null 表示沒有動過。 */
  const [pick, setPick] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [tryError, setTryError] = useState<InterfaceTextCode | null>(null)
  const tryTurn = useRef(0)

  useEffect(() => {
    const changed = () => setVoicesVersion((version) => version + 1)
    const cancel = pronunciation.subscribe(changed)
    changed()
    return () => {
      cancel()
      pronunciation.stop()
    }
  }, [pronunciation])

  const hush = () => {
    tryTurn.current += 1
    pronunciation.stop()
    setTryError(null)
  }

  const voices = website.voicesFor(pronunciation, language)
  const loading = voices.length === 0 && pronunciation.isAvailable(language)
  const saved = settings.voiceChoices?.find((choice) =>
    new Language(choice.language).isSameAs(new Language(language)),
  )?.voice
  const chosen = voices.find((voice) => voice.getId() === saved?.id)
  const savedValue = chosen?.getId() ?? ''
  const value =
    pick !== null && voices.some((voice) => voice.getId() === pick)
      ? pick
      : pick === ''
        ? ''
        : savedValue
  const picked = voices.find((voice) => voice.getId() === value)
  const automatic = pronunciation.automaticVoice(language)
  const effective = picked ?? automatic

  const label = (voice: Voice) => {
    const name = voiceDisplayName(voice, voices)
    const online = !voice.isLocal()
    const code = online
      ? 'website.settings.voice.optionRegionOnline'
      : 'website.settings.voice.optionRegion'
    const region = voice.regionIn(texts.textOf(code).getLanguage())
    if (region !== '') {
      return t(code, { voice: name, region })
    }
    return online
      ? t('website.settings.voice.optionOnline', { voice: name })
      : name
  }

  const tryOut = async () => {
    hush()
    const turn = tryTurn.current
    const result = await website.tryVoice(
      pronunciation,
      SAMPLES[new Language(language).getCode()] ?? SAMPLES.en ?? '',
      language,
      picked ?? null,
    )
    if (turn !== tryTurn.current) {
      return
    }
    if (result === PronunciationResult.OFFLINE) {
      setTryError('common.speech.offline')
    } else if (result === PronunciationResult.FAILED) {
      setTryError('common.speech.failed')
    }
  }

  const save = async () => {
    hush()
    onSaving()
    setSaving(true)
    setSaveError(null)
    const reply = await website.saveVoice(language, picked ?? null)
    setSaving(false)
    if (reply.status !== 'ok') {
      setSaveError(reply.status === 'failed' ? reply.reason : '')
      return
    }
    setPick(null)
    onSaved(reply.settings, {
      code: 'website.settings.voice.saved',
      values: {
        language: texts.languageName(language, 'website.settings.voice.saved'),
      },
    })
  }

  const description = (
    <p className={page.muted} data-testid="web-voice-description">
      <Text code="website.settings.voice.description" />
    </p>
  )

  if (loading) {
    return (
      <Card title="website.settings.voice.title" language={language}>
        {description}
        <p className={page.muted} role="status" data-testid="web-voice-loading">
          <Text code="common.loading" />
        </p>
      </Card>
    )
  }

  return (
    <Card title="website.settings.voice.title" language={language}>
      {description}
      {voices.length > 0 && (
        <>
          <p>
            <Text
              code="website.settings.voice.current"
              values={{
                voice: (
                  <b data-testid="web-voice-current">
                    {chosen !== undefined
                      ? label(chosen)
                      : automatic !== null &&
                        t('website.settings.voice.automaticNow', {
                          voice: label(automatic),
                        })}
                  </b>
                ),
              }}
            />
          </p>
          {saved !== undefined && chosen === undefined && (
            <p
              className={`${styles.warn} ${styles.bad}`}
              data-testid="web-voice-lost"
            >
              <Text
                code="website.settings.voice.lost"
                values={{
                  voice: voiceDisplayName(
                    new Voice('', saved.id, saved.name, true, false),
                    voices,
                  ),
                }}
              />
            </p>
          )}
          <div className={shared.row}>
            <select
              data-testid="web-voice-select"
              aria-label={t('website.settings.voice.selectName')}
              value={value}
              onChange={(event) => {
                hush()
                setPick(event.target.value)
              }}
            >
              <option value="">{t('website.settings.voice.automatic')}</option>
              {voices.map((voice) => (
                <option key={voice.getId()} value={voice.getId()}>
                  {label(voice)}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={styles.try}
              data-testid="web-voice-try"
              onClick={() => void tryOut()}
            >
              <Icon>
                <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
                <path d="M16 9a5 5 0 0 1 0 6" />
                <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
              </Icon>
              <span>
                <Text code="website.settings.voice.try" />
              </span>
            </button>
            <button
              type="button"
              className={shared.primary}
              data-testid="web-voice-save"
              disabled={saving || value === savedValue}
              onClick={() => void save()}
            >
              <Text
                code={saving ? 'common.saving' : 'website.settings.voice.save'}
              />
            </button>
          </div>
          {effective !== null && !effective.isLocal() && (
            <p className={`${styles.warn} ${page.muted}`}>
              <Icon>
                <path d="M12 20h.01" />
                <path d="M2 8.82a15 15 0 0 1 20 0" />
                <path d="M5 12.859a10 10 0 0 1 14 0" />
                <path d="M8.5 16.429a5 5 0 0 1 7 0" />
              </Icon>
              <span data-testid="web-voice-online">
                <Text code="website.settings.voice.online" />
              </span>
            </p>
          )}
          {tryError !== null && (
            <p
              className={`${styles.note} ${styles.bad}`}
              role="alert"
              data-testid="web-voice-try-error"
            >
              <Text
                code={tryError}
                values={{ language: texts.languageName(language, tryError) }}
              />
            </p>
          )}
          {saveError !== null && (
            <div className={shared.error} role="alert">
              <div className={shared.errorTitle} data-testid="web-voice-error">
                <Text code="website.settings.saveFailed" />
              </div>
              <div
                className={shared.errorDetail}
                data-testid="web-voice-error-detail"
              >
                <Text code={failureDetail(saveError)} />
              </div>
              <div className={shared.row}>
                <button
                  type="button"
                  data-testid="web-voice-retry"
                  aria-label={t('website.settings.voice.retryName')}
                  onClick={() => void save()}
                >
                  <Text code="common.retry" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <AddVoice language={language} none={voices.length === 0} />
    </Card>
  )
}

/** 找不到想要的語音時：新增語音的步驟（Windows）與裝好後選單裡沒有的問答。 */
function AddVoice({
  language,
  none,
}: {
  readonly language: string
  readonly none: boolean
}) {
  const texts = useInterfaceTexts()
  const t = useText()
  /** 使用者沒有按過時，沒有語音就自動展開。 */
  const [askOpen, setAskOpen] = useState<boolean | null>(null)
  const [missingOpen, setMissingOpen] = useState(false)
  const windows = navigator.userAgent.includes('Windows')
  const code = new Language(language).getCode()
  const example = WINDOWS_VOICES[code]
  const languageName = (textCode: InterfaceTextCode) =>
    texts.languageName(language, textCode)
  const displayOf = (textCode: InterfaceTextCode) =>
    texts.textOf(textCode).getLanguage().getTag()

  const listName = (() => {
    const textCode = 'website.settings.voice.guide.languageRegion'
    return example?.region === undefined
      ? languageName(textCode)
      : t(textCode, {
          language: languageName(textCode),
          region: regionName(displayOf(textCode), example.region),
        })
  })()
  const ownName =
    new Language(language).ownName() +
    (example?.region === undefined
      ? ''
      : ` (${regionName(code, example.region)})`)
  const installedVoice =
    example === undefined
      ? t('website.settings.voice.guide.exampleVoice', {
          language: languageName('website.settings.voice.guide.exampleVoice'),
        })
      : t('website.settings.voice.optionRegion', {
          voice: example.voice,
          region: regionName(
            displayOf('website.settings.voice.optionRegion'),
            example.voiceRegion,
          ),
        })
  const toggle = (event: MouseEvent, change: () => void) => {
    event.preventDefault()
    change()
  }
  const open = askOpen ?? none
  const question = none
    ? 'website.settings.voice.ask.questionNone'
    : 'website.settings.voice.ask.question'

  return (
    <>
      <details className={styles.ask} data-testid="web-voice-ask" open={open}>
        <summary
          data-testid="web-voice-ask-toggle"
          onClick={(event) => toggle(event, () => setAskOpen(!open))}
        >
          <Icon>
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </Icon>
          <div>
            <b data-testid="web-voice-ask-question">
              <Text
                code={question}
                values={{ language: languageName(question) }}
              />
            </b>
            {none && (
              <p className={page.muted} data-testid="web-voice-none">
                <Text
                  code="website.settings.voice.ask.none"
                  values={{
                    language: languageName('website.settings.voice.ask.none'),
                  }}
                />
              </p>
            )}
          </div>
          <Icon className={styles.chevron}>{CHEVRON}</Icon>
        </summary>
        <div className={styles.body}>
          {windows ? (
            <>
              <div className={styles.go}>
                <a
                  className={`${styles.add} ${none ? styles.addMain : ''}`}
                  data-testid="web-voice-add"
                  href="ms-settings:speech"
                >
                  <Text code="website.settings.voice.ask.add" />
                  <Icon>
                    <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
                    <path d="m21 3-9 9" />
                    <path d="M15 3h6v6" />
                  </Icon>
                </a>
                <p className={page.muted} data-testid="web-voice-add-detail">
                  <Text code="website.settings.voice.ask.addDetail" />
                </p>
              </div>
              <div className={styles.guide} data-testid="web-voice-guide">
                <h3 data-testid="web-voice-guide-title">
                  <Text
                    code="website.settings.voice.guide.title"
                    values={{
                      language: languageName(
                        'website.settings.voice.guide.title',
                      ),
                    }}
                  />
                </h3>
                <ol className={styles.steps}>
                  <Step
                    id="open"
                    title={
                      <Text code="website.settings.voice.guide.openTitle" />
                    }
                    detail={
                      <Text code="website.settings.voice.guide.openDetail" />
                    }
                  >
                    <span className={styles.heading}>
                      <Text code="website.settings.voice.guide.windowsManage" />
                    </span>
                    <span className={`${styles.line} ${styles.hit}`}>
                      <span className={styles.plus}>+</span>
                      <span>
                        <Text code="website.settings.voice.guide.windowsAdd" />
                      </span>
                    </span>
                  </Step>
                  <Step
                    id="install"
                    title={
                      <Text
                        code="website.settings.voice.guide.installTitle"
                        values={{ name: listName }}
                      />
                    }
                    detail={
                      <Text code="website.settings.voice.guide.installDetail" />
                    }
                  >
                    <span className={`${styles.line} ${styles.hit}`}>
                      <span className={styles.check}>
                        <Icon>
                          <path d="M20 6 9 17l-5-5" />
                        </Icon>
                      </span>
                      <span>
                        {listName}
                        <br />
                        {ownName}
                      </span>
                    </span>
                    <span className={`${styles.confirm} ${styles.hit}`}>
                      <Text code="website.settings.voice.guide.windowsConfirm" />
                    </span>
                  </Step>
                  <Step
                    id="return"
                    title={
                      <Text code="website.settings.voice.guide.returnTitle" />
                    }
                    detail={
                      <Text code="website.settings.voice.guide.returnDetail" />
                    }
                  >
                    <span className={styles.list}>
                      <span>
                        <Text code="website.settings.voice.automatic" />
                      </span>
                      <span className={styles.now}>{installedVoice}</span>
                    </span>
                  </Step>
                </ol>
              </div>
            </>
          ) : (
            <p data-testid="web-voice-other-system">
              <Text
                code="website.settings.voice.ask.otherSystem"
                values={{
                  language: languageName(
                    'website.settings.voice.ask.otherSystem',
                  ),
                }}
              />
            </p>
          )}
        </div>
      </details>
      <div className={styles.faq}>
        <details data-testid="web-voice-missing" open={missingOpen}>
          <summary
            data-testid="web-voice-missing-toggle"
            onClick={(event) =>
              toggle(event, () => setMissingOpen(!missingOpen))
            }
          >
            <span className={styles.mark} aria-hidden="true">
              Q
            </span>
            <span data-testid="web-voice-missing-question">
              <Text code="website.settings.voice.missing.question" />
            </span>
            <Icon className={styles.chevron}>{CHEVRON}</Icon>
          </summary>
          <div className={styles.answer}>
            <span className={styles.mark} aria-hidden="true">
              A
            </span>
            <div data-testid="web-voice-missing-answer">
              <p>
                <Text code="website.settings.voice.missing.restart" />
              </p>
              {windows && (
                <p>
                  <Text
                    code="website.settings.voice.missing.check"
                    values={{ name: listName }}
                  />
                </p>
              )}
            </div>
          </div>
        </details>
      </div>
    </>
  )
}

/** 一個步驟：上方是照 Windows 畫面重畫的局部，下方是動作與做法。 */
function Step({
  id,
  title,
  detail,
  children,
}: {
  readonly id: 'open' | 'install' | 'return'
  readonly title: ReactNode
  readonly detail: ReactNode
  readonly children: ReactNode
}) {
  return (
    <li data-testid="web-voice-step" data-step={id}>
      <div
        className={styles.shot}
        data-testid="web-voice-step-picture"
        aria-hidden="true"
      >
        {children}
      </div>
      <p>
        <b data-testid="web-voice-step-title">{title}</b>
        <span data-testid="web-voice-step-detail">{detail}</span>
      </p>
    </li>
  )
}
