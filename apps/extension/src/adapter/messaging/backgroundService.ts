import type {
  AiExplainer,
  AiExplanationRequest,
  DictionaryLookup,
  DictionaryLookupRequest,
  DictionaryResult,
  ServiceOutcome,
  VocabularyItem,
  VocabularyStatus,
} from 'core'
import type { JapaneseTokenizer } from '../../application/port/JapaneseTokenizer'
import type {
  AddVocabularyRequest,
  VocabularyService,
} from '../../application/port/VocabularyService'
import type { TextSegment } from '../../domain/textSegment'

/** 內容腳本請背景服務代為呼叫服務與分詞的訊息類型；請求由背景服務發出，不受 YouTube 頁面的 CORS 與 CSP 影響（R-14）。 */
export const LOOKUP_MESSAGE = 'linguaflow:lookup'
export const EXPLAIN_MESSAGE = 'linguaflow:explain'
export const SEGMENT_MESSAGE = 'linguaflow:segment'
export const ADD_MESSAGE = 'linguaflow:add'
export const SET_STATUS_MESSAGE = 'linguaflow:set-status'

async function ask<T>(message: unknown, fallback: T): Promise<T> {
  try {
    return (
      ((await chrome.runtime.sendMessage(message)) as T | undefined) ?? fallback
    )
  } catch {
    return fallback
  }
}

/** 內容腳本端：經背景服務查詢辭典。 */
export class BackgroundDictionaryLookup implements DictionaryLookup {
  lookUp(
    request: DictionaryLookupRequest,
  ): Promise<ServiceOutcome<DictionaryResult>> {
    return ask({ type: LOOKUP_MESSAGE, request }, { status: 'unreachable' })
  }
}

/** 內容腳本端：經背景服務請 AI 解釋。 */
export class BackgroundAiExplainer implements AiExplainer {
  explain(
    request: AiExplanationRequest,
  ): Promise<ServiceOutcome<{ readonly explanation: string }>> {
    return ask({ type: EXPLAIN_MESSAGE, request }, { status: 'unreachable' })
  }
}

/** 內容腳本端：經背景服務分詞；背景服務沒有回應時視為分詞失敗。 */
export class BackgroundTokenizer implements JapaneseTokenizer {
  async segment(text: string): Promise<readonly TextSegment[]> {
    const segments = await ask<readonly TextSegment[] | null>(
      { type: SEGMENT_MESSAGE, text },
      null,
    )
    if (segments === null) {
      throw new Error('分詞失敗')
    }
    return segments
  }
}

/** 內容腳本端：經背景服務加入單字或切換狀態。 */
export class BackgroundVocabularyService implements VocabularyService {
  add(request: AddVocabularyRequest): Promise<ServiceOutcome<VocabularyItem>> {
    return ask({ type: ADD_MESSAGE, request }, { status: 'unreachable' })
  }

  setStatus(
    id: number,
    status: VocabularyStatus,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    return ask(
      { type: SET_STATUS_MESSAGE, id, status },
      { status: 'unreachable' },
    )
  }
}
