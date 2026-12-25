import { VocabularySize } from 'core'
import { vocabularyCountsApi } from '../../adapter/api/vocabularyCountsApi'
import { fromReply, useApiResource } from '../hooks/useApiResource'
import { Text } from '../interfaceTexts'
import type { Website } from '../Website'
import { ResourceState } from './ResourceState'
import styles from './VocabularyCounts.module.css'

/** 首頁詞彙量卡片的內容（UI-05）：當前學習語言的總數、記憶中與已熟練，卡片不重複顯示語言名稱。 */
export function VocabularyCounts({ website }: { readonly website: Website }) {
  const { state, retry } = useApiResource(
    async () => fromReply(await vocabularyCountsApi.get()),
    [],
  )

  return (
    <ResourceState
      state={state}
      errorTitle={'website.home.count.failed'}
      retryName={'website.home.count.retryName'}
      onRetry={retry}
      testIds={{
        loading: 'web-count-loading',
        error: 'web-count-error',
        detail: 'web-count-error-detail',
        retry: 'web-count-retry',
      }}
    >
      {(counts) => {
        const { total, memorizing, mastered } = website.showVocabularySize(
          new VocabularySize(counts.mastered, counts.memorizing),
        )
        return (
          <dl className={styles.count} data-testid="web-count-summary">
            <div className={styles.total}>
              <dt data-testid="web-count-total-label">
                <Text {...total.label} />
              </dt>
              <dd data-testid="web-count-total">{total.count}</dd>
            </div>
            <div className={styles.item}>
              <dt>
                <span
                  className={`${styles.status} ${styles.memorizing}`}
                  data-testid="web-count-memorizing-label"
                >
                  <Text {...memorizing.label} />
                </span>
              </dt>
              <dd data-testid="web-count-memorizing">{memorizing.count}</dd>
            </div>
            <div className={styles.item}>
              <dt>
                <span
                  className={`${styles.status} ${styles.mastered}`}
                  data-testid="web-count-mastered-label"
                >
                  <Text {...mastered.label} />
                </span>
              </dt>
              <dd data-testid="web-count-mastered">{mastered.count}</dd>
            </div>
          </dl>
        )
      }}
    </ResourceState>
  )
}
