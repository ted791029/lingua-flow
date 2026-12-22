// 跟讀的介面文字（20261221-205519 的 UI 契約 UI-01、UI-04、UI-05）。

import type { ShadowingAnnouncement } from '../application/port/ShadowingScreen'
import { SelfCheckReason } from '../domain/SelfCheckReason'
import type { UnmetCondition } from '../domain/ShadowingCondition'
import { TranslationStatus } from '../domain/TranslationStatus'
import { languageName, strings } from './strings'

export const shadowingStrings = {
  groupName: 'LinguaFlow',
  switchName: 'LinguaFlow 跟讀',
  turnOn: '打開 LinguaFlow 跟讀',
  turnOff: '關閉 LinguaFlow 跟讀',
  unavailablePrefix: 'LinguaFlow 跟讀不能使用：',
  noticeTitle: '跟讀暫停中',
  noticeSuffix: '條件恢復後會從這一句繼續，也可以按控制列上的跟讀圖示關閉。',
  boxName: 'LinguaFlow 跟讀',
  prompt: '試著憑記憶回想、複誦這句，再按下「對答案」',
  actionsName: '跟讀的按鈕',
  replay: '重播',
  startRecording: '開始錄音',
  stopRecording: '停止錄音',
  recordAgain: '重新錄音',
  check: '對答案',
  merge: '合併下一句',
  skip: '跳過這句',
  next: '下一句',
  missed: '沒辨識到',
  missedSuffix: '（沒辨識到）',
  heardLabel: '聽到的內容：',
  heardLoading: '正在辨識…',
  noSoundTitle: '沒有聽到聲音',
  noSoundDetail: '請靠近麥克風再按「重新錄音」，或直接按「對答案」看原文。',
  selfCheckPrefix: '改成自己核對：',
  recordingPrefix: '錄音中，已錄',
} as const

type ConditionText = readonly [reason: string, howTo: string]

/** 不能使用或暫停作用的原因與可以怎麼做（UI-01「使用的條件」）。 */
export function conditionText(condition: UnmetCondition): ConditionText {
  const learning =
    condition.learningLanguage === null
      ? ''
      : languageName(condition.learningLanguage)
  switch (condition.detail) {
    case 'pluginOff':
      return ['LinguaFlow 插件是關閉的', '先打開 LinguaFlow 插件。']
    case 'captionsOff':
      return ['YouTube 字幕沒有打開', '在播放器的控制列按下字幕按鈕。']
    case 'captionsLoading':
      return ['正在讀取字幕', '請稍候。']
    case 'noContent':
      return ['這部影片目前沒有字幕內容', '可以切換字幕的語言，或換一部影片。']
    case 'noSettings':
      return [
        '無法讀取設定',
        '請在這台電腦啟動 LinguaFlow 服務，再重新整理這一頁。',
      ]
    case 'noLearningLanguage':
      return ['還沒有選擇學習語言', '請先到網站選擇學習語言。']
    case 'captionLanguage':
      return [
        '字幕不是目前的學習語言',
        `把 YouTube 字幕切換為${learning}，或到網站切換學習語言。`,
      ]
    case 'autoTranslated':
      return [
        '字幕是 YouTube 自動翻譯的',
        `改選不是自動翻譯的${learning}字幕。`,
      ]
    case 'audioPending':
      return ['正在確認音軌的語言', '請稍候。']
    case 'audioMismatch':
      return ['音軌不是目前的學習語言', `把影片的音軌切換為${learning}。`]
    case 'audioUnknown':
      return ['讀不到音軌的語言', '這部影片目前不能跟讀，可以換一部影片。']
    case 'autoDubbed':
      return ['音軌是 YouTube 自動配音', '把影片的音軌切換為原音。']
  }
}

/** 改成自己核對的原因與可以怎麼做（UI-04「自己核對」）；使用者自己沒有錄音時沒有說明。 */
export function selfCheckText(
  reason: SelfCheckReason,
  language: string,
): ConditionText {
  switch (reason) {
    case SelfCheckReason.NO_PERMISSION:
      return [
        '沒有麥克風權限',
        '在網址列左側的網站設定允許使用麥克風，再按錄音按鈕重試。',
      ]
    case SelfCheckReason.NO_MICROPHONE:
      return ['沒有麥克風', '接上麥克風後，再按錄音按鈕重試。']
    case SelfCheckReason.RECOGNIZER_UNREACHABLE:
      return ['連不上語音辨識服務', '確認網路連線後，再按錄音按鈕重試。']
    case SelfCheckReason.LANGUAGE_UNSUPPORTED:
      return [
        `語音辨識不支援${languageName(language)}`,
        '可以照樣對照原文與翻譯練習。',
      ]
    case SelfCheckReason.NOT_RECORDED:
      return ['', '']
  }
}

/** 翻譯還不能顯示時的標題與說明，文字沿用雙語字幕的翻譯提示。 */
export function translationStatusText(
  status: TranslationStatus,
  sourceLanguage: string,
  nativeLanguage: string | null,
): ConditionText {
  switch (status) {
    case TranslationStatus.PREPARING:
      return [strings.preparingTitle, strings.preparingDetail]
    case TranslationStatus.UNSUPPORTED:
      return [
        strings.unavailableTitle,
        strings.unavailableDetail(
          languageName(sourceLanguage),
          languageName(nativeLanguage ?? ''),
        ),
      ]
    case TranslationStatus.FAILED:
      return [strings.failedTitle, '下次對答案時會再試一次。']
    case TranslationStatus.NATIVE_LANGUAGE_UNSET:
      return [strings.noNativeTitle, strings.noNativeDetail]
    case TranslationStatus.READY:
      return ['', '']
  }
}

export function announcementText(announcement: ShadowingAnnouncement): string {
  switch (announcement.kind) {
    case 'stopped':
      return `已停下。${shadowingStrings.prompt}`
    case 'answerShown':
      return '已顯示答案'
    case 'recordingStarted':
      return '開始錄音'
    case 'recordingStopped':
      return '已停止錄音'
    case 'recordingTimeUp':
      return '錄滿 60 秒，已停止錄音'
    case 'compared':
      return announcement.missed === 0
        ? '已比對聽到的內容，每個字都有辨識到'
        : `已比對聽到的內容，沒辨識到 ${announcement.missed} 個字`
    case 'selfCheck':
      return `${shadowingStrings.selfCheckPrefix}${selfCheckText(announcement.reason, announcement.language)[0]}`
    case 'recordingInterrupted':
      return `已停止錄音：${selfCheckText(announcement.reason, announcement.language)[0]}`
  }
}

/** 已錄時間「{分}:{秒，兩位數}」。 */
export function recordingTimeText(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
