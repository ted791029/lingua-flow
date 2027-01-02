import {
  Word,
  type AiExplainer,
  type AiExplanationRequest,
  type DictionaryLookup,
  type DictionaryLookupRequest,
  type TranscriptionData,
  type DictionaryResult,
  type ServiceOutcome,
  type VocabularyItem,
  type VocabularyStatus,
} from 'core'
import type { JapaneseTokenizer } from '../../application/port/JapaneseTokenizer'
import type {
  AddVocabularyRequest,
  StatusExample,
  VocabularyService,
} from '../../application/port/VocabularyService'
import type { TextSegment } from '../../domain/textSegment'

/** 內容腳本請背景服務代為呼叫服務與分詞的訊息類型；請求由背景服務發出，不受 YouTube 頁面的 CORS 與 CSP 影響（R-14）。 */
export const LOOKUP_MESSAGE = 'linguaflow:lookup'
export const TRANSCRIPTION_MESSAGE = 'linguaflow:transcription'
export const EXPLAIN_MESSAGE = 'linguaflow:explain'
export const SEGMENT_MESSAGE = 'linguaflow:segment'
export const TOKENIZE_MESSAGE = 'linguaflow:tokenize'
export const READING_MESSAGE = 'linguaflow:reading'
export const ADD_MESSAGE = 'linguaflow:add'
export const SET_STATUS_MESSAGE = 'linguaflow:set-status'
/** 背景服務通知其他分頁：有單字加入或切換了狀態。 */
export const VOCABULARY_SAVED_MESSAGE = 'linguaflow:vocabulary-saved'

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

  findTranscription(request: {
    readonly text: string
    readonly language: string
  }): Promise<
    ServiceOutcome<{ readonly transcription: TranscriptionData | null }>
  > {
    return ask(
      { type: TRANSCRIPTION_MESSAGE, request },
      { status: 'unreachable' },
    )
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

/** 內容腳本端：經背景服務分詞與讀音；背景服務沒有回應時視為分詞失敗。 */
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

  /** 詞與原形由背景服務的分詞器提供；沒有回應時視為分詞失敗。 */
  async tokenize(text: string): Promise<readonly Word[]> {
    const words = await ask<ReadonlyArray<{
      readonly text: string
      readonly baseForm: string
    }> | null>({ type: TOKENIZE_MESSAGE, text }, null)
    if (words === null) {
      throw new Error('分詞失敗')
    }
    return words.map((word) => new Word(word.text, word.baseForm))
  }

  async readingOf(text: string): Promise<string> {
    const reading = await ask<string | null>(
      { type: READING_MESSAGE, text },
      null,
    )
    if (reading === null) {
      throw new Error('讀音讀取失敗')
    }
    return reading
  }
}

/** 內容腳本端：經背景服務加入單字或切換狀態，並接收其他分頁的加入與切換。 */
export class BackgroundVocabularyService implements VocabularyService {
  /** 其他分頁加入或切換成功：收到服務回傳的項目。 */
  onSavedElsewhere(listener: (item: VocabularyItem) => void): void {
    chrome.runtime.onMessage.addListener((message: unknown) => {
      const request = message as {
        type?: string
        item?: VocabularyItem
      } | null
      if (
        request?.type === VOCABULARY_SAVED_MESSAGE &&
        request.item !== undefined
      ) {
        listener(request.item)
      }
      return false
    })
  }

  add(request: AddVocabularyRequest): Promise<ServiceOutcome<VocabularyItem>> {
    return ask({ type: ADD_MESSAGE, request }, { status: 'unreachable' })
  }

  setStatus(
    id: number,
    status: VocabularyStatus,
    example: StatusExample,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    return ask(
      { type: SET_STATUS_MESSAGE, id, status, example },
      { status: 'unreachable' },
    )
  }
}
