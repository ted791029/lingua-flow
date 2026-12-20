import type {
  AiExplainer,
  AiExplanationRequest,
  DictionaryLookup,
  DictionaryLookupRequest,
  DictionaryResult,
  ServiceOutcome,
} from 'core'
import { vocabularyApi, type ApiReply } from './vocabularyApi'

function outcomeOf<T>(reply: ApiReply<T>): ServiceOutcome<T> {
  return reply.status === 'ok'
    ? reply
    : { status: 'error', message: reply.reason }
}

/** 查詢單字庫中一筆內容的辭典解釋：服務以該筆加入時記下的原形查詢，所以以它的編號而不是文字查。 */
export class EntryDictionaryLookup implements DictionaryLookup {
  constructor(private readonly entryId: number) {}

  async lookUp(
    request: DictionaryLookupRequest,
  ): Promise<ServiceOutcome<DictionaryResult>> {
    return outcomeOf(
      await vocabularyApi.dictionary(this.entryId, request.nativeLanguage),
    )
  }
}

/** 經服務請 AI 依例句解釋。 */
export class ServiceAiExplainer implements AiExplainer {
  async explain(
    request: AiExplanationRequest,
  ): Promise<ServiceOutcome<{ readonly explanation: string }>> {
    return outcomeOf(await vocabularyApi.explain(request))
  }
}
