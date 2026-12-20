import type { ListConditions } from '../../adapter/api/vocabularyApi'
import type { VocabularyType } from 'core'

/** 從網址還原分頁、條件與兩個分頁各自的頁次；從側邊選單進入時沒有這些參數。 */
export function readUrl(): {
  tab: VocabularyType
  conditions: ListConditions
  pages: Record<VocabularyType, number>
} {
  const query = new URLSearchParams(window.location.search)
  const status = query.get('status')
  return {
    tab: query.get('tab') === 'phrases' ? 'phrase' : 'word',
    conditions: {
      status: status === 'memorizing' || status === 'mastered' ? status : '',
      search: (query.get('q') ?? '').trim(),
    },
    pages: {
      word: Number(query.get('wp')) >= 1 ? Number(query.get('wp')) : 1,
      phrase: Number(query.get('pp')) >= 1 ? Number(query.get('pp')) : 1,
    },
  }
}

export function writeUrl(
  tab: VocabularyType,
  conditions: ListConditions,
  pages: Record<VocabularyType, number>,
): void {
  const url = new URL(window.location.href)
  const set = (key: string, value: string) =>
    value === ''
      ? url.searchParams.delete(key)
      : url.searchParams.set(key, value)
  set('tab', tab === 'phrase' ? 'phrases' : '')
  set('status', conditions.status)
  set('q', conditions.search)
  set('wp', pages.word > 1 ? String(pages.word) : '')
  set('pp', pages.phrase > 1 ? String(pages.phrase) : '')
  if (url.href !== window.location.href) {
    window.history.replaceState(null, '', url)
  }
}
