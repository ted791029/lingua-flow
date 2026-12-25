// 插件的介面文字集中在這裡（20261125-220826/UI-01、UI-02）。

export const strings = {
  switchName: 'LinguaFlow 插件',
  switchLabel: 'LF',
  settingsButtonName: 'LinguaFlow 設定',
  settingsTitle: 'LinguaFlow 設定',
  showTranslationLabel: '顯示字幕翻譯',
  quickSwitchLabel: '快速切換',
  switchKeys: [
    { key: 'A', name: '上一句' },
    { key: 'S', name: '重播本句' },
    { key: 'D', name: '下一句' },
  ],
  shadowingKeys: '跟讀時，S 是跳過這句或下一句，A、D 沒有作用',
  noiseLabel: '背景噪音',
  noiseError: '無法播放背景噪音',
  noiseRetry: '重試',
  noiseRetryName: '重試播放背景噪音',
  noiseTypeLabel: '種類',
  noiseTypes: {
    white: '白噪音',
    cafe: '咖啡廳人聲',
    street: '街道',
    rain: '雨聲',
  },
  noiseVolumeLabel: '噪音音量',
  switchHints: {
    previous: '上一句',
    replay: '重播本句',
    next: '下一句',
    alreadyFirst: '已經是第一句',
    alreadyLast: '已經是最後一句',
    notReached: '還沒播到第一句',
    noSentences: '沒有可以切換的句子',
  },
  switchTitleOff: '打開 LinguaFlow 插件',
  switchTitleOn: '關閉 LinguaFlow 插件',
  serviceUnreachableTitle: 'LinguaFlow 服務未啟動',
  serviceUnreachableDetail:
    '目前不能查詢辭典、請 AI 解釋、加入單字；字幕與翻譯照常。請在這台電腦啟動 LinguaFlow 服務，再重新打開開關。',
  serviceErrorTitle: 'LinguaFlow 服務發生錯誤',
  serviceErrorDetail:
    '目前可能不能查詢辭典、請 AI 解釋、加入單字；字幕與翻譯照常。請稍後重新打開開關。',
  serviceNoticeCloseName: '關閉提示',
  captionsOffTitle: '請開啟 YouTube 字幕',
  captionsOffDetail: '在播放器的控制列按下字幕按鈕。',
  noContentTitle: '這部影片目前沒有字幕內容',
  noContentDetail: '可以切換字幕的語言，或換一部影片。',
  preparingTitle: '正在準備翻譯',
  preparingDetail: '第一次翻譯這個語言需要一點時間，準備好後會自動顯示。',
  awaitingGestureDetail: '請在頁面上按一下，讓瀏覽器開始翻譯。',
  unavailableTitle: '無法翻譯這個語言',
  unavailableDetail: (source: string, native: string) =>
    `瀏覽器不能把${source}翻成${native}，可以切換 YouTube 字幕的語言。`,
  failedTitle: '翻譯失敗',
  failedDetail: '下次播放到這一句時會再試一次。',
  noNativeTitle: '請到網站設定母語',
  noNativeDetail: '設定後重新整理這一頁，就會顯示翻譯。',
  noSettingsTitle: '無法讀取設定',
  noSettingsDetail: '請在這台電腦啟動 LinguaFlow 服務，再重新整理這一頁。',
  panelName: '解釋',
  panelAnnouncement: (selected: string) => `已開啟${selected}的解釋`,
  panelCloseName: '關閉解釋',
  lookupLoading: '查詢中…',
  lemmaLabel: '原形：',
  dictionaryTitle: '辭典解釋',
  dictionaryMissing: '辭典沒有收錄',
  translationLoading: '正在翻譯…',
  translationLabel: '機器翻譯，僅供參考',
  translationErrorTitle: '無法翻譯這個內容',
  translationErrorDetail: '可以請 AI 解釋。',
  lookupErrorTitle: '查詢失敗',
  lookupUnreachable:
    '無法連線到 LinguaFlow 服務。請確認這台電腦的 LinguaFlow 服務已啟動，再按「重試」。',
  lookupServiceError: 'LinguaFlow 服務發生錯誤。請稍後再按「重試」。',
  entryDeleted: '這筆內容已從單字庫刪除，請重新整理頁面。',
  languageNoLongerLearning: (language: string) =>
    `${language}已不是學習語言，請重新整理頁面。`,
  retry: '重試',
  retryLookupName: '重試查詢',
  panelNoNativeTitle: '請到網站設定母語',
  panelNoNativeDetail: '設定後重新整理這一頁，就能查看解釋。',
  openSettings: '開啟設定',
  settingsUrl: 'http://127.0.0.1:8080/settings',
  aiRequest: '請 AI 解釋',
  aiLoading: 'AI 解釋中…',
  aiTitle: 'AI 解釋',
  aiErrorTitle: 'AI 解釋失敗',
  aiErrorDetail: 'AI 沒有回應或暫時無法使用，請按「重試」再試一次。',
  retryAiName: '重試 AI 解釋',
  addMemorizing: '記憶中',
  addMastered: '已熟練',
  addName: (status: string) => `以${status}加入`,
  switchStatusName: (status: string) => `切換為${status}`,
  currentStatusName: (status: string) => `${status}（目前的狀態）`,
  panelContentName: '原句與解釋',
  panelAllName: '解釋的內容',
  saveTranslationLabel: '將存為：',
  vocabularyStatusLabel: '單字庫：',
  saving: '儲存中…',
  /** 完成加入或切換後的播報，供讀螢幕軟體讀出（NFR-013）。 */
  saveCompletion: {
    added: (status: string) => `已加入單字庫，狀態：${status}`,
    alreadyAdded: (status: string) => `已在單字庫，狀態：${status}`,
    switched: (status: string) => `已切換為${status}`,
  },
  addFailedTitle: '加入失敗',
  switchFailedTitle: '更新失敗',
  retryAddName: '重試加入',
  retrySwitchName: '重試切換',
  reasonNotLearning: (language: string) => `${language}不是學習語言`,
  reasonNoLearning: '請先到網站選擇學習語言',
  reasonAutoTranslated: '自動翻譯的字幕不能加入單字',
  reasonNoSettings: '無法讀取設定',
} as const

/** 瀏覽器的名稱與網站語言清單不同的語言。 */
const NAME_OVERRIDES: ReadonlyMap<string, string> = new Map([
  ['kn', '卡納達文'],
])

const languageNames = new Intl.DisplayNames(['zh-Hant'], { type: 'language' })

/** 語言標籤的繁體中文名稱，查不到時回傳標籤本身。 */
export function languageName(tag: string): string {
  try {
    return NAME_OVERRIDES.get(tag) ?? languageNames.of(tag) ?? tag
  } catch {
    return tag
  }
}

/** 單字庫狀態的繁體中文名稱。 */
export function statusName(status: 'memorizing' | 'mastered'): string {
  return status === 'memorizing' ? '記憶中' : '已熟練'
}
