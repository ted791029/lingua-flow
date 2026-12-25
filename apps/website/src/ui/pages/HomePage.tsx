import { Fragment, useState } from 'react'
import { settingsApi } from '../../adapter/api/settingsApi'
import { shadowingApi } from '../../adapter/api/shadowingApi'
import { studyTimeApi } from '../../adapter/api/studyTimeApi'
import { LanguagePrompt } from '../components/LanguagePrompt'
import { ResourceState } from '../components/ResourceState'
import { useApiResource } from '../hooks/useApiResource'
import { VocabularyCounts } from '../components/VocabularyCounts'
import {
  dateText,
  type InterfaceTextCode,
  type PeriodUnit,
  type StatisticsPeriod,
} from 'core'
import {
  currentPeriod,
  periodShadowing,
  periodStudyTime,
  totalShadowing,
  totalStudyTime,
  labelCodeOf,
} from '../period'
import {
  Text,
  useFilledAttributes,
  useInterfaceTexts,
  useText,
} from '../interfaceTexts'
import { useWebsite, type Website } from '../Website'
import styles from './HomePage.module.css'

const KINDS: readonly PeriodUnit[] = ['day', 'week', 'month']
const PREVIOUS = {
  day: 'website.home.period.previousDay',
  week: 'website.home.period.previousWeek',
  month: 'website.home.period.previousMonth',
} as const
const NEXT = {
  day: 'website.home.period.nextDay',
  week: 'website.home.period.nextWeek',
  month: 'website.home.period.nextMonth',
} as const

export function HomePage() {
  const website = useWebsite()
  const texts = useInterfaceTexts()
  const { state: settings, retry: retrySettings } = useApiResource(async () => {
    const reply = await settingsApi.get()
    return reply.status === 'ok'
      ? { ok: true as const, value: reply.settings }
      : {
          ok: false as const,
          reason: reply.status === 'failed' ? reply.reason : '',
        }
  }, [])

  const learning =
    settings.kind === 'ready' ? settings.value.learningLanguage : null

  return (
    <main className={styles.page} data-testid="web-stats-page">
      <div className={styles.head}>
        <div>
          <h1 className={styles.title} data-testid="web-page-title">
            <Text code="website.nav.home" />
          </h1>
          <p className={styles.subtitle} data-testid="web-page-subtitle">
            <Text code="website.home.subtitle" />
          </p>
        </div>
        {settings.kind === 'ready' && (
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
      <div className={styles.cards}>
        {settings.kind !== 'ready' &&
          (['time', 'count'] as const).map((area) => (
            <SectionFrame
              key={area}
              kind={area}
              title={
                area === 'time'
                  ? 'website.home.time.title'
                  : 'website.home.count.title'
              }
            >
              <ResourceState
                state={settings}
                errorTitle={
                  area === 'time'
                    ? 'website.home.time.failed'
                    : 'website.home.count.failed'
                }
                retryName={
                  area === 'time'
                    ? 'website.home.time.retryName'
                    : 'website.home.count.retryName'
                }
                onRetry={retrySettings}
                testIds={{
                  loading: `web-${area}-loading`,
                  error: `web-${area}-error`,
                  detail: `web-${area}-error-detail`,
                  retry: `web-${area}-retry`,
                }}
              >
                {() => null}
              </ResourceState>
            </SectionFrame>
          ))}
        {settings.kind === 'ready' && learning === null && (
          <>
            <SectionFrame kind="time" title={'website.home.time.title'}>
              <LanguagePrompt
                prompt={website.showChooseLanguagePrompt('time')}
                testIds={{
                  title: 'web-time-no-learning',
                  detail: 'web-time-no-learning-detail',
                  link: 'web-time-open-settings',
                }}
                layout="card"
              />
            </SectionFrame>
            <SectionFrame kind="count" title={'website.home.count.title'}>
              <LanguagePrompt
                prompt={website.showChooseLanguagePrompt('count')}
                testIds={{
                  title: 'web-count-empty',
                  detail: 'web-count-no-learning-detail',
                  link: 'web-count-open-settings',
                }}
                layout="card"
              />
            </SectionFrame>
          </>
        )}
        {settings.kind === 'ready' && learning !== null && (
          <>
            <StudyTimeSection website={website} language={learning} />
            <SectionFrame kind="count" title={'website.home.count.title'}>
              <VocabularyCounts website={website} />
            </SectionFrame>
          </>
        )}
      </div>
    </main>
  )
}

function SectionFrame({
  kind,
  title,
  children,
}: {
  readonly kind: 'time' | 'count'
  readonly title: InterfaceTextCode
  readonly children: React.ReactNode
}) {
  return (
    <section className={styles.section} data-testid={`web-${kind}-card`}>
      <h2 className={styles.sectionTitle} data-testid={`web-${kind}-title`}>
        <Text code={title} />
      </h2>
      {children}
    </section>
  )
}

/** Lucide 的 chevron-left、chevron-right（ISC），大小由 base.css 的 `button svg` 決定。 */
function Chevron({ path }: { readonly path: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}

function StudyTimeSection({
  website,
  language,
}: {
  readonly website: Website
  readonly language: string
}) {
  const [period, setPeriod] = useState<StatisticsPeriod>(() =>
    currentPeriod('day'),
  )
  // 兩個總數只在進入頁面、重新整理或重試時取得，切換期間時不變
  const [totals, setTotals] = useState<{
    readonly durationMs: number
    readonly sentences: number
  } | null>(null)
  // 學習時間與跟讀句數同屬一次載入，一起顯示、一起失敗與重試
  const { state: section, retry: retryLoad } = useApiResource(async () => {
    const from = dateText(period.getStartDate())
    const to = dateText(period.getEndDate())
    const [time, shadowing] = await Promise.all([
      studyTimeApi.summary(from, to),
      shadowingApi.summary(from, to),
    ])
    if (time.status !== 'ok') {
      return { ok: false as const, reason: time.reason }
    }
    if (shadowing.status !== 'ok') {
      return { ok: false as const, reason: shadowing.reason }
    }
    setTotals(
      (current) =>
        current ?? {
          durationMs: time.value.totalDurationMs,
          sentences: shadowing.value.totalCount,
        },
    )
    return {
      ok: true as const,
      value: { time: time.value, shadowing: shadowing.value },
    }
  }, [period.getUnit(), period.getStartDate().getTime()])

  // 重試時兩個總數也重新取得；切換期間不重取
  const retry = () => {
    setTotals(null)
    retryLoad()
  }
  const t = useText()
  const filled = useFilledAttributes()
  const change = (next: StatisticsPeriod) => setPeriod(next)
  const ready = section.kind === 'ready' ? section.value : null
  const statistics = website.showStatistics(
    period,
    periodStudyTime(period, ready?.time ?? null, language),
    language,
    ready?.time.hasRecords ?? false,
  )
  const shadowingCount = website.showShadowingCount(
    period,
    periodShadowing(period, ready?.shadowing ?? null, language),
    language,
  )

  return (
    <SectionFrame kind="time" title={'website.home.time.title'}>
      {totals !== null && (
        <Totals website={website} language={language} totals={totals} />
      )}
      <div
        className={`${styles.periodSection} ${totals === null ? styles.first : ''}`}
        data-testid="web-period-section"
      >
        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt data-testid="web-period-field-kind">
              <Text code="website.home.period.kind" />
            </dt>
            <dd>
              <div
                role="group"
                aria-label={t('website.home.period.group')}
                className={styles.kinds}
              >
                {KINDS.map((kind, index) => (
                  <Fragment key={kind}>
                    {index > 0 && (
                      <span
                        className={styles.separator}
                        data-testid="web-period-separator"
                        aria-hidden="true"
                      >
                        {'／'}
                      </span>
                    )}
                    <button
                      type="button"
                      className={styles.kind}
                      data-testid={`web-period-${kind}`}
                      aria-pressed={period.getUnit() === kind}
                      onClick={() => change(currentPeriod(kind))}
                    >
                      <Text code={`website.home.period.${kind}`} />
                    </button>
                  </Fragment>
                ))}
              </div>
            </dd>
          </div>
          <div className={styles.field}>
            <dt data-testid="web-period-field-date">
              <Text code="website.home.period.date" />
            </dt>
            <dd className={styles.date}>
              <span
                className={styles.periodLabel}
                data-testid="web-period-label"
                role="status"
                {...filled(labelCodeOf(period))}
              >
                <PeriodTitle pieces={statistics.label} />
              </span>
              <span className={styles.arrows}>
                <button
                  type="button"
                  className={styles.step}
                  data-testid="web-period-prev"
                  aria-label={t(PREVIOUS[period.getUnit()])}
                  onClick={() => change(period.previous())}
                >
                  <Chevron path="m15 18-6-6 6-6" />
                </button>
                <button
                  type="button"
                  className={styles.step}
                  data-testid="web-period-next"
                  aria-label={t(NEXT[period.getUnit()])}
                  disabled={period.contains(new Date())}
                  onClick={() => change(period.next())}
                >
                  <Chevron path="m9 18 6-6-6-6" />
                </button>
              </span>
            </dd>
          </div>
          <div className={styles.field}>
            <dt data-testid="web-period-field-summary">
              <Text code="website.home.period.summary" />
            </dt>
            <dd>
              <ResourceState
                state={section}
                className={styles.periodState}
                errorTitle={'website.home.time.failed'}
                retryName={'website.home.time.retryName'}
                onRetry={retry}
                testIds={{
                  loading: 'web-time-loading',
                  error: 'web-time-error',
                  detail: 'web-time-error-detail',
                  retry: 'web-time-retry',
                }}
              >
                {() => (
                  <div className={styles.items}>
                    <span data-testid="web-time-item">
                      <span
                        className={styles.itemLabel}
                        data-testid="web-time-item-label"
                      >
                        <Text {...statistics.time.label} />
                      </span>{' '}
                      <b
                        className={styles.itemValue}
                        data-testid="web-time-value"
                      >
                        <Text {...statistics.time.value} />
                      </b>
                    </span>
                    <span data-testid="web-shadowing-count">
                      <span
                        className={styles.itemLabel}
                        data-testid="web-shadowing-count-label"
                      >
                        <Text {...shadowingCount.label} />
                      </span>{' '}
                      <b
                        className={styles.itemValue}
                        data-testid="web-shadowing-count-value"
                      >
                        <Text {...shadowingCount.value} />
                      </b>
                    </span>
                    {statistics.empty !== null && (
                      <p className={styles.note} data-testid="web-time-empty">
                        <Text {...statistics.empty} />
                      </p>
                    )}
                  </div>
                )}
              </ResourceState>
            </dd>
          </div>
        </dl>
      </div>
    </SectionFrame>
  )
}

/** 兩個總數：總學習時數與總跟讀句數，數字放在計數器窗裡，單位在窗外。 */
function Totals({
  website,
  language,
  totals,
}: {
  readonly website: Website
  readonly language: string
  readonly totals: { readonly durationMs: number; readonly sentences: number }
}) {
  const time = website.showTotalStudyTime(
    totalStudyTime(totals.durationMs, language),
    language,
  )
  const shadowing = website.showTotalShadowingCount(
    totalShadowing(totals.sentences, language),
    language,
  )
  return (
    <dl className={styles.sides}>
      <div className={styles.side} data-testid="web-time-total-section">
        <dt data-testid="web-time-total-label">
          <Text {...time.label} />
        </dt>
        <dd data-testid="web-time-total">
          {time.parts.map((part, index) => (
            <Fragment key={part.kind}>
              {index > 0 && ' '}
              <span
                className={styles.counter}
                data-testid={`web-time-total-${part.kind}`}
              >
                {part.value}
              </span>{' '}
              <span
                className={styles.unit}
                data-testid={`web-time-total-${part.kind}-unit`}
              >
                <Text {...part.unit} />
              </span>
            </Fragment>
          ))}
        </dd>
      </div>
      <div className={styles.side} data-testid="web-shadowing-total-section">
        <dt data-testid="web-shadowing-total-label">
          <Text {...shadowing.label} />
        </dt>
        <dd data-testid="web-shadowing-total">
          <span
            className={styles.counter}
            data-testid="web-shadowing-total-counter"
          >
            {shadowing.count}
          </span>{' '}
          <span className={styles.unit} data-testid="web-shadowing-total-unit">
            <Text {...shadowing.unit} />
          </span>
        </dd>
      </div>
    </dl>
  )
}

/** 期間的標題：每一段不換行，只在兩段之間換行。 */
function PeriodTitle({ pieces }: { readonly pieces: readonly string[] }) {
  return (
    <>
      {pieces.map((piece, index) => (
        <Fragment key={index}>
          {index > 0 && <wbr />}
          <span className={styles.nowrap}>{piece}</span>
        </Fragment>
      ))}
    </>
  )
}
