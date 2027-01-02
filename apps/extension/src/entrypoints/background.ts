import type { ServiceOutcome, VocabularyItem } from 'core'
import { createClock, createServiceEndpoint } from '#platform'
import { LinguaFlowService } from '../adapter/api/LinguaFlowService'
import {
  ADD_MESSAGE,
  EXPLAIN_MESSAGE,
  LOOKUP_MESSAGE,
  READING_MESSAGE,
  SEGMENT_MESSAGE,
  SET_STATUS_MESSAGE,
  TOKENIZE_MESSAGE,
  TRANSCRIPTION_MESSAGE,
  VOCABULARY_SAVED_MESSAGE,
} from '../adapter/messaging/backgroundService'
import {
  STUDY_MODE_MESSAGE,
  STUDY_REPORT_MESSAGE,
  STUDY_RESOLVED_MESSAGE,
  STUDY_SHADOW_RESULT_MESSAGE,
  ADD_STUDY_MESSAGE,
} from '../adapter/messaging/backgroundStudyTime'
import { COMPARE_MESSAGE } from '../adapter/messaging/backgroundComparison'
import { ADD_SHADOWING_MESSAGE } from '../adapter/messaging/backgroundShadowing'
import { RESEND_MESSAGE } from '../adapter/messaging/flushTracker'
import { ToWordsSpeller } from '../adapter/numbers/toWordsSpeller'
import { ChromeStudyTimeOutbox } from '../adapter/storage/pendingStore'
import { ChromeShadowingOutbox } from '../adapter/storage/shadowingOutbox'
import { INTERFACE_TEXTS_MESSAGE } from '../adapter/messaging/backgroundInterfaceTexts'
import { SYNC_MESSAGE } from '../adapter/messaging/backgroundSync'
import { ChromeInterfaceTextStore } from '../adapter/storage/interfaceTextStore'
import { ChromeSettingsCache } from '../adapter/storage/settingsCache'
import { KuromojiTokenizer } from '../adapter/tokenizer/kuromoji/kuromojiTokenizer'
import { syncInterfaceTexts } from '../application/syncInterfaceTexts'
import { syncSettings } from '../application/syncSettings'
import { UnsentShadowing } from '../application/UnsentShadowing'
import { UnsentStudyTime } from '../application/UnsentStudyTime'
import { AnswerComparison } from '../domain/AnswerComparison'
import { TabArbiter, type TimingMode } from '../domain/TabArbiter'

/** 定時補送暫存紀錄的鬧鐘（R-07、R-13）。 */
const RESEND_ALARM = 'linguaflow-resend'

// 背景服務：呼叫 LinguaFlow 服務、日文分詞、跟讀比對、暫存與補送、跨分頁協調（R-04、R-07、R-08、R-12）
export default defineBackground(() => {
  const api = new LinguaFlowService(createServiceEndpoint(), createClock())
  const cache = new ChromeSettingsCache()
  const interfaceTexts = new ChromeInterfaceTextStore()
  // kuromoji 組路徑時會把連續的 / 合併，完整網址的 // 會被破壞，所以給相對於插件根目錄的路徑
  const tokenizer = new KuromojiTokenizer(() => '/dict/')
  const comparison = new AnswerComparison(tokenizer, new ToWordsSpeller())

  // 學習時間與跟讀紀錄的暫存只在這裡讀寫；沒有開著的 YouTube 分頁也照常定時補送
  const studyTime = new UnsentStudyTime(new ChromeStudyTimeOutbox(), api)
  const shadowing = new UnsentShadowing(new ChromeShadowingOutbox(), api)
  const resend = async () => {
    await Promise.all([studyTime.resend(), shadowing.resend()])
  }
  void chrome.alarms.get(RESEND_ALARM).then((alarm) => {
    if (alarm === undefined) {
      void chrome.alarms.create(RESEND_ALARM, { periodInMinutes: 0.5 })
    }
  })
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === RESEND_ALARM) {
      void resend()
    }
  })
  chrome.runtime.onStartup.addListener(() => void resend())

  // 多個分頁同時符合計時條件時，同一段實際時間只計入一處（20261125-220826/UI-04「跨分頁」）
  const arbiter = new TabArbiter()
  let notified = new Map<number, TimingMode>()
  const tell = (tabId: number, message: object) => {
    void chrome.tabs.sendMessage(tabId, message).catch(() => undefined)
  }
  const publishModes = () => {
    const modes = arbiter.modes()
    for (const [tabId, mode] of modes) {
      if (notified.get(tabId) !== mode) {
        tell(tabId, { type: STUDY_MODE_MESSAGE, mode })
      }
    }
    notified = new Map(modes)
  }
  // 加入或切換成功：更新快取，並請其他已開啟影片的分頁立即重新標色（20261125-220826/UI-02「更新標色」）
  const shared = async (
    reply: ServiceOutcome<VocabularyItem>,
    senderTabId: number | undefined,
  ): Promise<ServiceOutcome<VocabularyItem>> => {
    if (reply.status === 'ok') {
      await cache.saveItem(reply.value).catch(() => undefined)
      const tabs = await chrome.tabs
        .query({ url: 'https://www.youtube.com/*' })
        .catch(() => [])
      for (const tab of tabs) {
        if (tab.id !== undefined && tab.id !== senderTabId) {
          tell(tab.id, { type: VOCABULARY_SAVED_MESSAGE, item: reply.value })
        }
      }
    }
    return reply
  }
  chrome.tabs.onRemoved.addListener((tabId) => {
    // 暫記中的分頁被關閉：暫記的時間捨棄，先暫記同一段時間的分頁改為計入
    const shadow = arbiter.shadowOf(tabId)
    if (shadow !== undefined) {
      tell(shadow, { type: STUDY_SHADOW_RESULT_MESSAGE, counted: false })
    }
    arbiter.remove(tabId)
    publishModes()
  })

  chrome.runtime.onMessage.addListener(
    (message: unknown, sender, sendResponse) => {
      const request = message as {
        type?: string
        request?: never
        text?: string
        example?: never
        id?: number
        status?: never
        record?: never
        originals?: string[]
        heardText?: string
        language?: string
        eligible?: boolean
        pending?: boolean
        started?: boolean
        counted?: boolean
      } | null
      const tabId = sender.tab?.id
      switch (request?.type) {
        case STUDY_REPORT_MESSAGE:
          if (tabId !== undefined) {
            arbiter.report(tabId, {
              eligible: request.eligible === true,
              pending: request.pending === true,
              started: request.started === true,
            })
            publishModes()
          }
          return false
        case STUDY_RESOLVED_MESSAGE: {
          const shadow =
            tabId === undefined ? undefined : arbiter.resolvedBy(tabId)
          if (shadow !== undefined) {
            tell(shadow, {
              type: STUDY_SHADOW_RESULT_MESSAGE,
              counted: request.counted === true,
            })
          }
          return false
        }
        case SYNC_MESSAGE:
          void syncSettings(api, cache).then(sendResponse)
          return true
        case INTERFACE_TEXTS_MESSAGE:
          void syncInterfaceTexts(api, interfaceTexts)
            .then((texts) => sendResponse(texts?.toContent() ?? null))
            .catch(() => sendResponse(null))
          return true
        case LOOKUP_MESSAGE:
          void api.lookUpDictionary(request.request as never).then(sendResponse)
          return true
        case TRANSCRIPTION_MESSAGE:
          void api
            .findTranscription(request.request as never)
            .then(sendResponse)
          return true
        case EXPLAIN_MESSAGE:
          void api.explain(request.request as never).then(sendResponse)
          return true
        case ADD_MESSAGE:
          void api
            .addVocabulary(request.request as never)
            .then((reply) => shared(reply, tabId))
            .then(sendResponse)
          return true
        case SET_STATUS_MESSAGE:
          void api
            .setVocabularyStatus(
              Number(request.id),
              request.status as never,
              request.example as never,
            )
            .then((reply) => shared(reply, tabId))
            .then(sendResponse)
          return true
        case ADD_STUDY_MESSAGE:
          void studyTime.add(request.record as never).then(sendResponse)
          return true
        case ADD_SHADOWING_MESSAGE:
          void shadowing
            .add(request.record as never)
            .then(() => shadowing.resend())
            .then(sendResponse)
          return true
        case RESEND_MESSAGE:
          void resend().then(sendResponse)
          return true
        case COMPARE_MESSAGE:
          void comparison
            .unrecognizedWords(
              request.originals ?? [],
              String(request.heardText),
              String(request.language),
            )
            .then(sendResponse)
            .catch(() => sendResponse(null))
          return true
        case SEGMENT_MESSAGE:
          void tokenizer
            .segment(String(request.text))
            .then(sendResponse)
            .catch(() => sendResponse(null))
          return true
        case TOKENIZE_MESSAGE:
          void tokenizer
            .tokenize(String(request.text))
            .then((words) =>
              sendResponse(
                words.map((word) => ({
                  text: word.getText(),
                  baseForm: word.getBaseForm(),
                })),
              ),
            )
            .catch(() => sendResponse(null))
          return true
        case READING_MESSAGE:
          void tokenizer
            .readingOf(String(request.text))
            .then(sendResponse)
            .catch(() => sendResponse(null))
          return true
        default:
          return false
      }
    },
  )
})
