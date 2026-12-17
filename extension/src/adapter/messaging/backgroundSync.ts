import type {
  SettingsResult,
  SettingsSync,
} from '../../application/port/SettingsStore'

/** 內容腳本與背景服務之間取得設定的訊息類型。 */
export const SYNC_MESSAGE = 'linguaflow:sync'

/** 內容腳本端：請背景服務取得設定與單字庫；請求由背景服務發出，不受 YouTube 頁面的 CORS 與 CSP 影響（R-14）。 */
export class BackgroundSettingsSync implements SettingsSync {
  async sync(): Promise<SettingsResult> {
    const result = (await chrome.runtime.sendMessage({
      type: SYNC_MESSAGE,
    })) as SettingsResult | undefined
    return result ?? { status: 'unreachable' }
  }
}
