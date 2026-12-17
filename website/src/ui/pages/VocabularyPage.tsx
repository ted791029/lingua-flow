import { useEffect, useRef, useState } from 'react'
import { DeleteDialog, type DeleteState } from '../components/DeleteDialog'
import { LanguagePrompt } from '../components/LanguagePrompt'
import { VocabularySection } from '../components/VocabularySection'
import {
  vocabularyApi,
  type ListConditions,
  type VocabularyEntry,
  type VocabularyPage as Page,
} from '../../adapter/api/vocabularyApi'
import type { Settings } from '../../adapter/api/settingsApi'
import { languageName } from '../languages'
import { vocabularyStrings as text } from '../strings'
import styles from './VocabularyPage.module.css'

type Type = 'word' | 'phrase'

interface SectionState {
  readonly page: Page
  readonly busy: boolean
  readonly error: string | null
}

const EMPTY_PAGE: Page = { items: [], total: 0, page: 1, pageSize: 50 }
const EMPTY_SECTION: SectionState = {
  page: EMPTY_PAGE,
  busy: false,
  error: null,
}
const NO_CONDITIONS: ListConditions = { status: '', search: '' }
const SEARCH_DEBOUNCE_MS = 300

type Phase =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: string }
  | { readonly kind: 'ready'; readonly settings: Settings }

export function VocabularyPage() {
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [sections, setSections] = useState<Record<Type, SectionState>>({
    word: EMPTY_SECTION,
    phrase: EMPTY_SECTION,
  })
  const [conditions, setConditions] = useState<ListConditions>(NO_CONDITIONS)
  const [searchText, setSearchText] = useState('')
  const [explainId, setExplainId] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const conditionsRef = useRef<ListConditions>(NO_CONDITIONS)
  const sequence = useRef<Record<Type, number>>({ word: 0, phrase: 0 })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function patchSection(
    type: Type,
    change: (current: SectionState) => SectionState,
  ) {
    setSections((current) => ({ ...current, [type]: change(current[type]) }))
  }

  /** 重新列出某個區塊的一頁；較早送出的要求較晚回來時捨棄，該頁沒有項目且不是第一頁時退到前一頁。 */
  async function fetchSection(
    type: Type,
    pageNumber: number,
    using: ListConditions,
  ): Promise<void> {
    sequence.current[type] += 1
    const mine = sequence.current[type]
    patchSection(type, (current) => ({ ...current, busy: true, error: null }))
    const reply = await vocabularyApi.page(type, pageNumber, using)
    if (mine !== sequence.current[type]) {
      return
    }
    if (reply.status !== 'ok') {
      patchSection(type, (current) => ({
        ...current,
        busy: false,
        error: reply.reason,
      }))
      return
    }
    if (reply.value.items.length === 0 && pageNumber > 1) {
      await fetchSection(type, pageNumber - 1, using)
      return
    }
    patchSection(type, () => ({ page: reply.value, busy: false, error: null }))
  }

  useEffect(() => {
    let active = true
    void (async () => {
      const settings = await vocabularyApi.settings()
      if (!active) {
        return
      }
      if (settings.status !== 'ok') {
        setPhase({ kind: 'failed', reason: settings.reason })
        return
      }
      if (settings.value.learningLanguage !== null) {
        const [words, phrases] = await Promise.all([
          vocabularyApi.page('word', 1, NO_CONDITIONS),
          vocabularyApi.page('phrase', 1, NO_CONDITIONS),
        ])
        if (!active) {
          return
        }
        if (words.status !== 'ok') {
          setPhase({ kind: 'failed', reason: words.reason })
          return
        }
        if (phrases.status !== 'ok') {
          setPhase({ kind: 'failed', reason: phrases.reason })
          return
        }
        setSections({
          word: { page: words.value, busy: false, error: null },
          phrase: { page: phrases.value, busy: false, error: null },
        })
      }
      setPhase({ kind: 'ready', settings: settings.value })
    })()
    return () => {
      active = false
    }
  }, [attempt])

  const retry = () => {
    setPhase({ kind: 'loading' })
    setAttempt((count) => count + 1)
  }

  const applyConditions = (next: ListConditions) => {
    conditionsRef.current = next
    setConditions(next)
    void fetchSection('word', 1, next)
    void fetchSection('phrase', 1, next)
  }

  const changeSearch = (value: string) => {
    setSearchText(value)
    if (timer.current !== null) {
      clearTimeout(timer.current)
    }
    timer.current = setTimeout(() => {
      timer.current = null
      applyConditions({ ...conditionsRef.current, search: value.trim() })
    }, SEARCH_DEBOUNCE_MS)
  }

  const submitSearch = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
    applyConditions({ ...conditionsRef.current, search: searchText.trim() })
  }

  const clearConditions = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
    setSearchText('')
    applyConditions(NO_CONDITIONS)
  }

  const replaceEntry = (updated: VocabularyEntry) => {
    patchSection(updated.type, (current) => ({
      ...current,
      page: {
        ...current.page,
        items: current.page.items.map((item) =>
          item.id === updated.id ? updated : item,
        ),
      },
    }))
  }

  const toggleExplain = (entry: VocabularyEntry) => {
    setExplainId((current) => (current === entry.id ? null : entry.id))
  }

  const [pending, setPending] = useState<{
    readonly entry: VocabularyEntry
    readonly opener: HTMLButtonElement
  } | null>(null)
  const [deleteState, setDeleteState] = useState<DeleteState>({ kind: 'idle' })

  const askDelete = (entry: VocabularyEntry, opener: HTMLButtonElement) => {
    setDeleteState({ kind: 'idle' })
    setPending({ entry, opener })
  }

  const cancelDelete = () => {
    pending?.opener.focus()
    setPending(null)
  }

  const confirmDelete = async () => {
    if (pending === null) {
      return
    }
    const { entry } = pending
    setDeleteState({ kind: 'busy' })
    const removed = await vocabularyApi.remove(entry.id)
    if (removed.status !== 'ok') {
      setDeleteState({ kind: 'failed', reason: removed.reason })
      return
    }
    setPending(null)
    setExplainId((current) => (current === entry.id ? null : current))
    setAnnouncement(text.deleted(entry.text))
    // 重新列出所在區塊目前的頁次：該筆與它的翻譯、例句已刪除，另一個區塊不動
    await fetchSection(
      entry.type,
      sections[entry.type].page.page,
      conditionsRef.current,
    )
  }

  const settings = phase.kind === 'ready' ? phase.settings : null
  const learning = settings?.learningLanguage ?? null
  const total = sections.word.page.total + sections.phrase.page.total
  const filtered = conditions.status !== '' || conditions.search !== ''
  return (
    <main className={styles.page} data-testid="web-vocab-page">
      <div className={styles.header}>
        <h1 className={styles.title}>{text.pageTitle}</h1>
        {learning !== null && (
          <span className={styles.muted}>
            {text.learningLanguage}
            <span data-testid="web-vocab-current-language">
              {languageName(learning)}
            </span>
          </span>
        )}
      </div>
      {phase.kind === 'loading' && (
        <p data-testid="web-vocab-loading">{text.loading}</p>
      )}
      {phase.kind === 'failed' && (
        <div className={styles.error}>
          <div data-testid="web-vocab-load-error">{text.loadErrorTitle}</div>
          <div data-testid="web-vocab-load-error-detail">{phase.reason}</div>
          <button
            type="button"
            className={styles.button}
            data-testid="web-vocab-load-retry"
            aria-label={text.loadRetryName}
            onClick={retry}
          >
            {text.loadRetry}
          </button>
        </div>
      )}
      {phase.kind === 'ready' && learning === null && (
        <LanguagePrompt
          title={text.noLearningTitle}
          detail={text.noLearningDetail}
          linkLabel={text.openSettings}
          titleTestId="web-vocab-no-learning"
          linkTestId="web-vocab-open-settings"
          mutedClassName={styles.muted}
        />
      )}
      {phase.kind === 'ready' && learning !== null && (
        <div className={styles.controls}>
          <select
            className={styles.control}
            data-testid="web-vocab-filter-status"
            aria-label={text.filterName}
            value={conditions.status}
            onChange={(event) =>
              applyConditions({
                ...conditionsRef.current,
                status: event.target.value as ListConditions['status'],
              })
            }
          >
            <option value="">{text.filterOptions.all}</option>
            <option value="memorizing">{text.filterOptions.memorizing}</option>
            <option value="mastered">{text.filterOptions.mastered}</option>
          </select>
          <input
            type="search"
            className={styles.control}
            data-testid="web-vocab-search"
            aria-label={text.searchName}
            placeholder={text.searchName}
            value={searchText}
            onChange={(event) => changeSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                submitSearch()
              }
            }}
          />
        </div>
      )}
      {phase.kind === 'ready' &&
        learning !== null &&
        total === 0 &&
        !filtered && (
          <div>
            <div data-testid="web-vocab-empty">{text.emptyTitle}</div>
            <p className={styles.muted}>{text.emptyDetail}</p>
          </div>
        )}
      {phase.kind === 'ready' &&
        learning !== null &&
        total === 0 &&
        filtered && (
          <div>
            <div data-testid="web-vocab-no-match">{text.noMatch}</div>
            <button
              type="button"
              className={styles.button}
              data-testid="web-vocab-clear"
              onClick={clearConditions}
            >
              {text.clear}
            </button>
          </div>
        )}
      {phase.kind === 'ready' && learning !== null && total > 0 && (
        <>
          {(['word', 'phrase'] as const).map((type) => (
            <VocabularySection
              key={type}
              type={type}
              page={sections[type].page}
              busy={sections[type].busy}
              error={sections[type].error}
              language={learning}
              nativeLanguage={settings?.nativeLanguage ?? null}
              explainId={explainId}
              onPage={(pageNumber) =>
                void fetchSection(type, pageNumber, conditionsRef.current)
              }
              onRetryPage={() =>
                void fetchSection(
                  type,
                  sections[type].page.page,
                  conditionsRef.current,
                )
              }
              onToggleExplain={toggleExplain}
              onDelete={askDelete}
              onChanged={replaceEntry}
              announce={setAnnouncement}
            />
          ))}
        </>
      )}
      {pending !== null && (
        <DeleteDialog
          entryText={pending.entry.text}
          state={deleteState}
          onConfirm={() => void confirmDelete()}
          onCancel={cancelDelete}
        />
      )}
      <p
        className={styles.srOnly}
        role="status"
        data-testid="web-vocab-announcement"
      >
        {announcement}
      </p>
    </main>
  )
}
