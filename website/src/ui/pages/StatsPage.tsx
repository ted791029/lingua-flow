import { useState } from 'react'
import { settingsApi } from '../../adapter/api/settingsApi'
import { studyTimeApi } from '../../adapter/api/studyTimeApi'
import { LanguagePrompt } from '../components/LanguagePrompt'
import { ResourceState } from '../components/ResourceState'
import { fromReply, useApiResource } from '../hooks/useApiResource'
import { VocabularyCounts } from '../components/VocabularyCounts'
import { languageName } from '../languages'
import {
  dateText,
  isCurrent,
  labelOf,
  rangeOf,
  roundedMinutes,
  shift,
  today,
  type Period,
  type PeriodKind,
} from '../period'
import { statsStrings as text } from '../strings'
import styles from './StatsPage.module.css'

const KINDS: readonly PeriodKind[] = ['day', 'week', 'month']

export function StatsPage() {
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
      <h1 className={styles.title}>{text.pageTitle}</h1>
      {settings.kind === 'loading' && (
        <>
          <SectionFrame title={text.timeTitle}>
            <p data-testid="web-time-loading">{text.loading}</p>
          </SectionFrame>
          <SectionFrame title={text.countTitle}>
            <p data-testid="web-count-loading">{text.loading}</p>
          </SectionFrame>
        </>
      )}
      {settings.kind === 'failed' && (
        <>
          {(['time', 'count'] as const).map((area) => (
            <SectionFrame
              key={area}
              title={area === 'time' ? text.timeTitle : text.countTitle}
            >
              <div className={styles.error}>
                <div
                  className={styles.errorTitle}
                  data-testid={`web-${area}-error`}
                >
                  {text.settingsLoadErrorTitle}
                </div>
                <div data-testid={`web-${area}-error-detail`}>
                  {settings.reason}
                </div>
                <button
                  type="button"
                  className={`${styles.button} ${styles.secondary}`}
                  data-testid={`web-${area}-retry`}
                  aria-label={text.settingsRetryName}
                  onClick={retrySettings}
                >
                  {text.loadRetry}
                </button>
              </div>
            </SectionFrame>
          ))}
        </>
      )}
      {settings.kind === 'ready' && learning === null && (
        <>
          <SectionFrame title={text.timeTitle}>
            <LanguagePrompt
              title={text.noLearningTitle}
              detail={text.timeNoLearningDetail}
              linkLabel={text.openSettings}
              titleTestId="web-time-no-learning"
              linkTestId="web-time-open-settings"
              mutedClassName={styles.muted}
            />
          </SectionFrame>
          <SectionFrame title={text.countTitle}>
            <LanguagePrompt
              title={text.noLearningTitle}
              detail={text.countNoLearningDetail}
              linkLabel={text.openSettings}
              titleTestId="web-count-empty"
              linkTestId="web-count-open-settings"
              mutedClassName={styles.muted}
            />
          </SectionFrame>
        </>
      )}
      {settings.kind === 'ready' && learning !== null && (
        <>
          <StudyTimeSection language={learning} />
          <SectionFrame title={text.countTitle}>
            <VocabularyCounts language={learning} />
          </SectionFrame>
        </>
      )}
    </main>
  )
}

function SectionFrame({
  title,
  children,
}: {
  readonly title: string
  readonly children: React.ReactNode
}) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  )
}

function StudyTimeSection({ language }: { readonly language: string }) {
  const [period, setPeriod] = useState<Period>({ kind: 'day', anchor: today() })
  const { state: section, retry } = useApiResource(async () => {
    const { from, to } = rangeOf(period)
    return fromReply(await studyTimeApi.summary(dateText(from), dateText(to)))
  }, [period.kind, period.anchor.getTime()])

  const change = (next: Period) => setPeriod(next)

  return (
    <SectionFrame title={text.timeTitle}>
      <div role="group" aria-label={text.periodGroup} className={styles.row}>
        {KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            className={`${styles.button} ${styles.secondary}`}
            data-testid={`web-period-${kind}`}
            aria-pressed={period.kind === kind}
            onClick={() => change({ kind, anchor: today() })}
          >
            {text.periods[kind]}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.button} ${styles.secondary}`}
          data-testid="web-period-prev"
          aria-label={text.prevNames[period.kind]}
          onClick={() => change(shift(period, -1))}
        >
          ‹
        </button>
        <span data-testid="web-period-label" role="status">
          {labelOf(period, text.currentPrefix)}
        </span>
        <button
          type="button"
          className={`${styles.button} ${styles.secondary}`}
          data-testid="web-period-next"
          aria-label={text.nextNames[period.kind]}
          disabled={isCurrent(period)}
          onClick={() => change(shift(period, 1))}
        >
          ›
        </button>
      </div>
      <ResourceState
        state={section}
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
        {(summary) => (
          <>
            <div className={styles.item} data-testid="web-time-item">
              <span data-testid="web-time-language">
                {languageName(language)}
              </span>
              <span data-testid="web-time-value">
                <span className={styles.counter}>
                  {roundedMinutes(summary.durationMs)}
                </span>{' '}
                {text.minutes}
              </span>
            </div>
            {!summary.hasRecords && (
              <p className={styles.muted} data-testid="web-time-empty">
                {text.timeEmpty}
              </p>
            )}
          </>
        )}
      </ResourceState>
    </SectionFrame>
  )
}
