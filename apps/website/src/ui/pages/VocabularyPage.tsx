import { useEffect, useRef, useState } from 'react'
import type { Phrase, VocabularyType } from 'core'
import { DeleteDialog } from '../components/DeleteDialog'
import { LanguagePrompt } from '../components/LanguagePrompt'
import { VocabularySection } from '../components/VocabularySection'
import { VocabularyTabs } from '../components/VocabularyTabs'
import {
  vocabularyApi,
  type ListConditions,
  type VocabularyEntry,
  type VocabularyPage as Page,
} from '../../adapter/api/vocabularyApi'
import type { Settings } from '../../adapter/api/settingsApi'
import { failureDetail } from '../failures'
import {
  Text,
  useFilledAttributes,
  useInterfaceTexts,
  useText,
} from '../interfaceTexts'
import { useWebsite, useWebsiteView } from '../Website'
import { readUrl, writeUrl } from './vocabularyUrl'
import shared from '../styles/shared.module.css'
import styles from './VocabularyPage.module.css'

interface SectionState {
  readonly page: Page
  /** 目前的內容是否依篩選或搜尋取得；取得新的內容前沿用原本的。 */
  readonly filtered: boolean
  /** 內容是否已依目前的條件取得；條件改變時只有沒有選取的分頁改為還沒取得。 */
  readonly loaded: boolean
  /** 最近一次要列出的頁次，失敗時以它重試。 */
  readonly requestedPage: number
  readonly busy: boolean
  readonly error: string | null
}

const EMPTY_PAGE: Page = { items: [], total: 0, page: 1, pageSize: 50 }
const EMPTY_SECTION: SectionState = {
  page: EMPTY_PAGE,
  filtered: false,
  loaded: false,
  requestedPage: 1,
  busy: false,
  error: null,
}
const NO_CONDITIONS: ListConditions = { status: '', search: '' }
const SEARCH_DEBOUNCE_MS = 300

function hasConditions(conditions: ListConditions): boolean {
  return conditions.status !== '' || conditions.search !== ''
}

function loadedSection(page: Page, using: ListConditions): SectionState {
  return {
    page,
    filtered: hasConditions(using),
    loaded: true,
    requestedPage: page.page,
    busy: false,
    error: null,
  }
}

type Phase =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: string }
  | { readonly kind: 'ready'; readonly settings: Settings }

export function VocabularyPage() {
  const t = useText()
  const filled = useFilledAttributes()
  const texts = useInterfaceTexts()
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [sections, setSections] = useState<
    Record<VocabularyType, SectionState>
  >({
    word: EMPTY_SECTION,
    phrase: EMPTY_SECTION,
  })
  const initial = useRef(readUrl()).current
  const website = useWebsite(initial.tab)
  const { tab, explanation, confirmation } = useWebsiteView(website)
  const [conditions, setConditions] = useState<ListConditions>(
    initial.conditions,
  )
  const [searchText, setSearchText] = useState(initial.conditions.search)
  const [explainId, setExplainId] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState<Phrase | null>(null)
  const conditionsRef = useRef<ListConditions>(initial.conditions)
  /** 第一次載入要列出的頁次；載入完成前改變條件時回到第 1 頁。 */
  const firstPages = useRef<Record<VocabularyType, number>>(initial.pages)
  const loaded = useRef(false)
  const sequence = useRef<Record<VocabularyType, number>>({
    word: 0,
    phrase: 0,
  })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const settings = phase.kind === 'ready' ? phase.settings : null

  /** 收起展開中的解釋。 */
  const collapse = () => {
    setExplainId(null)
    website.closeExplanation()
  }

  function patchSection(
    type: VocabularyType,
    change: (current: SectionState) => SectionState,
  ) {
    setSections((current) => ({ ...current, [type]: change(current[type]) }))
  }

  /** 重新列出某個區塊的一頁；較早送出的要求較晚回來時捨棄，該頁沒有項目且不是第一頁時退到前一頁。 */
  async function fetchSection(
    type: VocabularyType,
    pageNumber: number,
    using: ListConditions,
  ): Promise<void> {
    sequence.current[type] += 1
    const mine = sequence.current[type]
    patchSection(type, (current) => ({
      ...current,
      // 失敗後重新取得時顯示載入中，不留舊的列表
      loaded: current.loaded && current.error === null,
      requestedPage: pageNumber,
      busy: true,
      error: null,
    }))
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
    patchSection(type, () => loadedSection(reply.value, using))
  }

  useEffect(() => {
    writeUrl(tab, conditions, {
      word: sections.word.page.page,
      phrase: sections.phrase.page.page,
    })
  }, [tab, conditions, sections.word.page.page, sections.phrase.page.page])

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
        const using = conditionsRef.current
        const [words, phrases] = await Promise.all([
          vocabularyApi.page('word', firstPages.current.word, using),
          vocabularyApi.page('phrase', firstPages.current.phrase, using),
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
          word: loadedSection(words.value, using),
          phrase: loadedSection(phrases.value, using),
        })
      }
      loaded.current = true
      website.applySettings(settings.value)
      setPhase({ kind: 'ready', settings: settings.value })
    })()
    return () => {
      active = false
    }
  }, [attempt, website])

  // 離開單字庫頁時，還沒回來的結果捨棄
  useEffect(() => () => website.closeExplanation(), [website])

  const retry = () => {
    setPhase({ kind: 'loading' })
    setAttempt((count) => count + 1)
  }

  const applyConditions = (next: ListConditions) => {
    conditionsRef.current = next
    setConditions(next)
    // 還沒載入完成（載入中或載入失敗）：用新的條件重新載入，較早的載入結果捨棄
    if (!loaded.current) {
      firstPages.current = { word: 1, phrase: 1 }
      retry()
      return
    }
    // 停止輸入後才執行的搜尋要看當下選取的分頁
    const other = website.view().tab === 'word' ? 'phrase' : 'word'
    patchSection(other, (current) => ({ ...current, loaded: false }))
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

  /** 切換分頁：展開中的解釋收起，各分頁保留自己的頁次；用方向鍵切換時焦點跟著移到新的標籤。 */
  const selectTab = (next: VocabularyType, focus: boolean) => {
    website.showTab(next)
    collapse()
    if (focus) {
      document.getElementById(`web-vocab-tab-${next}`)?.focus()
    }
  }

  const toggleExplain = (entry: VocabularyEntry) => {
    if (explainId === entry.id) {
      collapse()
    } else {
      setExplainId(entry.id)
      website.openExplanation(entry)
    }
  }

  /** 刪除：使用者確認後才刪除；失敗時視窗維持開啟，按「重試」再刪除一次。 */
  const removeEntry = async (
    entry: VocabularyEntry,
    opener: HTMLButtonElement,
  ) => {
    let confirmed = await website.askToConfirm(entry)
    while (confirmed) {
      const removed = await vocabularyApi.remove(entry.id)
      if (removed.status === 'ok') {
        website.closeConfirmation()
        if (explainId === entry.id) {
          collapse()
        }
        setAnnouncement({
          code: 'website.vocabulary.delete.done',
          values: { text: entry.text },
        })
        // 重新列出所在區塊目前的頁次：該筆與它的翻譯、例句已刪除，另一個區塊不動
        await fetchSection(
          entry.type,
          sections[entry.type].page.page,
          conditionsRef.current,
        )
        return
      }
      confirmed = await website.showDeleteFailure(entry, removed.reason)
    }
    opener.focus()
  }

  const learning = settings?.learningLanguage ?? null
  const total = sections.word.page.total + sections.phrase.page.total
  // 沒有任何單字與片語：兩個分頁都不是依條件取得、都沒有項目，也沒有取得失敗
  const libraryEmpty =
    total === 0 &&
    [sections.word, sections.phrase].every(
      (section) => !section.filtered && section.error === null,
    )
  return (
    <main className={styles.page} data-testid="web-vocab-page">
      <div className={styles.header}>
        <h1 className={styles.title} data-testid="web-page-title">
          <Text code="website.nav.vocabulary" />
        </h1>
        {learning !== null && (
          <p className={styles.language} data-testid="web-header-language">
            <Text
              code="website.learningLanguage"
              values={{
                language: (
                  <span data-testid="web-vocab-current-language">
                    {texts.languageName(learning, 'website.learningLanguage')}
                  </span>
                ),
              }}
            />
          </p>
        )}
      </div>
      {(phase.kind !== 'ready' || learning !== null) && (
        <div className={`${shared.row} ${styles.controls}`}>
          <select
            data-testid="web-vocab-filter-status"
            aria-label={t('website.vocabulary.filter.name')}
            value={conditions.status}
            onChange={(event) =>
              applyConditions({
                ...conditionsRef.current,
                status: event.target.value as ListConditions['status'],
              })
            }
          >
            <option value="" {...filled('website.vocabulary.filter.all')}>
              {t('website.vocabulary.filter.all')}
            </option>
            <option value="memorizing" {...filled('common.status.memorizing')}>
              {t('common.status.memorizing')}
            </option>
            <option value="mastered" {...filled('common.status.mastered')}>
              {t('common.status.mastered')}
            </option>
          </select>
          <input
            type="search"
            data-testid="web-vocab-search"
            aria-label={t('website.vocabulary.search.name')}
            placeholder={t('website.vocabulary.search.name')}
            {...filled('website.vocabulary.search.name')}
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
      {phase.kind === 'loading' && (
        <div className={`${shared.box} ${shared.state} ${styles.block}`}>
          <p role="status" data-testid="web-vocab-loading">
            <Text code="common.loading" />
          </p>
        </div>
      )}
      {phase.kind === 'failed' && (
        <div
          className={`${shared.box} ${shared.state} ${styles.block} ${styles.failed}`}
        >
          <div role="alert">
            <div
              className={shared.stateTitle}
              data-testid="web-vocab-load-error"
            >
              <Text code="website.vocabulary.load.failed" />
            </div>
            <span
              className={shared.stateDetail}
              data-testid="web-vocab-load-error-detail"
            >
              <Text code={failureDetail(phase.reason)} />
            </span>
          </div>
          <button
            type="button"
            data-testid="web-vocab-load-retry"
            aria-label={t('website.vocabulary.load.retryName')}
            onClick={retry}
          >
            <Text code="common.retry" />
          </button>
        </div>
      )}
      {phase.kind === 'ready' && learning === null && (
        <LanguagePrompt
          prompt={website.showChooseLanguagePrompt('vocabulary')}
          testIds={{
            title: 'web-vocab-no-learning',
            detail: 'web-vocab-no-learning-detail',
            link: 'web-vocab-open-settings',
          }}
          layout="page"
        />
      )}
      {phase.kind === 'ready' && learning !== null && libraryEmpty && (
        <div className={`${shared.box} ${styles.block} ${styles.empty}`}>
          <div className={styles.emptyTitle} data-testid="web-vocab-empty">
            <Text code="website.vocabulary.empty.title" />
          </div>
          <p data-testid="web-vocab-empty-detail">
            <Text code="website.vocabulary.empty.detail" />
          </p>
        </div>
      )}
      {phase.kind === 'ready' && learning !== null && !libraryEmpty && (
        <>
          <VocabularyTabs
            selected={tab}
            tabs={website.showTabCounts(
              sections.word.page.total,
              sections.phrase.page.total,
            )}
            onSelect={selectTab}
          />
          {(['word', 'phrase'] as const).map((type) => (
            <VocabularySection
              key={type}
              website={website}
              type={type}
              selected={tab === type}
              filtered={sections[type].filtered}
              onClear={clearConditions}
              page={sections[type].page}
              loaded={sections[type].loaded}
              busy={sections[type].busy}
              error={sections[type].error}
              language={learning}
              explanation={
                explainId !== null && explanation !== null
                  ? { entryId: explainId, area: explanation }
                  : null
              }
              onPage={(pageNumber) =>
                void fetchSection(type, pageNumber, conditionsRef.current)
              }
              onRetryPage={() =>
                void fetchSection(
                  type,
                  sections[type].requestedPage,
                  conditionsRef.current,
                )
              }
              onToggleExplain={toggleExplain}
              onRetryLookUp={() => website.retryLookUp()}
              onAskAi={(sentence) => website.askAi(sentence)}
              onDelete={(entry, opener) => void removeEntry(entry, opener)}
              onChanged={replaceEntry}
              announce={setAnnouncement}
            />
          ))}
        </>
      )}
      {confirmation !== null && (
        <DeleteDialog
          confirmation={confirmation}
          onConfirm={() => website.answer(true)}
          onCancel={() => website.answer(false)}
        />
      )}
      <p
        className={styles.srOnly}
        role="status"
        data-testid="web-vocab-announcement"
      >
        {announcement !== null && <Text {...announcement} />}
      </p>
    </main>
  )
}
