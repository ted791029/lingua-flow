import type { VocabularyItem } from 'core'
import type {
  SettingsData,
  SettingsResult,
  SettingsStore,
} from './port/SettingsStore'

/** 呼叫 LinguaFlow 服務的結果：成功、無法連線或服務發生錯誤。 */
export type ServiceReply<T> =
  | { readonly status: 'ok'; readonly value: T }
  | { readonly status: 'unreachable' | 'error' }

/** 服務 API 的 port（背景服務使用）。 */
export interface SettingsApi {
  getSettings(): Promise<ServiceReply<SettingsData>>
  /** 當前學習語言的整份單字庫（契約的 VocabularyList）。 */
  getAllVocabulary(): Promise<
    ServiceReply<{ readonly items: readonly VocabularyItem[] }>
  >
}

/**
 * 載入影片頁、換影片與打開開關時一次取得設定與當前學習語言的整份單字庫，存入快取；
 * 無法連線時使用上次的內容（R-14）。尚未選擇學習語言時只取得設定、不取得單字庫（FR-064）。
 */
export async function syncSettings(
  api: SettingsApi,
  store: SettingsStore,
): Promise<SettingsResult> {
  const reply = await api.getSettings()
  if (reply.status !== 'ok') {
    const cached = await store.load()
    return cached === undefined
      ? { status: reply.status }
      : { status: reply.status, ...cached }
  }
  const settings = reply.value
  let vocabulary: readonly VocabularyItem[] = []
  if (settings.learningLanguage !== null) {
    const vocabularyReply = await api.getAllVocabulary()
    // 單字庫取得失敗時不影響設定，沿用上次快取的單字庫
    vocabulary =
      vocabularyReply.status === 'ok'
        ? vocabularyReply.value.items
        : ((await store.load())?.vocabulary ?? [])
  }
  await store.save(settings, vocabulary)
  return { status: 'ok', settings, vocabulary }
}
