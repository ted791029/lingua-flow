import { createServiceEndpoint } from '#platform'
import { ApiClient } from '../adapter/api/apiClient'
import {
  ADD_MESSAGE,
  EXPLAIN_MESSAGE,
  LOOKUP_MESSAGE,
  SEGMENT_MESSAGE,
  SET_STATUS_MESSAGE,
} from '../adapter/messaging/backgroundService'
import { SUBMIT_STUDY_MESSAGE } from '../adapter/messaging/backgroundStudyTime'
import { SYNC_MESSAGE } from '../adapter/messaging/backgroundSync'
import { ChromeSettingsCache } from '../adapter/storage/settingsCache'
import { KuromojiTokenizer } from '../adapter/tokenizer/kuromoji/kuromojiTokenizer'
import { syncSettings } from '../application/syncSettings'

// 背景服務：呼叫 LinguaFlow 服務、日文分詞、暫存與跨分頁協調（R-08、R-12）
export default defineBackground(() => {
  const api = new ApiClient(createServiceEndpoint())
  const cache = new ChromeSettingsCache()
  // kuromoji 組路徑時會把連續的 / 合併，完整網址的 // 會被破壞，所以給相對於插件根目錄的路徑
  const tokenizer = new KuromojiTokenizer(() => '/dict/')

  chrome.runtime.onMessage.addListener(
    (message: unknown, _sender, sendResponse) => {
      const request = message as {
        type?: string
        request?: never
        text?: string
        id?: number
        status?: never
        records?: never
      } | null
      switch (request?.type) {
        case SYNC_MESSAGE:
          void syncSettings(api, cache).then(sendResponse)
          return true
        case LOOKUP_MESSAGE:
          void api.lookUpDictionary(request.request as never).then(sendResponse)
          return true
        case EXPLAIN_MESSAGE:
          void api.explain(request.request as never).then(sendResponse)
          return true
        case ADD_MESSAGE:
          void api.addVocabulary(request.request as never).then(sendResponse)
          return true
        case SET_STATUS_MESSAGE:
          void api
            .setVocabularyStatus(Number(request.id), request.status as never)
            .then(sendResponse)
          return true
        case SUBMIT_STUDY_MESSAGE:
          void api.submitStudyTime(request.records as never).then(sendResponse)
          return true
        case SEGMENT_MESSAGE:
          void tokenizer
            .segment(String(request.text))
            .then(sendResponse)
            .catch(() => sendResponse(null))
          return true
        default:
          return false
      }
    },
  )
})
