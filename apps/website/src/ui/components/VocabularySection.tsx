import type {
  VocabularyEntry,
  VocabularyPage,
} from '../../adapter/api/vocabularyApi'
import { vocabularyStrings as text } from '../strings'
import { VocabularyRow } from './VocabularyRow'
import styles from './VocabularySection.module.css'

/** 單字或片語的一個區塊（UI-06）：標題、總筆數、欄名列、列表與分頁，各區塊各自分頁。 */
export function VocabularySection({
  type,
  page,
  busy,
  error,
  language,
  nativeLanguage,
  explainId,
  onPage,
  onRetryPage,
  onToggleExplain,
  onDelete,
  onChanged,
  announce,
}: {
  readonly type: 'word' | 'phrase'
  readonly page: VocabularyPage
  readonly busy: boolean
  readonly error: string | null
  readonly language: string
  readonly nativeLanguage: string | null
  readonly explainId: number | null
  readonly onPage: (page: number) => void
  readonly onRetryPage: () => void
  readonly onToggleExplain: (entry: VocabularyEntry) => void
  readonly onDelete: (entry: VocabularyEntry, button: HTMLButtonElement) => void
  readonly onChanged: (entry: VocabularyEntry) => void
  readonly announce: (message: string) => void
}) {
  const title = type === 'word' ? text.words : text.phrases
  const pages = Math.max(1, Math.ceil(page.total / page.pageSize))
  return (
    <section
      className={styles.section}
      data-testid={type === 'word' ? 'web-vocab-words' : 'web-vocab-phrases'}
      aria-label={title}
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <span className={styles.muted} data-testid="web-vocab-total">
          {text.total(page.total)}
        </span>
      </div>
      {error !== null && (
        <div className={styles.error}>
          <div data-testid="web-vocab-load-error">{text.loadErrorTitle}</div>
          <div data-testid="web-vocab-load-error-detail">{error}</div>
          <button
            type="button"
            className={styles.button}
            data-testid="web-vocab-load-retry"
            onClick={onRetryPage}
          >
            {text.loadRetry}
          </button>
        </div>
      )}
      {page.items.length === 0 ? (
        <p className={styles.muted} data-testid="web-vocab-section-empty">
          {text.sectionEmpty[type]}
        </p>
      ) : (
        <>
          <div className={styles.columns} aria-hidden="true">
            {text.columns.map((column) => (
              <span key={column}>{column}</span>
            ))}
          </div>
          <ul
            className={styles.list}
            data-testid="web-vocab-list"
            aria-label={text.listName[type]}
            aria-busy={busy}
          >
            {page.items.map((entry) => (
              <VocabularyRow
                key={entry.id}
                entry={entry}
                language={language}
                nativeLanguage={nativeLanguage}
                explainOpen={explainId === entry.id}
                onToggleExplain={onToggleExplain}
                onDelete={onDelete}
                onChanged={onChanged}
                announce={announce}
              />
            ))}
          </ul>
          <nav
            className={styles.pagination}
            data-testid="web-vocab-pagination"
            aria-label={text.paginationName[type]}
          >
            <button
              type="button"
              className={styles.button}
              data-testid="web-vocab-page-prev"
              aria-label={text.prevName[type]}
              disabled={page.page <= 1}
              onClick={() => onPage(page.page - 1)}
            >
              {text.prev}
            </button>
            <span data-testid="web-vocab-page-current">
              {text.page(page.page, pages)}
            </span>
            <select
              className={styles.select}
              data-testid="web-vocab-page-select"
              aria-label={text.pageSelectName[type]}
              value={page.page}
              onChange={(event) => onPage(Number(event.target.value))}
            >
              {Array.from({ length: pages }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={styles.button}
              data-testid="web-vocab-page-next"
              aria-label={text.nextName[type]}
              disabled={page.page >= pages}
              onClick={() => onPage(page.page + 1)}
            >
              {text.next}
            </button>
          </nav>
        </>
      )}
    </section>
  )
}
