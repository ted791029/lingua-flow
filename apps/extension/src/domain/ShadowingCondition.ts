import { Language } from 'core'
import type { AudioTrack } from './AudioTrack'
import type { SubtitleTrack } from './SubtitleTrack'

/** 跟讀的使用條件，依序判定；同時有好幾個不成立時只說明最前面的一個（20261221-205519/UI-01「使用的條件」）。 */
export enum ShadowingCondition {
  PLUGIN_SWITCH_ON = 'PLUGIN_SWITCH_ON',
  SUBTITLE_SHOWN = 'SUBTITLE_SHOWN',
  SUBTITLE_IN_LEARNING_LANGUAGE = 'SUBTITLE_IN_LEARNING_LANGUAGE',
  SUBTITLE_NOT_AUTO_TRANSLATED = 'SUBTITLE_NOT_AUTO_TRANSLATED',
  AUDIO_MATCHES_SUBTITLE = 'AUDIO_MATCHES_SUBTITLE',
  AUDIO_NOT_AUTO_DUBBED = 'AUDIO_NOT_AUTO_DUBBED',
}

/** 不成立的細項，決定畫面上的原因與可以怎麼做。 */
export type ShadowingConditionDetail =
  | 'pluginOff'
  | 'captionsOff'
  | 'captionsLoading'
  | 'noContent'
  | 'noSettings'
  | 'noLearningLanguage'
  | 'captionLanguage'
  | 'autoTranslated'
  | 'audioPending'
  | 'audioMismatch'
  | 'audioUnknown'
  | 'autoDubbed'

/** 不成立的條件要說明的內容。 */
export interface ConditionDetail {
  readonly detail: ShadowingConditionDetail
  /** 原因文字中提到的當前學習語言。 */
  readonly learningLanguage: string | null
}

export interface UnmetCondition extends ConditionDetail {
  readonly condition: ShadowingCondition
}

/** 判定使用條件需要的現況。 */
export interface ShadowingFacts {
  readonly switchOn: boolean
  readonly captionsOn: boolean
  /** 目前的字幕軌；沒有打開字幕或還沒取得內容時為 null。 */
  readonly subtitle: SubtitleTrack | null
  /** 字幕已打開 5 秒仍沒有取得內容。 */
  readonly noContentElapsed: boolean
  readonly settings: 'loading' | 'ready' | 'none'
  readonly learningLanguage: string | null
  readonly audio: AudioTrack | null
  /** 音軌語言還在判讀中。 */
  readonly audioPending: boolean
}

/** 最前面一個不成立的條件；全部成立時為 null。 */
export function unmetShadowingCondition(
  facts: ShadowingFacts,
): UnmetCondition | null {
  const unmet = (
    condition: ShadowingCondition,
    detail: ShadowingConditionDetail,
  ): UnmetCondition => ({
    condition,
    detail,
    learningLanguage: facts.learningLanguage,
  })
  if (!facts.switchOn) {
    return unmet(ShadowingCondition.PLUGIN_SWITCH_ON, 'pluginOff')
  }
  if (!facts.captionsOn) {
    return unmet(ShadowingCondition.SUBTITLE_SHOWN, 'captionsOff')
  }
  const { subtitle: track } = facts
  if (track === null || !track.hasContent()) {
    return unmet(
      ShadowingCondition.SUBTITLE_SHOWN,
      facts.noContentElapsed ? 'noContent' : 'captionsLoading',
    )
  }
  const inLearning = ShadowingCondition.SUBTITLE_IN_LEARNING_LANGUAGE
  if (facts.settings === 'loading') {
    return unmet(inLearning, 'captionsLoading')
  }
  if (facts.settings === 'none') {
    return unmet(inLearning, 'noSettings')
  }
  if (facts.learningLanguage === null) {
    return unmet(inLearning, 'noLearningLanguage')
  }
  const subtitle = new Language(track.getLanguage())
  if (!subtitle.isSameAs(new Language(facts.learningLanguage))) {
    return unmet(inLearning, 'captionLanguage')
  }
  if (track.isAutoTranslated()) {
    return unmet(
      ShadowingCondition.SUBTITLE_NOT_AUTO_TRANSLATED,
      'autoTranslated',
    )
  }
  const audioMatches = ShadowingCondition.AUDIO_MATCHES_SUBTITLE
  if (facts.audioPending) {
    return unmet(audioMatches, 'audioPending')
  }
  if (facts.audio === null) {
    return unmet(audioMatches, 'audioUnknown')
  }
  if (!facts.audio.getLanguage().isSameAs(subtitle)) {
    return unmet(audioMatches, 'audioMismatch')
  }
  return facts.audio.isAutoDubbed()
    ? unmet(ShadowingCondition.AUDIO_NOT_AUTO_DUBBED, 'autoDubbed')
    : null
}
