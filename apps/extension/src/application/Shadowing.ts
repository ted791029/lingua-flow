import {
  Language,
  type ExplanationView,
  type ShadowingStatus,
  type Word,
} from 'core'
import type { CharRange } from '../domain/AnswerComparer'
import type { AudioTrack } from '../domain/AudioTrack'
import type { DisplaySentence } from '../domain/DisplaySentence'
import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import { RecordingStatus } from '../domain/RecordingStatus'
import { SelfCheckReason } from '../domain/SelfCheckReason'
import { ShadowingAction } from '../domain/ShadowingAction'
import {
  ShadowingCondition,
  unmetShadowingCondition,
  type ShadowingFacts,
  type UnmetCondition,
} from '../domain/ShadowingCondition'
import type { ShadowingCounter } from '../domain/ShadowingCounter'
import {
  ShadowingResult,
  type ResultTranslation,
} from '../domain/ShadowingResult'
import {
  groupForShadowing,
  ShadowingSentence,
} from '../domain/ShadowingSentence'
import type { SubtitleTrack } from '../domain/SubtitleTrack'
import type { TextSegment } from '../domain/textSegment'
import { TranslationStatus } from '../domain/TranslationStatus'
import { Recording } from './Recording'
import type { AnswerComparer } from './port/AnswerComparer'
import type { CaptionFeed } from './port/CaptionFeed'
import type { CancelTimer, Clock } from './port/Clock'
import type { LanguagePreference } from './port/LanguagePreference'
import type { Microphone } from './port/Microphone'
import type { Playback } from './port/Playback'
import type { ShadowingScreen } from './port/ShadowingScreen'
import type { ShadowingSwitch } from './port/ShadowingSwitch'
import type {
  RecognitionFailure,
  RecognitionListener,
  SpeechRecognizer,
} from './port/SpeechRecognizer'

/** 按「停止錄音」或「對答案」後等辨識最後結果與比對的上限（毫秒）。 */
const RESULT_DEADLINE_MS = 2000
/** 一段辨識短於這個時間視為立刻結束；連續這麼多次當作連不上辨識服務（20261221-205519/R-02）。 */
const SHORT_SEGMENT_MS = 1000
const SHORT_SEGMENT_LIMIT = 3
/** 插件自己跳轉造成的跳轉事件與目標位置的容許差距（毫秒）。 */
const OWN_SEEK_TOLERANCE_MS = 200

/** 目前字幕軌中可以跟讀的內容。 */
export interface ShadowingContent {
  /** 換字幕軌或重新取得內容時是另一個物件。 */
  readonly key: object
  /** 字幕的語言標籤。 */
  readonly language: string
  readonly displays: readonly DisplaySentence[]
}

/** 一個字幕句在對答案時的翻譯；沒有翻譯列時為 null。 */
export type SentenceTranslation =
  | (ResultTranslation & {
      readonly sourceLanguage: string
      readonly nativeLanguage: string | null
    })
  | null

/** 跟讀向雙語字幕取得的內容與翻譯，由 BilingualSubtitle 實作。 */
export interface ShadowingSubtitles {
  /** 字幕已打開 5 秒仍沒有取得內容。 */
  isContentMissing(): boolean
  /** 還沒有可以跟讀的內容（包含日文還在分詞）時為 null。 */
  shadowingContent(): ShadowingContent | null
  /** 這條顯示句原文切成的詞與標點。 */
  segmentsOf(display: DisplaySentence): readonly TextSegment[]
  /** 對答案時開始翻譯這幾句，失敗過的再試一次。 */
  prepareTranslations(sentenceIndexes: readonly number[]): void
  /** 這一句的翻譯與狀態，不論有沒有打開「顯示字幕翻譯」。 */
  translationOf(sentenceIndex: number): SentenceTranslation
  /** 跟讀開啟或暫停作用改變：藏住或恢復字幕。 */
  shadowingChanged(active: boolean): void
  /** 停下時關閉跟讀：影片位置沒變之前顯示停下的那一條顯示句。 */
  holdDisplay(display: DisplaySentence): void
}

export interface ShadowingPorts {
  readonly screen: ShadowingScreen
  readonly subtitles: ShadowingSubtitles
  readonly playback: Playback
  readonly clock: Clock
  readonly microphone: Microphone
  readonly recognizer: SpeechRecognizer
  readonly comparer: AnswerComparer
  readonly counter: ShadowingCounter
  readonly pluginSwitch: PluginSwitch
  readonly captions: CaptionFeed
  readonly preference: LanguagePreference
  readonly displaySettings: PluginDisplaySettings
  /** 開啟跟讀時關閉解釋面板。 */
  readonly explanation: ExplanationView
}

type RecordingState = 'none' | 'starting' | 'inProgress' | 'finished'

/**
 * 跟讀的狀態（20261221-205519/R-05）：每播完一句停下、重播、合併、跳過、錄音、對答案，
 * 以及使用條件不成立時的暫停作用。由內容腳本以 `tick` 持續推進。
 */
export class Shadowing implements ShadowingStatus, ShadowingSwitch {
  private enabled = false
  /** 開著但條件不成立時的原因；作用中為 null。 */
  private suspended: UnmetCondition | null = null
  private current: ShadowingSentence | null = null
  private currentKey: object | null = null
  /** 影片因跟讀停下。 */
  private stopped = false
  private recording: Recording | null = null
  private recordingState: RecordingState = 'none'
  private selfCheckReason: SelfCheckReason | null = null
  private nothingHeard = false
  private answer: ShadowingResult | null = null
  private translationNote: SentenceTranslation = null
  /** 停止錄音後等辨識最後結果。 */
  private finalResult: Promise<void> = Promise.resolve()
  private finalSettled = true
  private cancelRecordingTimer: CancelTimer | null = null
  /** 打開跟讀後找到的第一句要從開頭播放。 */
  private playFromStart = false
  private seekTarget: number | null = null
  private expectingPlay = false
  private hiddenForAd = false
  /** 離開停下的狀態時加一：較早開始的非同步工作不再套用。 */
  private session = 0
  private reportedUnavailable: string | undefined
  /** 目前字幕軌分好的跟讀句範圍；同一份內容只分一次。 */
  private grouping: {
    readonly key: object
    readonly groups: readonly (readonly DisplaySentence[])[]
  } | null = null

  constructor(private readonly ports: ShadowingPorts) {}

  /** 跟讀的開關；暫停作用期間仍為 true。 */
  isEnabled(): boolean {
    return this.enabled
  }

  /** 跟讀開著且作用中（FR-013）。 */
  isActive(): boolean {
    return this.enabled && this.suspended === null
  }

  isPausedByShadowing(): boolean {
    return this.isActive() && this.stopped && !this.hiddenForAd
  }

  toggle(): void {
    this.guard(() => this.switchOver())
  }

  private switchOver(): void {
    if (this.enabled) {
      this.turnOff()
    } else {
      this.turnOn()
    }
  }

  turnOn(): void {
    this.guard(() => this.enable())
  }

  private enable(): void {
    if (this.enabled) {
      return
    }
    const unmet = this.unavailableReason()
    if (unmet !== null) {
      this.reportedUnavailable = undefined
      this.reportUnavailable(unmet)
      return
    }
    this.enabled = true
    this.suspended = null
    this.current = null
    this.stopped = false
    this.playFromStart = true
    this.reportUnavailable(null)
    this.ports.screen.showShadowingSwitch(true)
    this.takeOverSubtitle()
    this.tick()
  }

  /** 關閉跟讀：影片停在原處。 */
  turnOff(): void {
    this.guard(() => this.disable())
  }

  private disable(): void {
    if (!this.enabled) {
      return
    }
    const wasActive = this.suspended === null
    const held =
      wasActive && this.stopped
        ? this.current?.getDisplaySentences().at(-1)
        : undefined
    this.leaveStop()
    this.enabled = false
    this.suspended = null
    this.current = null
    this.playFromStart = false
    this.hiddenForAd = false
    this.ports.screen.hideShadowing()
    this.ports.screen.showShadowingSwitch(false)
    if (held !== undefined) {
      this.ports.subtitles.holdDisplay(held)
    }
    if (wasActive) {
      this.ports.subtitles.shadowingChanged(false)
    }
  }

  /** 依目前的條件與影片位置推進：暫停作用與恢復、播到句尾停下、更新翻譯。 */
  tick(): void {
    this.guard(() => this.proceed())
  }

  private proceed(): void {
    this.conditionsChanged()
    if (this.isActive() && !this.hiddenForAd) {
      this.advance()
    }
  }

  /** 插件開關、字幕、音軌、學習語言或廣告的狀態改變時：更新能不能使用、暫停作用或恢復。 */
  conditionsChanged(): void {
    this.guard(() => this.reactToConditions())
  }

  private reactToConditions(): void {
    const unmet = this.unavailableReason()
    if (!this.enabled) {
      this.reportUnavailable(unmet)
      return
    }
    if (unmet?.condition === ShadowingCondition.PLUGIN_SWITCH_ON) {
      this.turnOff()
      this.reportUnavailable(unmet)
      return
    }
    if (this.ports.playback.isAdPlaying()) {
      if (!this.hiddenForAd) {
        this.hiddenForAd = true
        this.stopRecordingForLeaving()
        this.ports.screen.hideShadowing()
      }
      return
    }
    if (this.hiddenForAd) {
      this.hiddenForAd = false
      this.render()
    }
    if (unmet !== null) {
      this.suspend(unmet)
      return
    }
    if (this.suspended !== null) {
      this.resume()
    }
  }

  /** 顯示結果期間「顯示字幕翻譯」改變：依新設定更新結果與翻譯的狀態。 */
  applyDisplaySettings(): void {
    this.guard(() => this.refreshTranslation())
  }

  replay(): void {
    this.guard(() => this.replayCurrent())
  }

  private replayCurrent(): void {
    if (this.current !== null && this.can(ShadowingAction.REPLAY)) {
      this.play(this.current)
    }
  }

  /** 合併下一句：從下一句的開頭播放，播完時把兩句當成一句停下。 */
  mergeNext(): void {
    this.guard(() => this.mergeWithNext())
  }

  private mergeWithNext(): void {
    const next = this.nextSentence()
    const { current } = this
    if (
      current === null ||
      next === null ||
      !this.can(ShadowingAction.MERGE_NEXT)
    ) {
      return
    }
    current.merge(next)
    this.playAt(next.startTime())
  }

  /** 跳過這句或下一句：從停下的位置接著播放。 */
  goToNext(): void {
    this.guard(() => this.skipToNext())
  }

  private skipToNext(): void {
    const next = this.nextSentence()
    if (next === null || !this.can(ShadowingAction.GO_TO_NEXT)) {
      return
    }
    this.moveOn(next)
    this.expectingPlay = this.ports.playback.isPaused()
    this.ports.playback.resume()
  }

  toggleRecording(): void {
    this.guard(() => this.switchRecording())
  }

  private switchRecording(): void {
    if (this.recordingState === 'inProgress') {
      this.stopRecording()
    } else {
      void this.startRecording()
    }
  }

  startRecording(): Promise<void> {
    return this.guardAsync(() => this.record())
  }

  private async record(): Promise<void> {
    const content = this.ports.subtitles.shadowingContent()
    if (content === null || !this.can(ShadowingAction.START_RECORDING)) {
      return
    }
    const { microphone, recognizer } = this.ports
    const session = this.session
    const before = this.recordingState
    this.recordingState = 'starting'
    this.renderActions()

    const granted =
      (await microphone.hasPermission()) ||
      (await microphone.requestPermission())
    if (session !== this.session) {
      return
    }
    if (!granted) {
      const reason = (await microphone.isAvailable())
        ? SelfCheckReason.NO_PERMISSION
        : SelfCheckReason.NO_MICROPHONE
      if (session === this.session) {
        this.cannotRecord(before, reason, content.language)
      }
      return
    }

    const recording = new Recording()
    let failure: RecognitionFailure | null = null
    let running = false
    let segmentStartedAt = this.ports.clock.now()
    let shortSegments = 0
    const listener: RecognitionListener = {
      heard: (text) => {
        this.guard(() => {
          if (session === this.session) {
            recording.hear(text)
          }
        })
      },
      ended: () => {
        this.guard(() => segmentEnded())
      },
      failed: (reason) => {
        this.guard(() => recognitionFailed(reason))
      },
    }
    const segmentEnded = () => {
      if (session !== this.session || !running || !recording.isInProgress()) {
        return
      }
      const now = this.ports.clock.now()
      shortSegments =
        now - segmentStartedAt < SHORT_SEGMENT_MS ? shortSegments + 1 : 0
      segmentStartedAt = now
      recording.segmentEnded()
      if (shortSegments >= SHORT_SEGMENT_LIMIT) {
        this.recordingInterrupted(
          SelfCheckReason.RECOGNIZER_UNREACHABLE,
          content.language,
        )
        return
      }
      void this.guardAsync(() =>
        recognizer.recognize(content.language, listener),
      )
    }
    const recognitionFailed = (reason: RecognitionFailure) => {
      if (session !== this.session) {
        return
      }
      if (!running) {
        failure = reason
      } else if (recording.isInProgress()) {
        this.recordingInterrupted(SelfCheckReason[reason], content.language)
      }
    }
    await recognizer.recognize(content.language, listener)
    if (session !== this.session) {
      void recognizer.stop()
      return
    }
    // 回呼在等待期間指定 failure，TypeScript 的流程分析看不到
    const failed = failure as RecognitionFailure | null
    if (failed !== null) {
      this.cannotRecord(before, SelfCheckReason[failed], content.language)
      return
    }
    running = true
    this.recording = recording
    this.recordingState = 'inProgress'
    this.selfCheckReason = null
    this.nothingHeard = false
    this.render()
    this.ports.screen.showRecordingTime(0)
    this.ports.screen.announceShadowing({ kind: 'recordingStarted' })
    this.cancelRecordingTimer = this.ports.clock.setInterval(() => {
      this.guard(() => {
        recording.elapse(1)
        this.ports.screen.showRecordingTime(recording.getDuration())
        if (recording.isTimeUp()) {
          this.finishRecording('recordingTimeUp')
        }
      })
    }, 1000)
  }

  stopRecording(): void {
    this.guard(() => this.endRecording())
  }

  private endRecording(): void {
    if (this.can(ShadowingAction.STOP_RECORDING)) {
      this.finishRecording('recordingStopped')
    }
  }

  /** 對答案：顯示原文與翻譯；念過時比對聽到的內容並計入。 */
  showAnswer(): Promise<void> {
    return this.guardAsync(() => this.answerCurrent())
  }

  private async answerCurrent(): Promise<void> {
    const { current: sentence, recording } = this
    if (sentence === null || !this.can(ShadowingAction.SHOW_ANSWER)) {
      return
    }
    const session = this.session
    const pressedAt = this.ports.clock.now()
    const originals = [...sentence.getDisplaySentences()]
    for (const display of originals) {
      display.useSegments(this.ports.subtitles.segmentsOf(display))
    }
    const comparing =
      recording !== null &&
      this.selfCheckReason === null &&
      (!this.finalSettled || recording.hasHeardContent())
    this.ports.subtitles.prepareTranslations(this.sentenceIndexesOf(sentence))
    const { translations, note } = this.translationsOf(sentence)
    this.translationNote = note
    this.answer = new ShadowingResult(originals, translations, null, comparing)
    this.nothingHeard = false
    this.render()
    this.ports.screen.announceShadowing({ kind: 'answerShown' })
    if (recording === null) {
      return
    }
    const final = this.finalResult
    // 按了「對答案」就算離開這一句也要計入
    void this.guardAsync(() =>
      final.then(() =>
        this.ports.counter.count(sentence, recording, pressedAt),
      ),
    )
    if (!comparing) {
      return
    }
    const ranges = await this.withDeadline(
      final.then(async () =>
        recording.hasHeardContent()
          ? this.ports.comparer.unrecognizedWords(
              originals.map((display) => display.text),
              recording.getHeardText(),
              sentence.getLanguage().getCode(),
            )
          : ([] as CharRange[][]),
      ),
    )
    if (session !== this.session || this.answer === null) {
      return
    }
    if (ranges === null) {
      this.answer = this.answer.withComparison(null)
      this.selfCheckReason = SelfCheckReason.RECOGNIZER_UNREACHABLE
      this.render()
      this.ports.screen.announceShadowing({
        kind: 'selfCheck',
        reason: this.selfCheckReason,
        language: sentence.getLanguage().getCode(),
      })
      return
    }
    if (!recording.hasHeardContent()) {
      this.answer = this.answer.withComparison(null)
      this.render()
      return
    }
    const unrecognized = this.wordsIn(originals, ranges)
    this.answer = this.answer.withComparison(
      recording.getHeardText(),
      unrecognized,
    )
    this.render()
    this.ports.screen.announceShadowing({
      kind: 'compared',
      missed: unrecognized.size,
    })
  }

  /** 影片開始播放：停下時使用者自己播放，接著播下一句。 */
  userPlayed(): void {
    this.guard(() => this.followPlay())
  }

  private followPlay(): void {
    if (!this.isActive() || this.ports.playback.isAdPlaying()) {
      return
    }
    if (this.expectingPlay) {
      this.expectingPlay = false
      return
    }
    if (this.stopped) {
      this.moveOn(this.nextSentence())
    }
  }

  /**
   * 影片跳到 `time`（毫秒）：捨棄錄音與合併，從那個位置所在那一句的開頭播放。
   * 跳到目前範圍內不算離開，已經計入的不再計入。
   */
  userSeeked(time: number): void {
    this.guard(() => this.followSeek(time))
  }

  private followSeek(time: number): void {
    if (!this.enabled || this.ports.playback.isAdPlaying()) {
      return
    }
    if (
      this.seekTarget !== null &&
      Math.abs(time - this.seekTarget) < OWN_SEEK_TOLERANCE_MS
    ) {
      this.seekTarget = null
      return
    }
    this.seekTarget = null
    if (this.suspended !== null) {
      this.current = null
      return
    }
    const wasStopped = this.stopped
    const sentence = this.sentenceFrom(time)
    if (this.current?.contains(time) === true && this.current.isCounted()) {
      sentence?.markCounted()
    }
    if (sentence !== null) {
      this.play(sentence)
      return
    }
    this.moveOn(null)
    if (wasStopped) {
      this.expectingPlay = this.ports.playback.isPaused()
      this.ports.playback.resume()
    }
  }

  /** 影片播到結尾。 */
  videoEnded(): void {
    this.guard(() => this.stopAtVideoEnd())
  }

  private stopAtVideoEnd(): void {
    if (this.isActive() && !this.stopped && this.current !== null) {
      this.stopAtSentenceEnd()
    }
  }

  /** 換影片：放掉目前這一句，跟讀維持開啟。 */
  videoChanged(): void {
    this.guard(() => this.leaveVideo())
  }

  private leaveVideo(): void {
    this.leaveStop()
    this.current = null
    this.playFromStart = false
    this.seekTarget = null
    this.expectingPlay = false
    this.ports.screen.hideShadowing()
  }

  /**
   * 跟讀各入口與按鍵攔截唯一的例外處理（20261221-205519/NFR-008）：
   * 任何錯誤都關閉跟讀、恢復字幕，按鍵不再攔截。
   */
  guard(work: () => void): void {
    try {
      work()
    } catch (error) {
      this.fail(error)
    }
  }

  private guardAsync(work: () => Promise<unknown>): Promise<void> {
    return work().then(
      () => undefined,
      (error: unknown) => this.fail(error),
    )
  }

  private fail(error: unknown): void {
    console.error('跟讀發生錯誤，已關閉跟讀', error)
    if (!this.enabled) {
      return
    }
    const wasActive = this.suspended === null
    // 先改狀態：之後的清理即使失敗，按鍵也已經放行
    this.enabled = false
    this.suspended = null
    this.current = null
    this.playFromStart = false
    this.hiddenForAd = false
    const { screen, subtitles } = this.ports
    const cleanups = [
      () => this.leaveStop(),
      () => screen.hideShadowing(),
      () => screen.showShadowingSwitch(false),
      () => {
        if (wasActive) {
          subtitles.shadowingChanged(false)
        }
      },
    ]
    for (const cleanUp of cleanups) {
      try {
        cleanUp()
      } catch (cleanUpError) {
        console.error('關閉跟讀時的清理失敗', cleanUpError)
      }
    }
  }

  availableActions(): readonly ShadowingAction[] {
    if (!this.isPausedByShadowing() || this.recordingState === 'starting') {
      return []
    }
    if (this.recordingState === 'inProgress') {
      return [ShadowingAction.STOP_RECORDING]
    }
    const hasNext = this.nextSentence() !== null
    if (this.answer !== null) {
      return hasNext
        ? [ShadowingAction.REPLAY, ShadowingAction.GO_TO_NEXT]
        : [ShadowingAction.REPLAY]
    }
    const actions = [ShadowingAction.REPLAY]
    if (this.isLanguageSupported()) {
      actions.push(ShadowingAction.START_RECORDING)
    }
    actions.push(ShadowingAction.SHOW_ANSWER)
    if (hasNext) {
      actions.push(ShadowingAction.MERGE_NEXT, ShadowingAction.GO_TO_NEXT)
    }
    return actions
  }

  private can(action: ShadowingAction): boolean {
    return this.availableActions().includes(action)
  }

  /** 開始作用：關閉開著的解釋面板，並藏住字幕。 */
  private takeOverSubtitle(): void {
    this.ports.explanation.close()
    this.ports.subtitles.shadowingChanged(true)
  }

  /** 目前打開的字幕軌；字幕關閉或還沒取得內容時為 null。 */
  private shownTrack(): SubtitleTrack | null {
    const { captions } = this.ports
    return captions.isSubtitleOn() ? captions.readSubtitle() : null
  }

  private unavailableReason(): UnmetCondition | null {
    return unmetShadowingCondition(this.facts())
  }

  /** 判定使用條件需要的現況。 */
  private facts(): ShadowingFacts {
    const { pluginSwitch, captions, preference, subtitles } = this.ports
    const audio: AudioTrack | null = captions.currentAudioTrack()
    return {
      switchOn: pluginSwitch.isEnabled(),
      captionsOn: captions.isSubtitleOn(),
      subtitle: this.shownTrack(),
      noContentElapsed: subtitles.isContentMissing(),
      settings: !preference.isLoaded()
        ? 'loading'
        : preference.isAvailable()
          ? 'ready'
          : 'none',
      learningLanguage: preference.getLearningLanguage(),
      audio,
      audioPending: captions.isAudioPending(),
    }
  }

  private reportUnavailable(condition: UnmetCondition | null): void {
    const serialized = JSON.stringify(condition)
    if (serialized !== this.reportedUnavailable) {
      this.reportedUnavailable = serialized
      if (condition === null) {
        this.ports.screen.showShadowingAvailable()
      } else {
        this.ports.screen.showShadowingUnavailable(
          condition.condition,
          condition,
        )
      }
    }
  }

  private suspend(condition: UnmetCondition): void {
    if (this.suspended !== null) {
      if (JSON.stringify(this.suspended) !== JSON.stringify(condition)) {
        this.suspended = condition
        this.ports.screen.showShadowingSuspended(condition.condition, condition)
      }
      return
    }
    this.leaveStop()
    this.suspended = condition
    this.ports.screen.hideShadowing()
    this.ports.screen.showShadowingSuspended(condition.condition, condition)
    this.ports.subtitles.shadowingChanged(false)
  }

  private resume(): void {
    this.suspended = null
    this.ports.screen.hideShadowing()
    this.takeOverSubtitle()
    const language = this.shownTrack()?.getLanguage() ?? null
    const sameLanguage =
      this.current !== null &&
      language !== null &&
      this.current.getLanguage().isSameAs(new Language(language))
    if (
      this.current !== null &&
      sameLanguage &&
      this.ports.playback.isPaused()
    ) {
      this.play(this.current)
      return
    }
    // 播放中：改跟讀現在播到的那一句，播完才停下
    const position = this.ports.playback.positionMs()
    if (
      !sameLanguage ||
      position === null ||
      !this.current?.contains(position)
    ) {
      this.current = null
    }
    this.stopped = false
  }

  private advance(): void {
    const content = this.ports.subtitles.shadowingContent()
    const position = this.ports.playback.positionMs()
    if (content === null || position === null) {
      return
    }
    if (this.current !== null && this.currentKey !== content.key) {
      // 同一種語言換了字幕軌：改用新內容中同一個位置的句子
      const start = this.current.startTime()
      if (this.currentKey !== null && !this.stopped) {
        this.current = this.sentenceFrom(start)
      }
      this.currentKey = content.key
    }
    if (this.current === null) {
      if (this.stopped) {
        return
      }
      const found = this.sentenceFrom(position)
      const fromStart = this.playFromStart
      this.playFromStart = false
      if (found === null) {
        return
      }
      if (fromStart) {
        this.play(found)
      } else {
        this.current = found
        this.currentKey = content.key
      }
      return
    }
    if (!this.stopped) {
      if (position >= this.current.endTime()) {
        this.stopAtSentenceEnd()
      }
    } else if (this.answer !== null) {
      this.refreshTranslation()
    }
  }

  private groups(): {
    readonly content: ShadowingContent
    readonly sentences: readonly ShadowingSentence[]
  } | null {
    const content = this.ports.subtitles.shadowingContent()
    if (content === null) {
      return null
    }
    if (this.grouping?.key !== content.key) {
      // 太短的句子以詞計算，日文要先採用分詞器切好的詞
      for (const display of content.displays) {
        display.useSegments(this.ports.subtitles.segmentsOf(display))
      }
      this.grouping = {
        key: content.key,
        groups: groupForShadowing(content.displays),
      }
    }
    return {
      content,
      sentences: this.grouping.groups.map(
        (group) => new ShadowingSentence(group, content.displays),
      ),
    }
  }

  /** 在 `time`（毫秒）或之後的第一句。 */
  private sentenceFrom(time: number): ShadowingSentence | null {
    return (
      this.groups()?.sentences.find((sentence) => sentence.endTime() > time) ??
      null
    )
  }

  private nextSentence(): ShadowingSentence | null {
    const { current } = this
    if (current === null) {
      return null
    }
    return (
      this.groups()?.sentences.find((sentence) =>
        current.precedes(sentence.getDisplaySentences()),
      ) ?? null
    )
  }

  private play(sentence: ShadowingSentence): void {
    this.current = sentence
    this.currentKey = this.ports.subtitles.shadowingContent()?.key ?? null
    this.playAt(sentence.startTime())
  }

  private playAt(ms: number): void {
    this.leaveStop()
    this.ports.screen.hideShadowing()
    this.expectingPlay = this.ports.playback.isPaused()
    this.seekTarget = ms
    this.ports.playback.playFrom(ms)
  }

  /** 離開停下的狀態，改跟讀 `sentence`（不跳轉）。 */
  private moveOn(sentence: ShadowingSentence | null): void {
    this.leaveStop()
    this.current = sentence
    this.currentKey = this.ports.subtitles.shadowingContent()?.key ?? null
    this.ports.screen.hideShadowing()
  }

  private stopAtSentenceEnd(): void {
    this.stopped = true
    this.ports.playback.pause()
    this.render()
    this.ports.screen.announceShadowing({ kind: 'stopped' })
  }

  private leaveStop(): void {
    this.stopRecordingForLeaving()
    this.stopped = false
    this.recording = null
    this.recordingState = 'none'
    this.selfCheckReason = null
    this.nothingHeard = false
    this.answer = null
    this.translationNote = null
    this.finalResult = Promise.resolve()
    this.finalSettled = true
  }

  /** 錄音中離開：停止收音，之後的辨識結果不再套用。 */
  private stopRecordingForLeaving(): void {
    this.session += 1
    this.cancelRecordingTimer?.()
    this.cancelRecordingTimer = null
    if (
      this.recordingState === 'inProgress' ||
      this.recordingState === 'starting'
    ) {
      this.recording?.stop()
      this.recordingState = this.recording === null ? 'none' : 'finished'
      this.ports.screen.hideRecordingTime()
      void this.ports.recognizer.stop()
    }
  }

  private finishRecording(kind: 'recordingStopped' | 'recordingTimeUp'): void {
    const { recording } = this
    if (recording === null || this.recordingState !== 'inProgress') {
      return
    }
    this.cancelRecordingTimer?.()
    this.cancelRecordingTimer = null
    recording.stop()
    this.recordingState = 'finished'
    this.ports.screen.hideRecordingTime()
    this.render()
    this.ports.screen.announceShadowing({ kind })
    const session = this.session
    this.finalSettled = false
    this.finalResult = this.withDeadline(this.ports.recognizer.stop()).then(
      () => undefined,
    )
    void this.guardAsync(async () => {
      await this.finalResult
      if (session !== this.session) {
        return
      }
      this.finalSettled = true
      if (
        !recording.hasHeardContent() &&
        this.selfCheckReason === null &&
        this.answer === null
      ) {
        this.nothingHeard = true
        this.ports.screen.showNothingHeard()
      }
    })
  }

  private recordingInterrupted(
    reason: SelfCheckReason,
    language: string,
  ): void {
    this.cancelRecordingTimer?.()
    this.cancelRecordingTimer = null
    this.recording?.segmentEnded()
    this.recording?.stop()
    this.recordingState = 'finished'
    this.selfCheckReason = reason
    this.ports.screen.hideRecordingTime()
    void this.ports.recognizer.stop()
    this.render()
    this.ports.screen.announceShadowing({
      kind: 'recordingInterrupted',
      reason,
      language,
    })
  }

  private cannotRecord(
    before: RecordingState,
    reason: SelfCheckReason,
    language: string,
  ): void {
    this.recordingState = before
    this.selfCheckReason = reason
    this.nothingHeard = false
    this.render()
    this.ports.screen.announceShadowing({ kind: 'selfCheck', reason, language })
  }

  private isLanguageSupported(): boolean {
    return (
      this.current === null ||
      this.ports.recognizer.isSupported(this.current.getLanguage())
    )
  }

  private recordingStatus(): RecordingStatus {
    if (this.recordingState === 'inProgress') {
      return RecordingStatus.RECORDING
    }
    return this.recording === null
      ? RecordingStatus.NOT_STARTED
      : RecordingStatus.RECORDED
  }

  private renderActions(): void {
    this.ports.screen.showShadowingActions(
      this.availableActions(),
      this.recordingStatus(),
      this.answer !== null,
    )
  }

  /** 停下時的整個畫面：提示或結果、說明與按鈕。 */
  private render(): void {
    if (!this.isPausedByShadowing() || this.current === null) {
      return
    }
    const { screen } = this.ports
    const language = this.current.getLanguage().getCode()
    if (this.answer === null) {
      screen.showShadowingPrompt()
    } else {
      screen.showShadowingResult(this.answer)
      const note = this.translationNote
      if (note !== null) {
        screen.showTranslationStatus(
          note.status,
          note.sourceLanguage,
          note.nativeLanguage,
        )
      }
    }
    if (this.nothingHeard) {
      screen.showNothingHeard()
    }
    const reason = this.isLanguageSupported()
      ? this.selfCheckReason
      : SelfCheckReason.LANGUAGE_UNSUPPORTED
    if (reason !== null && reason !== SelfCheckReason.NOT_RECORDED) {
      screen.showSelfCheckReason(reason, language)
    }
    this.renderActions()
  }

  private sentenceIndexesOf(sentence: ShadowingSentence): number[] {
    return [
      ...new Set(
        sentence.getDisplaySentences().map((display) => display.sentenceIndex),
      ),
    ]
  }

  private translationsOf(sentence: ShadowingSentence): {
    readonly translations: ResultTranslation[]
    readonly note: SentenceTranslation
  } {
    const all = this.sentenceIndexesOf(sentence)
      .map((index) => this.shownTranslationOf(index))
      .filter((translation) => translation !== null)
    const note =
      all.find(
        (translation) => translation.status !== TranslationStatus.READY,
      ) ?? null
    // 每一句都翻譯好時，以字幕句上的整句翻譯為準
    const translations =
      note === null && all.length > 0 && sentence.isTranslationReady()
        ? sentence
            .translations()
            .map((text) => ({ status: TranslationStatus.READY, text }))
        : all.map(({ status, text }) => ({ status, text }))
    return { translations, note }
  }

  /** 關閉「顯示字幕翻譯」時結果不顯示翻譯與它的提示，尚未設定母語的提示除外。 */
  private shownTranslationOf(sentenceIndex: number): SentenceTranslation {
    const translation = this.ports.subtitles.translationOf(sentenceIndex)
    return this.ports.displaySettings.isTranslationShown() ||
      translation?.status === TranslationStatus.NATIVE_LANGUAGE_UNSET
      ? translation
      : null
  }

  /** 翻譯準備好時更新結果。 */
  private refreshTranslation(): void {
    if (this.current === null || this.answer === null) {
      return
    }
    const { translations, note } = this.translationsOf(this.current)
    if (
      JSON.stringify(translations) !==
      JSON.stringify(this.answer.getTranslations())
    ) {
      this.translationNote = note
      this.answer = this.answer.withTranslations(translations)
      this.render()
    }
  }

  /** 原文中和沒辨識到的範圍重疊的詞。 */
  private wordsIn(
    originals: readonly DisplaySentence[],
    ranges: readonly (readonly CharRange[])[],
  ): Set<Word> {
    const words = new Set<Word>()
    originals.forEach((display, row) => {
      const parts = display.getParts()
      let at = 0
      this.ports.subtitles.segmentsOf(display).forEach((segment, index) => {
        const start = at
        at += segment.text.length
        const word = parts[index]
        if (
          segment.isWord &&
          word !== undefined &&
          ranges[row]?.some(
            (range) => range.start < at && range.end > start,
          ) === true
        ) {
          words.add(word)
        }
      })
    })
    return words
  }

  /** 超過時限或失敗時回傳 null。 */
  private withDeadline<T>(work: Promise<T>): Promise<T | null> {
    return new Promise((resolve) => {
      const cancel = this.ports.clock.setTimeout(
        () => resolve(null),
        RESULT_DEADLINE_MS,
      )
      work.then(
        (value) => {
          cancel()
          resolve(value)
        },
        () => {
          cancel()
          resolve(null)
        },
      )
    })
  }
}
