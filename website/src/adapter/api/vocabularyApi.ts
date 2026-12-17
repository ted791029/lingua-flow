import type { Settings } from './settingsApi'
import { serviceMessages } from './serviceMessages'

/** 單字庫項目的一句例句（契約的 ExampleSentence）。 */
export interface ExampleSentence {
  readonly id: number
  readonly original: string
}

/** 單字庫中的單字或片語與它的翻譯、例句（契約的 VocabularyEntryDetail）。 */
export interface VocabularyEntry {
  readonly id: number
  readonly text: string
  readonly type: 'word' | 'phrase'
  readonly language: string
  readonly translation: string | null
  readonly translationLanguage: string | null
  readonly lemma: string | null
  readonly status: 'memorizing' | 'mastered'
  readonly examples: readonly ExampleSentence[]
}

/** 單字庫的一頁（契約的 VocabularyPage）。 */
export interface VocabularyPage {
  readonly items: readonly VocabularyEntry[]
  readonly total: number
  readonly page: number
  readonly pageSize: number
}

/** 網站呼叫服務的等待上限：10 秒沒有結果視為無法連線（UI 共用約定）。 */
const REQUEST_TIMEOUT_MS = 10_000

export type ApiReply<T> =
  | { readonly status: 'ok'; readonly value: T }
  | { readonly status: 'failed'; readonly reason: string }

async function call<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiReply<T>> {
  try {
    const response = await fetch(path, {
      method,
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const raw = await response.text()
    const parsed = raw === '' ? null : (JSON.parse(raw) as unknown)
    if (response.ok) {
      return { status: 'ok', value: parsed as T }
    }
    const error = parsed as { message?: string } | null
    return {
      status: 'failed',
      reason: error?.message ?? serviceMessages.serviceError,
    }
  } catch {
    return {
      status: 'failed',
      reason: serviceMessages.unreachable,
    }
  }
}

/** 列出單字庫一頁時的條件：狀態與搜尋文字；沒有帶的不篩選。 */
export interface ListConditions {
  readonly status: '' | 'memorizing' | 'mastered'
  readonly search: string
}

/** 辭典的一項解釋（契約的 DictionarySense）。 */
export interface DictionarySense {
  readonly partOfSpeech: string | null
  readonly definition: string
}

/** 查詢辭典的結果（契約的 DictionaryLookup）。 */
export interface DictionaryLookup {
  readonly result: 'found' | 'not_found' | 'no_dictionary'
  readonly lemma: string | null
  readonly phonetic: string | null
  readonly senses: readonly DictionarySense[]
}

function pageUrl(
  type: 'word' | 'phrase',
  page: number,
  conditions: ListConditions,
): string {
  const query = new URLSearchParams({ type, page: String(page) })
  if (conditions.status !== '') {
    query.set('status', conditions.status)
  }
  if (conditions.search.trim() !== '') {
    query.set('search', conditions.search.trim())
  }
  return `/api/vocabulary?${query.toString()}`
}

export const vocabularyApi = {
  /** 刪除單字庫項目；項目已經不存在時服務視為成功。 */
  remove: (id: number) => call<null>('DELETE', `/api/vocabulary/${id}`),
  settings: () => call<Settings>('GET', '/api/settings'),
  page: (type: 'word' | 'phrase', page: number, conditions: ListConditions) =>
    call<VocabularyPage>('GET', pageUrl(type, page, conditions)),
  setStatus: (id: number, status: 'memorizing' | 'mastered') =>
    call<{ status: 'memorizing' | 'mastered' }>(
      'PUT',
      `/api/vocabulary/${id}/status`,
      { status },
    ),
  setTranslation: (id: number, translation: string) =>
    call<VocabularyEntry>('PUT', `/api/vocabulary/${id}/translation`, {
      translation,
    }),
  dictionary: (id: number, nativeLanguage: string) =>
    call<DictionaryLookup>(
      'GET',
      `/api/vocabulary/${id}/dictionary?nativeLanguage=${encodeURIComponent(nativeLanguage)}`,
    ),
  explain: (
    text: string,
    sentence: string,
    language: string,
    nativeLanguage: string,
  ) =>
    call<{ explanation: string }>('POST', '/api/explanations', {
      text,
      sentence,
      language,
      nativeLanguage,
    }),
}
