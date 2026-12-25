import type {
  VocabularyEntry,
  VocabularyPage,
} from '../../adapter/api/vocabularyApi'
import type { Phrase, VocabularyType } from 'core'
import { Text, useText } from '../interfaceTexts'
import type { ExplanationArea, Website } from '../Website'
import { VocabularyRow } from './VocabularyRow'
import shared from '../styles/shared.module.css'
import styles from './VocabularySection.module.css'

const COLUMNS = ['text', 'translation', 'status', 'examples'] as const

/** 單字或片語的分頁面板（UI-06）：總筆數、欄名列、列表與頁次，各分頁各自分頁；沒有選取時只留隱藏的面板。 */
export function VocabularySection({
  website,
  type,
  selected,
  filtered,
  page,
  loaded,
  busy,
  error,
  language,
  explanation,
  onPage,
  onClear,
  onRetryPage,
  onToggleExplain,
  onRetryLookUp,
  onAskAi,
  onDelete,
  onChanged,
  announce,
}: {
  readonly website: Website
  readonly type: VocabularyType
  readonly selected: boolean
  /** 目前顯示的內容是否依篩選或搜尋取得。 */
  readonly filtered: boolean
  readonly page: VocabularyPage
  /** 這個分頁的內容是否已依目前的條件取得；還沒取得時顯示載入中。 */
  readonly loaded: boolean
  readonly busy: boolean
  readonly error: string | null
  readonly language: string
  /** 展開解釋的那一筆與它的內容；沒有展開時為 null。 */
  readonly explanation: {
    readonly entryId: number
    readonly area: ExplanationArea
  } | null
  readonly onPage: (page: number) => void
  readonly onClear: () => void
  readonly onRetryPage: () => void
  readonly onToggleExplain: (entry: VocabularyEntry) => void
  readonly onRetryLookUp: () => void
  readonly onAskAi: (sentence: string) => void
  readonly onDelete: (entry: VocabularyEntry, button: HTMLButtonElement) => void
  readonly onChanged: (entry: VocabularyEntry) => void
  readonly announce: (message: Phrase) => void
}) {
  const t = useText()
  const title =
    type === 'word'
      ? t('website.vocabulary.tabs.word')
      : t('website.vocabulary.tabs.phrase')
  const panelId = `web-vocab-panel-${type}`
  const list = website.showEntries(
    page.items,
    page.total,
    page.page,
    page.pageSize,
  )
  const empty = website.showEmptyTab(type, filtered)
  const failure =
    error === null
      ? null
      : website.showFailure('website.vocabulary.load.failed', error)
  return (
    <section
      className={`${shared.box} ${shared.striped} ${styles.section}`}
      role="tabpanel"
      id={panelId}
      aria-labelledby={`web-vocab-tab-${type}`}
      data-testid={type === 'word' ? 'web-vocab-words' : 'web-vocab-phrases'}
      aria-label={title}
      hidden={!selected}
    >
      {selected && (
        <>
          {failure !== null ? (
            <div className={`${shared.error} ${styles.loadError}`} role="alert">
              <div
                className={shared.errorTitle}
                data-testid="web-vocab-load-error"
              >
                <Text {...failure.title} />
              </div>
              <div
                className={shared.errorDetail}
                data-testid="web-vocab-load-error-detail"
              >
                <Text {...failure.detail} />
              </div>
              <div className={shared.row}>
                <button
                  type="button"
                  data-testid="web-vocab-load-retry"
                  aria-label={t('website.vocabulary.load.retryName')}
                  onClick={onRetryPage}
                >
                  <Text code="common.retry" />
                </button>
              </div>
            </div>
          ) : !loaded ? (
            <div className={styles.empty}>
              <p role="status" data-testid="web-vocab-loading">
                <Text code="common.loading" />
              </p>
            </div>
          ) : list.entries.length === 0 ? (
            filtered ? (
              <div className={styles.empty}>
                <div
                  className={styles.emptyTitle}
                  data-testid="web-vocab-no-match"
                >
                  <Text {...empty.title} />
                </div>
                <button
                  type="button"
                  data-testid="web-vocab-clear"
                  onClick={onClear}
                >
                  <Text code="website.vocabulary.clearFilters" />
                </button>
              </div>
            ) : (
              <div className={styles.empty}>
                <div
                  className={styles.emptyTitle}
                  data-testid="web-vocab-section-empty"
                >
                  <Text {...empty.title} />
                </div>
                <p data-testid="web-vocab-section-empty-detail">
                  {empty.detail !== null && <Text {...empty.detail} />}
                </p>
              </div>
            )
          ) : (
            <>
              <p className={styles.total} data-testid="web-vocab-total">
                <Text {...list.total} />
              </p>
              <div
                className={styles.columns}
                data-testid="web-vocab-columns"
                aria-hidden="true"
              >
                {COLUMNS.map((column) => (
                  <span key={column}>
                    <Text code={`website.vocabulary.column.${column}`} />
                  </span>
                ))}
              </div>
              <ul
                className={styles.list}
                data-testid="web-vocab-list"
                aria-label={t(`website.vocabulary.list.${type}Name`)}
                aria-busy={busy}
              >
                {list.entries.map((entry) => (
                  <VocabularyRow
                    key={entry.id}
                    website={website}
                    entry={entry}
                    language={language}
                    explanation={
                      explanation?.entryId === entry.id
                        ? explanation.area
                        : null
                    }
                    onToggleExplain={onToggleExplain}
                    onRetryLookUp={onRetryLookUp}
                    onAskAi={onAskAi}
                    onDelete={onDelete}
                    onChanged={onChanged}
                    announce={announce}
                  />
                ))}
              </ul>
              <nav
                className={`${shared.row} ${styles.pagination}`}
                data-testid="web-vocab-pagination"
                aria-label={t(`website.vocabulary.paging.${type}Name`)}
              >
                <button
                  type="button"
                  data-testid="web-vocab-page-prev"
                  aria-label={t(
                    `website.vocabulary.paging.${type}PreviousName`,
                  )}
                  disabled={!list.hasPrevious}
                  onClick={() => onPage(page.page - 1)}
                >
                  <Text code="website.vocabulary.paging.previous" />
                </button>
                <span
                  className={styles.pageNumber}
                  data-testid="web-vocab-page-current"
                >
                  <Text {...list.position} />
                </span>
                <button
                  type="button"
                  data-testid="web-vocab-page-next"
                  aria-label={t(`website.vocabulary.paging.${type}NextName`)}
                  disabled={!list.hasNext}
                  onClick={() => onPage(page.page + 1)}
                >
                  <Text code="website.vocabulary.paging.next" />
                </button>
                <select
                  data-testid="web-vocab-page-select"
                  aria-label={t(`website.vocabulary.paging.${type}SelectName`)}
                  value={page.page}
                  onChange={(event) => onPage(Number(event.target.value))}
                >
                  {Array.from({ length: list.pages }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1}
                    </option>
                  ))}
                </select>
              </nav>
            </>
          )}
        </>
      )}
    </section>
  )
}
