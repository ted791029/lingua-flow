import { useState } from 'react'
import { settingsApi } from '../../adapter/api/settingsApi'
import { studyTimeApi } from '../../adapter/api/studyTimeApi'
import { LanguagePrompt } from '../components/LanguagePrompt'
import { ResourceState } from '../components/ResourceState'
import { fromReply, useApiResource } from '../hooks/useApiResource'
import { VocabularyCounts } from '../components/VocabularyCounts'
import { languageName } from '../languages'
import { dateText, type PeriodUnit, type StatisticsPeriod } from 'core'
import { currentPeriod, periodMinutes, totalMinutes } from '../period'
import { statsStrings as text } from '../strings'
import { useWebsite, type Website } from '../Website'
import styles from './HomePage.module.css'

const KINDS: readonly PeriodUnit[] = ['day', 'week', 'month']

export function HomePage() {
  const website = useWebsite()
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
            {text.pageTitle}
          </h1>
          <p className={styles.subtitle} data-testid="web-page-subtitle">
            {text.pageSubtitle}
          </p>
        </div>
        {settings.kind === 'ready' && (
          <p
            className={`${styles.language} ${learning === null ? styles.languageNone : ''}`}
            data-testid="web-header-language"
          >
            {learning === null
              ? text.headerNoLanguage
              : text.headerLanguage(languageName(learning))}
          </p>
        )}
      </div>
      <div className={styles.cards}>
        {settings.kind !== 'ready' &&
          (['time', 'count'] as const).map((area) => (
            <SectionFrame
              key={area}
              kind={area}
              title={area === 'time' ? text.timeTitle : text.countTitle}
            >
              <ResourceState
                state={settings}
                loadingText={text.loading}
                errorTitle={
                  area === 'time' ? text.timeErrorTitle : text.countErrorTitle
                }
                retryLabel={text.loadRetry}
                retryName={
                  area === 'time' ? text.timeRetryName : text.countRetryName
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
            <SectionFrame kind="time" title={text.timeTitle}>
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
            <SectionFrame kind="count" title={text.countTitle}>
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
            <SectionFrame kind="count" title={text.countTitle}>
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
  readonly title: string
  readonly children: React.ReactNode
}) {
  return (
    <section className={styles.section} data-testid={`web-${kind}-card`}>
      <h2 className={styles.sectionTitle} data-testid={`web-${kind}-title`}>
        {title}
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
  // 總學習時數只在進入頁面、重新整理或重試時取得，切換期間時不變
  const [total, setTotal] = useState<number | null>(null)
  const { state: section, retry: retryLoad } = useApiResource(async () => {
    const reply = await studyTimeApi.summary(
      dateText(period.getStartDate()),
      dateText(period.getEndDate()),
    )
    if (reply.status === 'ok') {
      setTotal((current) => current ?? reply.value.totalDurationMs)
    }
    return fromReply(reply)
  }, [period.getUnit(), period.getStartDate().getTime()])

  // 重試時總學習時數也重新取得；切換期間不重取
  const retry = () => {
    setTotal(null)
    retryLoad()
  }
  const change = (next: StatisticsPeriod) => setPeriod(next)
  const totalTime =
    total === null
      ? null
      : website.showTotalStudyTime(totalMinutes(total, language))
  const statistics = website.showStatistics(
    period,
    section.kind === 'ready' ? periodMinutes(period, section.value) : 0,
    section.kind === 'ready' && section.value.hasRecords,
  )

  return (
    <SectionFrame kind="time" title={text.timeTitle}>
      {totalTime !== null && (
        <dl className={styles.total}>
          <dt data-testid="web-time-total-label">{totalTime.label}</dt>
          <dd data-testid="web-time-total">{totalTime.time}</dd>
        </dl>
      )}
      <div
        role="group"
        aria-label={text.periodGroup}
        className={styles.segmented}
      >
        {KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            className={`${styles.button} ${styles.secondary}`}
            data-testid={`web-period-${kind}`}
            aria-pressed={period.getUnit() === kind}
            onClick={() => change(currentPeriod(kind))}
          >
            {text.periods[kind]}
          </button>
        ))}
      </div>
      <div className={styles.period}>
        <button
          type="button"
          className={`${styles.button} ${styles.secondary} ${styles.iconButton}`}
          data-testid="web-period-prev"
          aria-label={text.prevNames[period.getUnit()]}
          onClick={() => change(period.previous())}
        >
          <Chevron path="m15 18-6-6 6-6" />
        </button>
        <span
          className={styles.periodLabel}
          data-testid="web-period-label"
          role="status"
        >
          {statistics.label}
        </span>
        <button
          type="button"
          className={`${styles.button} ${styles.secondary} ${styles.iconButton}`}
          data-testid="web-period-next"
          aria-label={text.nextNames[period.getUnit()]}
          disabled={period.contains(new Date())}
          onClick={() => change(period.next())}
        >
          <Chevron path="m9 18 6-6-6-6" />
        </button>
      </div>
      <ResourceState
        state={section}
        className={styles.periodState}
        loadingText={text.loading}
        errorTitle={text.timeErrorTitle}
        retryLabel={text.loadRetry}
        retryName={text.timeRetryName}
        onRetry={retry}
        testIds={{
          loading: 'web-time-loading',
          error: 'web-time-error',
          detail: 'web-time-error-detail',
          retry: 'web-time-retry',
        }}
      >
        {() => (
          <>
            <div className={styles.item} data-testid="web-time-item">
              <p className={styles.value} data-testid="web-time-value">
                <span className={styles.counter} data-testid="web-time-counter">
                  {statistics.minutes}
                </span>{' '}
                <span className={styles.unit} data-testid="web-time-unit">
                  {statistics.unit}
                </span>
              </p>
            </div>
            {statistics.empty !== null && (
              <p className={styles.muted} data-testid="web-time-empty">
                {statistics.empty}
              </p>
            )}
          </>
        )}
      </ResourceState>
    </SectionFrame>
  )
}
