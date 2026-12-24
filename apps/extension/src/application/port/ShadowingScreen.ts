import type { RecordingStatus } from '../../domain/RecordingStatus'
import type { SelfCheckReason } from '../../domain/SelfCheckReason'
import type { ShadowingAction } from '../../domain/ShadowingAction'
import type {
  ConditionDetail,
  ShadowingCondition,
} from '../../domain/ShadowingCondition'
import type { ShadowingResult } from '../../domain/ShadowingResult'
import type { TranslationStatus } from '../../domain/TranslationStatus'

/** 供讀螢幕軟體讀出的跟讀狀況（20261221-205519/NFR-010）。 */
export type ShadowingAnnouncement =
  | {
      readonly kind:
        | 'stopped'
        | 'answerShown'
        | 'recordingStarted'
        | 'recordingStopped'
        | 'recordingTimeUp'
    }
  /** 比對完成：沒辨識到的詞數。 */
  | { readonly kind: 'compared'; readonly missed: number }
  | {
      readonly kind: 'selfCheck' | 'recordingInterrupted'
      readonly reason: SelfCheckReason
      /** 原因文字中提到的語言。 */
      readonly language: string
    }

/** 影片頁的跟讀畫面：控制列的跟讀按鈕、字幕位置的提示、按鈕與結果、錄音指示。插件的 PluginUi 實作。 */
export interface ShadowingScreen {
  showShadowingSwitch(enabled: boolean): void
  /** 使用條件都成立（或跟讀已開啟）：沒有不能使用的原因。 */
  showShadowingAvailable(): void
  /** 跟讀關閉且不能使用：說明不成立的條件。 */
  showShadowingUnavailable(
    condition: ShadowingCondition,
    detail: ConditionDetail,
  ): void
  /** 跟讀開著但條件不成立而暫停作用。 */
  showShadowingSuspended(
    condition: ShadowingCondition,
    detail: ConditionDetail,
  ): void
  showShadowingPrompt(): void
  showShadowingActions(
    available: readonly ShadowingAction[],
    recordingStatus: RecordingStatus,
    answerShown: boolean,
  ): void
  showShadowingResult(result: ShadowingResult): void
  hideShadowingResult(): void
  /** 收起提示、按鈕、結果、說明與暫停作用的提示。 */
  hideShadowing(): void
  showRecordingTime(seconds: number): void
  hideRecordingTime(): void
  showNothingHeard(): void
  showSelfCheckReason(reason: SelfCheckReason, language: string): void
  showTranslationStatus(
    status: TranslationStatus,
    sourceLanguage: string,
    nativeLanguage: string | null,
  ): void
  announceShadowing(announcement: ShadowingAnnouncement): void
}
