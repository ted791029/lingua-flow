import { Language } from 'core'
import type { AudioTrack } from '../domain/AudioTrack'
import { isSameLanguage, primaryLanguage } from '../domain/captionTrack'
import type { PluginSwitch } from '../domain/PluginSwitch'
import { StudyTimeCounter, type StudyChunk } from '../domain/StudyTimeCounter'
import { toRecord } from '../domain/studyRecord'
import type { SubtitleTrack } from '../domain/SubtitleTrack'
import type { TimingMode } from '../domain/TabArbiter'
import type { CaptionFeed } from './port/CaptionFeed'
import type { Clock } from './port/Clock'
import type { LanguagePreference } from './port/LanguagePreference'
import type { MediaSampler } from './port/MediaSampler'
import type { Playback } from './port/Playback'
import type { StudyTimeSink } from './port/StudyTimeSink'
import type { TabCoordinator } from './port/TabCoordinator'

/** 取樣與交給暫存的間隔（R-13）：每秒取樣、每 5 秒暫存。定時補送由背景服務負責。 */
const SAMPLE_MS = 1000
const STORE_MS = 5000
/** 離開暫記模式後等結果的上限：暫記最多 10 秒，加上訊息傳遞的餘裕。 */
const SHADOW_WAIT_MS = 15000

/** 目前的計時狀況：不計時、音軌語言未定而暫記，或計時。 */
type Timing =
  | { readonly kind: 'none' }
  | { readonly kind: 'pending' | 'counting'; readonly language: string }

export interface StudyTimerPorts {
  readonly clock: Clock
  readonly sampler: MediaSampler
  readonly sink: StudyTimeSink
  /** 請背景服務立即補送暫存的紀錄。 */
  readonly unsent: { resend(): Promise<void> }
  readonly newId: () => string
  readonly pluginSwitch: PluginSwitch
  readonly preference: LanguagePreference
  readonly playback: Playback
  readonly captions: CaptionFeed
  readonly tabs: TabCoordinator
}

/**
 * 內容腳本的學習時間計時：每秒取樣（count）、判定計時條件（20261125-220826/UI-04 的 T1～T8）、
 * 音軌語言未定時暫記（hold）、多個分頁只計一次，並定時交給收納處。
 */
export class StudyTimer {
  /** 計時中的累計。 */
  private readonly counter = new StudyTimeCounter()
  /** 音軌語言未定時暫記的累計。 */
  private readonly pendingCounter = new StudyTimeCounter()
  /** 最近開始播放的分頁正在暫記時，這個分頁先暫記的累計。 */
  private readonly shadowCounter = new StudyTimeCounter()
  private pendingChunks: StudyChunk[] = []
  private shadowChunks: StudyChunk[] = []
  /** 離開暫記模式的時刻（毫秒）；還在等最近開始播放的分頁的結果時才有值。 */
  private shadowOrphanedAt: number | null = null
  private mode: TimingMode = 'own'
  private wasPlaying = false
  private lastReport = ''

  constructor(private readonly ports: StudyTimerPorts) {}

  start(): void {
    this.ports.tabs.onMode((mode) => {
      if (this.mode === 'shadow' && mode !== 'shadow') {
        // 離開暫記模式時先保留暫記的時間，等最近開始播放的分頁的結果；太久沒有結果時由 count 放行
        this.shadowOrphanedAt = this.ports.clock.now()
      }
      this.mode = mode
    })
    this.ports.tabs.onShadowResult((counted) => this.shadowResolved(counted))
    this.ports.clock.setInterval(() => this.count(), SAMPLE_MS)
    this.ports.clock.setInterval(() => this.store(), STORE_MS)
    // 載入頁面時先補送上次留下的紀錄
    void this.ports.unsent.resend()
  }

  /** 換影片：暫記中的時間全部捨棄，放掉目前累計的基準。 */
  reset(): void {
    this.counter.take()
    this.pendingCounter.take()
    this.shadowCounter.take()
    this.pendingChunks = []
    this.shadowChunks = []
    this.shadowOrphanedAt = null
    this.wasPlaying = false
    this.mode = 'own'
    this.idle()
  }

  /** 取樣一次：判定計時條件，依影片的位置與播放速度累計，語言改變或跨日時交出上一段。 */
  count(): void {
    const media = this.ports.sampler.sample()
    const playing = media !== null && !media.paused
    const timing = playing ? this.timing() : ({ kind: 'none' } as const)
    this.coordinate(timing, playing)
    const own = this.mode === 'own'
    const shadow = this.mode === 'shadow'
    const input = (active: boolean) => ({
      now: this.ports.clock.now(),
      counting: active,
      language: active && timing.kind !== 'none' ? timing.language : null,
      positionSeconds: media?.positionSeconds ?? 0,
      playbackRate: media?.playbackRate ?? 1,
    })
    this.record(this.counter.tick(input(own && timing.kind === 'counting')))
    this.hold(
      this.pendingChunks,
      this.pendingCounter.tick(input(own && timing.kind === 'pending')),
    )
    const shadowed = this.shadowCounter.tick(
      input(shadow && timing.kind === 'counting'),
    )
    if (shadow) {
      this.hold(this.shadowChunks, shadowed)
    }
    this.resolvePending()
    this.releaseOrphanedShadow()
    if (!playing && this.wasPlaying) {
      // 影片暫停時立即交出累計的時間並補送
      this.store()
      void this.ports.unsent.resend()
    }
    this.wasPlaying = playing
  }

  /** 計時條件 T1～T8（影片播放中由呼叫的 count 判定）。 */
  private timing(): Timing {
    const { pluginSwitch, preference, playback, captions } = this.ports
    if (
      !pluginSwitch.isEnabled() ||
      !playback.isPlaying() ||
      playback.isAdPlaying() ||
      !captions.isSubtitleOn() ||
      !preference.isLoaded()
    ) {
      return { kind: 'none' }
    }
    const track: SubtitleTrack | null = captions.readSubtitle()
    if (track === null || !track.hasContent() || track.isAutoTranslated()) {
      return { kind: 'none' }
    }
    const subtitle = track.getLanguage()
    // 從未取得過設定（服務無法連線又沒有快取）、尚未選擇學習語言時都不計時（T6）
    const learning = preference.isAvailable()
      ? preference.getLearningLanguage()
      : null
    if (learning === null || !isSameLanguage(subtitle, learning)) {
      return { kind: 'none' }
    }
    const language = primaryLanguage(subtitle)
    if (captions.isAudioPending()) {
      return { kind: 'pending', language }
    }
    return this.audioMatches(subtitle)
      ? { kind: 'counting', language }
      : { kind: 'none' }
  }

  /** T7、T8：目前音軌不是自動配音，語言與字幕語言相同；讀不到音軌時不符合。 */
  private audioMatches(subtitleLanguage: string): boolean {
    const audio: AudioTrack | null = this.ports.captions.currentAudioTrack()
    return (
      audio !== null &&
      !audio.isAutoDubbed() &&
      audio.getLanguage().isSameAs(new Language(subtitleLanguage))
    )
  }

  /** 暫記中的音軌語言有了結果：符合的部分依原本的時刻與語言計入，其餘捨棄。 */
  private resolvePending(): void {
    if (this.ports.captions.isAudioPending()) {
      return
    }
    const chunk = this.pendingCounter.take()
    if (chunk !== null) {
      this.pendingChunks.push(chunk)
    }
    if (this.pendingChunks.length === 0) {
      return
    }
    const counted = this.pendingChunks.filter((held) =>
      this.audioMatches(held.language),
    )
    this.pendingChunks = []
    counted.forEach((held) => this.record(held))
    this.ports.tabs.resolved(counted.length > 0)
  }

  /** 離開暫記模式後一直沒有收到結果：對方沒有確定計時，這個分頁先暫記的時間計入，不遺失。 */
  private releaseOrphanedShadow(): void {
    if (
      this.shadowOrphanedAt !== null &&
      this.mode !== 'shadow' &&
      this.ports.clock.now() - this.shadowOrphanedAt > SHADOW_WAIT_MS
    ) {
      this.shadowResolved(false)
    }
  }

  /** 最近開始播放的分頁的暫記有了結果：不符合時，這個分頁先暫記的時間才計入。 */
  private shadowResolved(counted: boolean): void {
    this.shadowOrphanedAt = null
    const chunk = this.shadowCounter.take()
    if (chunk !== null) {
      this.shadowChunks.push(chunk)
    }
    const kept = counted ? [] : this.shadowChunks
    this.shadowChunks = []
    kept.forEach((held) => this.record(held))
  }

  /** 回報給背景服務：是否符合條件、是否暫記、是否剛開始播放。 */
  private coordinate(timing: Timing, playing: boolean): void {
    const report = {
      eligible: timing.kind !== 'none',
      pending: timing.kind === 'pending',
      started: playing && !this.wasPlaying,
    }
    const key = JSON.stringify(report)
    if (report.started || key !== this.lastReport) {
      this.ports.tabs.report(report)
    }
    this.lastReport = key
  }

  /** 不再符合條件：結束累計，放掉基準。 */
  private idle(): void {
    this.lastReport = ''
    this.ports.tabs.report({ eligible: false, pending: false, started: false })
  }

  /** 定時暫存：交出目前累計的時間。 */
  private store(): void {
    this.record(this.counter.take())
  }

  /** 暫記（hold）：先放著，等音軌語言判定，符合才計入。 */
  private hold(list: StudyChunk[], chunk: StudyChunk | null): void {
    if (chunk !== null) {
      list.push(chunk)
    }
  }

  /** 計入：把累計好的一段交給收納處暫存。 */
  private record(chunk: StudyChunk | null): void {
    if (chunk !== null) {
      void this.ports.sink.add(toRecord(chunk, this.ports.newId()))
    }
  }
}
