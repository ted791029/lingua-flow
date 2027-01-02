import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react'
import { Link, useLocation } from 'react-router'
import { PronunciationResult, Transcription, type ReviewCard } from 'core'
import { EntryExplanation } from '../components/EntryExplanation'
import { TranslationEditor } from '../components/TranslationEditor'
import { failureDetail } from '../failures'
import { Text, useInterfaceTexts, useText } from '../interfaceTexts'
import { usePronunciation } from '../pronunciation'
import { Sound } from '../components/Sound'
import { useWebsite, useWebsiteView, type Website } from '../Website'
import type { ReviewSave, ReviewView, WebsiteView } from '../Website'
import { useReview, type ReviewActions } from './useReview'
import shared from '../styles/shared.module.css'
import styles from './ReviewPage.module.css'

/** 複習頁；再點一次選單的「複習」也重新開始一次複習（20261225-153844/UI-01）。 */
export function ReviewPage() {
  const { key } = useLocation()
  return <Review key={key} />
}

function testId(name: string): string {
  return `[data-testid="web-review-${name}"]`
}

/** 翻面、換卡片與保存的結果出現時移動焦點（20261225-153844/UI-02「各狀態的按鍵與焦點」）。 */
function useReviewFocus(review: ReviewView) {
  const root = useRef<HTMLElement>(null)
  const cardShown = useRef(false)
  const key =
    review.kind === 'card'
      ? `card|${review.card.entry.id}|${review.card.answerCount}|${review.side}|${review.save.kind}`
      : review.kind === 'ask'
        ? `ask|${review.card.entry.id}`
        : review.kind

  useLayoutEffect(() => {
    const focus = (name: string) =>
      root.current?.querySelector<HTMLElement>(testId(name))?.focus()
    if (review.kind === 'card') {
      const active = document.activeElement
      if (review.save.kind === 'failed') {
        focus('save-retry')
      } else if (
        cardShown.current ||
        active === document.body ||
        active?.getAttribute('data-testid') === 'web-nav-review'
      ) {
        focus('card')
      }
      cardShown.current = true
    } else if (review.kind === 'ask' || review.kind === 'result') {
      focus(review.kind)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在狀態改變時移動焦點
  }, [key])

  return root
}

/** 輸入法不是拉丁字母時依按鍵的位置判斷。 */
function reviewKey(event: KeyboardEvent): string {
  if (event.code === 'Space') {
    return 'space'
  }
  if (/^[a-z0-9]$/i.test(event.key)) {
    return event.key.toLowerCase()
  }
  return event.code.replace(/^(Key|Digit|Numpad)/, '').toLowerCase()
}

/** 複習的按鍵：空白鍵翻面、1 忘記、2 記得、P 發音（20261225-153844/FR-012、R-07）。 */
function useReviewKeys(
  view: WebsiteView,
  actions: ReviewActions,
  translationSaving: boolean,
) {
  const latest = useRef({ view, actions, translationSaving })
  useEffect(() => {
    latest.current = { view, actions, translationSaving }
  })
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { view, actions, translationSaving } = latest.current
      const { review, explanation } = view
      const target = event.target as Element
      if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.isComposing ||
        target.matches('input, textarea, select') ||
        review.kind !== 'card'
      ) {
        return
      }
      const key = reviewKey(event)
      // 空白鍵不捲動頁面，按住不放與保存中也一樣；焦點在按鈕或連結上時保留它本身的作用
      if (key === 'space' && !target.matches('button, a')) {
        event.preventDefault()
      }
      if (
        event.repeat ||
        review.save.kind === 'saving' ||
        translationSaving ||
        explanation !== null
      ) {
        return
      }
      if (key === 'space') {
        if (review.side === 'front') {
          event.preventDefault()
          actions.flip()
        }
      } else if (key === 'p') {
        void actions.speak()
      } else if (key === '1' || key === '2') {
        actions.answer(key === '2')
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])
}

function Review() {
  const website = useWebsite()
  const view = useWebsiteView(website)
  const pronunciation = usePronunciation()
  const actions = useReview(website, pronunciation)
  const texts = useInterfaceTexts()
  const { review, reviewStatus } = view
  /** 正在儲存翻譯的那一張。 */
  const [savingEntry, setSavingEntry] = useState<number | null>(null)
  const translationSaving =
    review.kind === 'card' && savingEntry === review.card.entry.id
  const root = useReviewFocus(review)
  useReviewKeys(view, actions, translationSaving)

  const learning = reviewStatus?.language ?? null
  const inSession =
    reviewStatus !== null && (review.kind === 'card' || review.kind === 'ask')

  return (
    <main className={styles.page} data-testid="web-review-page" ref={root}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title} data-testid="web-page-title">
            <Text code="website.nav.review" />
          </h1>
          <p className={styles.subtitle} data-testid="web-page-subtitle">
            <Text code="website.review.subtitle" />
          </p>
        </div>
        {reviewStatus !== null && (
          <p
            className={`${styles.language} ${learning === null ? styles.languageNone : ''}`}
            data-testid="web-header-language"
          >
            {learning === null ? (
              <Text code="website.home.noLearningLanguage" />
            ) : (
              <Text
                code="website.learningLanguage"
                values={{
                  language: texts.languageName(
                    learning,
                    'website.learningLanguage',
                  ),
                }}
              />
            )}
          </p>
        )}
      </div>
      <div className={styles.review}>
        {inSession && (
          <div className={styles.progress} data-testid="web-review-progress">
            <p className={styles.counts}>
              <span data-testid="web-review-due">
                <Text
                  code="website.review.due"
                  values={{ count: reviewStatus.dueCount }}
                />
              </span>
              <span data-testid="web-review-new">
                <Text
                  code="website.review.new"
                  values={{ count: reviewStatus.newCount }}
                />
              </span>
            </p>
            <button
              type="button"
              data-testid="web-review-stop"
              disabled={
                (review.kind === 'card' && review.save.kind === 'saving') ||
                (review.kind === 'ask' && review.state.kind === 'busy')
              }
              onClick={() => actions.stop()}
            >
              <Text code="website.review.stop" />
            </button>
          </div>
        )}
        {review.kind === 'card' && (
          <Card
            key={`${review.card.entry.id}|${review.card.answerCount}`}
            website={website}
            view={view}
            card={review.card}
            side={review.side}
            save={review.save}
            actions={actions}
            translationSaving={translationSaving}
            onTranslationSaving={(saving) =>
              setSavingEntry(saving ? review.card.entry.id : null)
            }
          />
        )}
        {review.kind === 'ask' && <Ask website={website} review={review} />}
        {review.kind === 'result' && <Result review={review} />}
        {review.kind === 'loading' && (
          <div className={`${shared.box} ${shared.state} ${styles.stateBlock}`}>
            <p role="status" data-testid="web-review-loading">
              <Text code="common.loading" />
            </p>
          </div>
        )}
        {review.kind === 'loadFailed' && (
          <LoadFailure reason={review.reason} onRetry={actions.retryLoad} />
        )}
        {review.kind === 'noLearning' && (
          <div className={styles.center}>
            <strong data-testid="web-review-no-learning">
              <Text code="website.chooseLearning.title" />
            </strong>
            <p data-testid="web-review-no-learning-detail">
              <Text code="website.review.noLearningDetail" />
            </p>
            <Link
              className={shared.buttonLink}
              to="/settings"
              data-testid="web-review-open-settings"
            >
              <Text code="website.openSettings" />
            </Link>
          </div>
        )}
        {review.kind === 'empty' && (
          <div className={styles.center}>
            <strong data-testid="web-review-empty">
              <Text code="website.review.empty.title" />
            </strong>
            <p data-testid="web-review-empty-detail">
              <Text code="website.review.empty.detail" />
            </p>
          </div>
        )}
        {review.kind === 'nothingToday' && (
          <div className={styles.center}>
            <strong data-testid="web-review-nothing-today">
              <Text code="website.review.nothingToday" />
            </strong>
          </div>
        )}
      </div>
    </main>
  )
}

function Key({ children }: { readonly children: React.ReactNode }) {
  return (
    <kbd className={styles.key} data-testid="web-review-key" aria-hidden="true">
      {children}
    </kbd>
  )
}

/** Lucide 的 volume-2（ISC），裝飾用。 */
function VolumeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <path d="M16 9a5 5 0 0 1 0 6" />
      <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
    </svg>
  )
}

/** 發音鈕與不能發音、發音失敗的說明。 */
function Speak({
  language,
  error,
  onSpeak,
}: {
  readonly language: string
  readonly error: WebsiteView['speechError']
  readonly onSpeak: () => void
}) {
  const pronunciation = usePronunciation()
  const texts = useInterfaceTexts()
  const available = useSyncExternalStore(pronunciation.subscribe, () =>
    pronunciation.isAvailable(language),
  )
  const errorCode =
    error === PronunciationResult.OFFLINE
      ? 'common.speech.offline'
      : 'common.speech.failed'
  return (
    <>
      <button
        type="button"
        className={styles.speak}
        data-testid="web-review-speak"
        aria-keyshortcuts="P"
        aria-disabled={available ? undefined : true}
        aria-describedby={available ? undefined : 'web-review-speak-why'}
        onClick={onSpeak}
      >
        <VolumeIcon />
        <span>
          <Text code="common.speech.speak" />
        </span>
        <Key>P</Key>
      </button>
      {!available && (
        <p
          className={styles.speakNote}
          id="web-review-speak-why"
          data-testid="web-review-speak-unavailable"
        >
          <Text
            code="common.speech.unavailable"
            values={{
              language: texts.languageName(
                language,
                'common.speech.unavailable',
              ),
            }}
          />
        </p>
      )}
      {available && error !== null && (
        <p
          className={`${styles.speakNote} ${styles.speakFailed}`}
          role="alert"
          data-testid="web-review-speak-error"
        >
          <Text
            code={errorCode}
            values={{ language: texts.languageName(language, errorCode) }}
          />
        </p>
      )}
    </>
  )
}

/** 卡片與下方的操作列。 */
function Card({
  website,
  view,
  card,
  side,
  save,
  actions,
  translationSaving,
  onTranslationSaving,
}: {
  readonly website: Website
  readonly view: WebsiteView
  readonly card: ReviewCard
  readonly side: 'front' | 'back'
  readonly save: ReviewSave
  readonly actions: ReviewActions
  readonly translationSaving: boolean
  readonly onTranslationSaving: (saving: boolean) => void
}) {
  const t = useText()
  const { entry } = card
  const back = side === 'back'
  const disabled = save.kind !== 'idle' || translationSaving

  // 按卡片上「發音」以外的任何位置翻面
  const flipByClick = (event: MouseEvent) => {
    if (!back && !(event.target as Element).closest('button, a, input')) {
      actions.flip()
    }
  }

  const choice = (remembered: boolean) => {
    const saving = save.kind === 'saving' && save.remembered === remembered
    return (
      <button
        type="button"
        data-testid={`web-review-${remembered ? 'remembered' : 'forgot'}`}
        aria-keyshortcuts={remembered ? '2' : '1'}
        disabled={disabled}
        onClick={() => actions.answer(remembered)}
      >
        {saving ? (
          <Text code="website.review.saving" />
        ) : (
          <>
            <Text
              code={
                remembered
                  ? 'website.review.remembered'
                  : 'website.review.forgot'
              }
            />
            <Key>{remembered ? '2' : '1'}</Key>
          </>
        )}
      </button>
    )
  }

  return (
    <>
      <div
        className={`${styles.card} ${back ? styles.back : styles.front}`}
        data-testid="web-review-card"
        data-side={side}
        role="group"
        aria-label={t(
          back ? 'website.review.backName' : 'website.review.frontName',
        )}
        tabIndex={-1}
        onClick={flipByClick}
      >
        <div className={styles.face}>
          <div className={styles.word}>
            <h2 data-testid="web-review-text" lang={entry.language}>
              {entry.text}
            </h2>
            {card.transcription !== null && (
              <Sound
                transcription={Transcription.from(card.transcription)}
                testIdPrefix="web-review"
                className={styles.sound}
              />
            )}
          </div>
          <Speak
            language={entry.language}
            error={view.speechError}
            onSpeak={() => void actions.speak()}
          />
        </div>
        {back && (
          <Backside
            website={website}
            view={view}
            card={card}
            actions={actions}
            onTranslationSaving={onTranslationSaving}
          />
        )}
      </div>
      {save.kind === 'failed' && (
        <div className={styles.saveError}>
          <div role="alert">
            <strong data-testid="web-review-save-error">
              <Text code="website.review.saveFailed" />
            </strong>
            <span data-testid="web-review-save-error-detail">
              <Text code={failureDetail(save.reason)} />
            </span>
          </div>
          <button
            type="button"
            data-testid="web-review-save-retry"
            aria-label={t(
              save.remembered
                ? 'website.review.retryRememberedName'
                : 'website.review.retryForgotName',
            )}
            onClick={() => actions.retrySave()}
          >
            <Text code="common.retry" />
          </button>
        </div>
      )}
      <div
        className={styles.actions}
        data-testid="web-review-actions"
        role="group"
        aria-label={t('website.review.actionsName')}
      >
        {back ? (
          <>
            {choice(false)}
            {choice(true)}
          </>
        ) : (
          <button
            type="button"
            className={shared.primary}
            data-testid="web-review-flip"
            aria-keyshortcuts="Space"
            onClick={() => actions.flip()}
          >
            <Text code="website.review.flip" />
            <Key>
              <Text code="website.review.key.space" />
            </Key>
          </button>
        )}
      </div>
    </>
  )
}

/** 背面：翻譯（沒有時可以填寫）、全部例句與查看解釋。 */
function Backside({
  website,
  view,
  card,
  actions,
  onTranslationSaving,
}: {
  readonly website: Website
  readonly view: WebsiteView
  readonly card: ReviewCard
  readonly actions: ReviewActions
  readonly onTranslationSaving: (saving: boolean) => void
}) {
  const t = useText()
  const { entry } = card
  const { explanation } = view
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  const cancelled = useRef(false)
  const area = useRef<HTMLDivElement>(null)

  // 取消後焦點回到「填寫翻譯」，儲存後移到卡片
  useEffect(() => {
    if (!editing && cancelled.current) {
      cancelled.current = false
      editButton.current?.focus()
    }
  }, [editing])

  return (
    <div className={styles.backside} ref={area}>
      {entry.translation !== null ? (
        <p>
          <span
            data-testid="web-review-translation"
            lang={entry.translationLanguage ?? ''}
          >
            {entry.translation}
          </span>
        </p>
      ) : (
        <div className={styles.translationArea}>
          <p
            className={styles.noTranslation}
            data-testid="web-review-no-translation"
          >
            <Text code="website.review.noTranslation" />
          </p>
          {editing ? (
            <TranslationEditor
              website={website}
              entryText={entry.text}
              initial=""
              onSave={(translation) =>
                actions.saveTranslation(entry.id, translation)
              }
              onSavingChange={onTranslationSaving}
              onClose={(saved) => {
                if (saved) {
                  area.current?.closest<HTMLElement>(testId('card'))?.focus()
                } else {
                  cancelled.current = true
                }
                setEditing(false)
              }}
            />
          ) : (
            <div>
              <button
                ref={editButton}
                type="button"
                data-testid="web-vocab-translation-edit"
                aria-label={t('website.vocabulary.translation.fillName', {
                  text: entry.text,
                })}
                onClick={() => setEditing(true)}
              >
                <Text code="website.vocabulary.translation.fill" />
              </button>
            </div>
          )}
        </div>
      )}
      <ul
        className={styles.examples}
        data-testid="web-review-examples"
        aria-label={t('website.review.examplesName')}
      >
        {entry.examples.map((example) => {
          const original = website.showExample(example.original)
          return (
            <li key={example.id} data-testid="web-example-item">
              <span data-testid="web-example-original" lang={entry.language}>
                {original}
              </span>
              {explanation?.canAskAi === true && (
                <div>
                  <button
                    type="button"
                    data-testid="web-explain-ai-request"
                    aria-label={t('website.vocabulary.explain.askAiName', {
                      sentence: original,
                    })}
                    disabled={explanation.ai.kind === 'loading'}
                    onClick={() => website.askAi(original)}
                  >
                    <Text code="website.vocabulary.explain.askAi" />
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div>
        <button
          type="button"
          data-testid="web-review-explain"
          aria-expanded={explanation !== null}
          onClick={() => void actions.toggleExplanation()}
        >
          <Text
            code={
              explanation !== null
                ? 'website.vocabulary.explain.close'
                : 'website.vocabulary.explain.open'
            }
          />
        </button>
      </div>
      {explanation !== null && (
        <EntryExplanation
          entry={entry}
          explanation={explanation}
          onRetryLookUp={() => website.retryLookUp()}
          onRetryAi={(sentence) => website.askAi(sentence)}
          withoutSound
        />
      )}
    </div>
  )
}

/** 詢問要不要改成已熟練。 */
function Ask({
  website,
  review,
}: {
  readonly website: Website
  readonly review: Extract<ReviewView, { kind: 'ask' }>
}) {
  const t = useText()
  const { card, streak, state } = review
  const busy = state.kind === 'busy'
  return (
    <section
      className={styles.panel}
      data-testid="web-review-ask"
      aria-labelledby="web-review-ask-title"
      tabIndex={-1}
    >
      <h2 id="web-review-ask-title" data-testid="web-review-ask-title">
        <Text code="website.review.ask.title" />
      </h2>
      <p data-testid="web-review-ask-detail">
        <Text
          code="website.review.ask.detail"
          values={{
            text: <span lang={card.entry.language}>{card.entry.text}</span>,
            count: streak,
          }}
        />
      </p>
      {state.kind === 'failed' && (
        <div className={styles.askError} role="alert">
          <strong data-testid="web-review-ask-error">
            <Text code="common.updateFailed" />
          </strong>
          <span data-testid="web-review-ask-error-detail">
            <Text code={failureDetail(state.reason)} />
          </span>
        </div>
      )}
      <div className={styles.panelActions}>
        {state.kind === 'failed' ? (
          <button
            type="button"
            className={shared.primary}
            data-testid="web-review-ask-retry"
            aria-label={t('website.review.ask.retryName')}
            onClick={() => website.chooseMaster('master')}
          >
            <Text code="common.retry" />
          </button>
        ) : (
          <button
            type="button"
            className={shared.primary}
            data-testid="web-review-ask-master"
            disabled={busy}
            onClick={() => website.chooseMaster('master')}
          >
            <Text code={busy ? 'common.saving' : 'website.review.ask.master'} />
          </button>
        )}
        <button
          type="button"
          data-testid="web-review-ask-keep"
          disabled={busy}
          onClick={() => website.chooseMaster('keep')}
        >
          <Text code="website.review.ask.keep" />
        </button>
      </div>
    </section>
  )
}

/** 這次複習的結果。 */
function Result({
  review,
}: {
  readonly review: Extract<ReviewView, { kind: 'result' }>
}) {
  return (
    <section
      className={styles.panel}
      data-testid="web-review-result"
      aria-labelledby="web-review-result-title"
      tabIndex={-1}
    >
      <h2 id="web-review-result-title" data-testid="web-review-result-title">
        <Text code="website.review.result.title" />
      </h2>
      <div className={styles.tally}>
        <p data-testid="web-review-result-reviewed">
          <Text
            code="website.review.result.reviewed"
            values={{ count: review.reviewed }}
          />
        </p>
        <p data-testid="web-review-result-forgotten">
          <Text
            code="website.review.result.forgotten"
            values={{ count: review.forgotten }}
          />
        </p>
      </div>
      {review.remaining > 0 && (
        <p className={styles.muted} data-testid="web-review-result-remaining">
          <Text
            code="website.review.result.remaining"
            values={{ count: review.remaining }}
          />
        </p>
      )}
    </section>
  )
}

function LoadFailure({
  reason,
  onRetry,
}: {
  readonly reason: string
  readonly onRetry: () => void
}) {
  const t = useText()
  return (
    <div className={`${shared.box} ${shared.state} ${styles.stateBlock}`}>
      <div role="alert">
        <div className={shared.stateTitle} data-testid="web-review-load-error">
          <Text code="website.review.load.failed" />
        </div>
        <div
          className={shared.stateDetail}
          data-testid="web-review-load-error-detail"
        >
          <Text code={failureDetail(reason)} />
        </div>
      </div>
      <button
        type="button"
        data-testid="web-review-load-retry"
        aria-label={t('website.review.load.retryName')}
        onClick={onRetry}
      >
        <Text code="common.retry" />
      </button>
    </div>
  )
}
