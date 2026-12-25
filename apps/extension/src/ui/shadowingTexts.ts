import type { InterfaceTextCode, InterfaceTexts, Phrase } from 'core'
import type { ShadowingAnnouncement } from '../application/port/ShadowingScreen'
import { SelfCheckReason } from '../domain/SelfCheckReason'
import type { UnmetCondition } from '../domain/ShadowingCondition'
import { TranslationStatus } from '../domain/TranslationStatus'
import {
  NO_NATIVE_NOTICE,
  notice,
  phraseWithLanguages,
  PREPARING_NOTICE,
  unsupportedNotice,
  type Notice,
} from './texts'

/** 不能使用、暫停作用或改成自己核對的原因，與可以怎麼做。 */
export interface Explained {
  readonly reason: Phrase
  readonly howTo: Phrase
}

type CodePair = readonly [reason: InterfaceTextCode, howTo: InterfaceTextCode]

/** 使用條件的原因與可以怎麼做（20261225-153802/UI-04「條件的原因」）。 */
const CONDITIONS: Readonly<Record<UnmetCondition['detail'], CodePair>> = {
  pluginOff: [
    'extension.shadowing.condition.pluginOff',
    'extension.shadowing.condition.pluginOffHowTo',
  ],
  captionsOff: [
    'extension.shadowing.condition.captionsOff',
    'extension.notice.captionsOffDetail',
  ],
  captionsLoading: [
    'extension.shadowing.condition.captionsLoading',
    'extension.shadowing.condition.waitHowTo',
  ],
  noContent: [
    'extension.shadowing.condition.noContent',
    'extension.notice.noContentDetail',
  ],
  noSettings: [
    'extension.shadowing.condition.noSettings',
    'extension.settingsUnavailableDetail',
  ],
  noLearningLanguage: [
    'extension.shadowing.condition.noLearning',
    'extension.shadowing.condition.noLearningHowTo',
  ],
  captionLanguage: [
    'extension.shadowing.condition.captionLanguage',
    'extension.shadowing.condition.captionLanguageHowTo',
  ],
  autoTranslated: [
    'extension.shadowing.condition.autoTranslated',
    'extension.shadowing.condition.autoTranslatedHowTo',
  ],
  audioPending: [
    'extension.shadowing.condition.audioPending',
    'extension.shadowing.condition.waitHowTo',
  ],
  audioMismatch: [
    'extension.shadowing.condition.audioMismatch',
    'extension.shadowing.condition.audioMismatchHowTo',
  ],
  audioUnknown: [
    'extension.shadowing.condition.audioUnknown',
    'extension.shadowing.condition.audioUnknownHowTo',
  ],
  autoDubbed: [
    'extension.shadowing.condition.autoDubbed',
    'extension.shadowing.condition.autoDubbedHowTo',
  ],
}

/** 改成自己核對的原因；使用者自己沒有錄音時沒有說明。 */
const SELF_CHECKS: Readonly<
  Record<Exclude<SelfCheckReason, SelfCheckReason.NOT_RECORDED>, CodePair>
> = {
  [SelfCheckReason.NO_PERMISSION]: [
    'extension.shadowing.selfCheck.noPermission',
    'extension.shadowing.selfCheck.noPermissionHowTo',
  ],
  [SelfCheckReason.NO_MICROPHONE]: [
    'extension.shadowing.selfCheck.noMicrophone',
    'extension.shadowing.selfCheck.noMicrophoneHowTo',
  ],
  [SelfCheckReason.RECOGNIZER_UNREACHABLE]: [
    'extension.shadowing.selfCheck.unreachable',
    'extension.shadowing.selfCheck.unreachableHowTo',
  ],
  [SelfCheckReason.LANGUAGE_UNSUPPORTED]: [
    'extension.shadowing.selfCheck.unsupported',
    'extension.shadowing.selfCheck.unsupportedHowTo',
  ],
}

function explained(
  texts: InterfaceTexts,
  [reason, howTo]: CodePair,
  language: string | null,
): Explained {
  const languages: Readonly<Record<string, string>> =
    language === null ? {} : { language }
  return {
    reason: phraseWithLanguages(texts, reason, languages),
    howTo: phraseWithLanguages(texts, howTo, languages),
  }
}

export function conditionText(
  texts: InterfaceTexts,
  condition: UnmetCondition,
): Explained {
  return explained(
    texts,
    CONDITIONS[condition.detail],
    condition.learningLanguage,
  )
}

/** 改成自己核對的說明；沒有錄音而自己核對時為 null。 */
export function selfCheckText(
  texts: InterfaceTexts,
  reason: SelfCheckReason,
  language: string,
): Explained | null {
  return reason === SelfCheckReason.NOT_RECORDED
    ? null
    : explained(texts, SELF_CHECKS[reason], language)
}

/** 翻譯還不能顯示時的提示，文字沿用雙語字幕的翻譯提示；翻譯好了時為 null。 */
export function translationStatusText(
  texts: InterfaceTexts,
  status: TranslationStatus,
  sourceLanguage: string,
  nativeLanguage: string | null,
): Notice | null {
  switch (status) {
    case TranslationStatus.PREPARING:
      return PREPARING_NOTICE
    case TranslationStatus.UNSUPPORTED:
      return unsupportedNotice(texts, sourceLanguage, nativeLanguage ?? '')
    case TranslationStatus.FAILED:
      return notice(
        'extension.subtitle.failed',
        'extension.shadowing.translationFailedDetail',
      )
    case TranslationStatus.NATIVE_LANGUAGE_UNSET:
      return NO_NATIVE_NOTICE
    case TranslationStatus.READY:
      return null
  }
}

/** 供讀螢幕軟體讀出的一段文字。 */
export function announcementText(
  texts: InterfaceTexts,
  announcement: ShadowingAnnouncement,
): string {
  switch (announcement.kind) {
    case 'compared':
      return announcement.missed === 0
        ? texts.display('extension.shadowing.announce.allRecognized')
        : texts.display('extension.shadowing.announce.missed', {
            count: announcement.missed,
          })
    case 'selfCheck':
    case 'recordingInterrupted': {
      const text = selfCheckText(
        texts,
        announcement.reason,
        announcement.language,
      )
      return texts.display(
        `extension.shadowing.announce.${announcement.kind}`,
        {
          reason:
            text === null
              ? ''
              : texts.display(text.reason.code, text.reason.values),
        },
      )
    }
    default:
      return texts.display(`extension.shadowing.announce.${announcement.kind}`)
  }
}

/** 已錄時間「{分}:{秒，兩位數}」。 */
export function recordingTimeText(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
