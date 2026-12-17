import { vocabularyCountsApi } from '../../adapter/api/vocabularyCountsApi'
import { fromReply, useApiResource } from '../hooks/useApiResource'
import { languageName } from '../languages'
import { statsStrings as text } from '../strings'
import { ResourceState } from './ResourceState'
import styles from './VocabularyCounts.module.css'

/** 統計頁詞彙量區的內容（UI-07）：當前學習語言一列，載入與重試獨立於學習時間區。 */
export function VocabularyCounts({ language }: { readonly language: string }) {
  const { state, retry } = useApiResource(
    async () => fromReply(await vocabularyCountsApi.get()),
    [],
  )

  return (
    <ResourceState
      state={state}
      loadingText={text.loading}
      errorTitle={text.countErrorTitle}
      retryLabel={text.loadRetry}
      retryName={text.countRetryName}
      onRetry={retry}
      testIds={{
        loading: 'web-count-loading',
        error: 'web-count-error',
        detail: 'web-count-error-detail',
        retry: 'web-count-retry',
      }}
    >
      {(counts) => (
        <table className={styles.table} data-testid="web-count-table">
          <thead>
            <tr>
              {text.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr data-testid="web-count-row">
              <td data-testid="web-count-language">{languageName(language)}</td>
              <td data-testid="web-count-total">{counts.total}</td>
              <td data-testid="web-count-mastered">{counts.mastered}</td>
              <td data-testid="web-count-memorizing">{counts.memorizing}</td>
            </tr>
          </tbody>
        </table>
      )}
    </ResourceState>
  )
}
