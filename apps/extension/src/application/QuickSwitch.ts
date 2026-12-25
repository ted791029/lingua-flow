import type { DisplaySentence } from '../domain/DisplaySentence'
import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { SubtitleTrack } from '../domain/SubtitleTrack'
import type { HoverPause } from './HoverPause'
import type { CaptionFeed } from './port/CaptionFeed'
import type { ExplanationPanel } from './port/ExplanationPanel'
import type { Playback } from './port/Playback'
import type { QuickSwitchScreen, SwitchHint } from './port/QuickSwitchScreen'

/** 從說話開始前這麼久播放。 */
const LEAD_MS = 100
/** 位置早於跳轉點這麼多以上，視為使用者跳到別處。 */
const SEEK_TOLERANCE_MS = 50

/** 快速切換：跳到上一句、本句或下一句的說話開頭播放（R-01、R-02）。 */
export class QuickSwitch {
  /** 前一次切換到、還沒出現的句子。 */
  private target:
    | {
        readonly sentence: DisplaySentence
        readonly track: SubtitleTrack
        readonly seekTo: number
      }
    | undefined

  constructor(
    private readonly ports: {
      readonly playback: Playback
      readonly screen: QuickSwitchScreen
      readonly pluginSwitch: PluginSwitch
      readonly settings: PluginDisplaySettings
      readonly captions: CaptionFeed
      readonly explanationPanel: ExplanationPanel
      readonly hoverPause: HoverPause
      /** 滑鼠目前是否在字幕框內（字幕自行出現在靜止的滑鼠下也算）。 */
      readonly isPointerOnSubtitle: () => boolean
    },
  ) {}

  /** 現在能不能切換句子；否的話按鍵照原本的用途。 */
  isTriggerable(): boolean {
    const { pluginSwitch, settings, captions, playback } = this.ports
    return (
      pluginSwitch.isEnabled() &&
      settings.isQuickSwitchEnabled() &&
      captions.isSubtitleOn() &&
      captions.readSubtitle()?.hasContent() === true &&
      !playback.isAdPlaying()
    )
  }

  /** 切換後提早播放、還沒到切換到的句子出現的期間。 */
  isLeadingIn(): boolean {
    const { target } = this
    if (target === undefined) {
      return false
    }
    const position = this.ports.playback.position()
    if (
      this.ports.captions.readSubtitle() !== target.track ||
      position < target.seekTo - SEEK_TOLERANCE_MS ||
      position >= target.sentence.startTime()
    ) {
      this.target = undefined
      return false
    }
    return true
  }

  goToPrevious(): void {
    this.switchFromCurrent((track, current) => {
      const previous = track.sentenceBefore(current)
      this.switchTo(
        track,
        previous ?? current,
        previous === undefined ? 'alreadyFirst' : 'previous',
      )
    })
  }

  replayCurrent(): void {
    this.switchFromCurrent((track, current) => {
      this.switchTo(track, current, 'replay')
    })
  }

  goToNext(): void {
    this.switchFrom((track, current) => {
      const next =
        current === undefined
          ? track.firstSentence()
          : track.sentenceAfter(current)
      if (next === undefined) {
        this.ports.screen.showSwitchHint(
          current === undefined ? 'noSentences' : 'alreadyLast',
        )
        return
      }
      this.switchTo(track, next, 'next')
    })
  }

  private switchFrom(
    action: (
      track: SubtitleTrack,
      current: DisplaySentence | undefined,
    ) => void,
  ): void {
    const track = this.ports.captions.readSubtitle()
    if (track !== null) {
      action(track, this.currentSentence(track))
    }
  }

  /** 需要本句的切換：還沒有本句時只顯示提示，不改變影片（FR-004）。 */
  private switchFromCurrent(
    action: (track: SubtitleTrack, current: DisplaySentence) => void,
  ): void {
    this.switchFrom((track, current) => {
      if (current === undefined) {
        this.hintWithoutSentence(track)
        return
      }
      action(track, current)
    })
  }

  /** 提早播放的期間以前一次切換到的句子為準，連續按下時才能一句一句移動。 */
  private currentSentence(track: SubtitleTrack): DisplaySentence | undefined {
    return this.isLeadingIn()
      ? this.target?.sentence
      : track.sentenceAt(this.ports.playback.position())
  }

  private hintWithoutSentence(track: SubtitleTrack): void {
    this.ports.screen.showSwitchHint(
      track.firstSentence() === undefined ? 'noSentences' : 'notReached',
    )
  }

  private switchTo(
    track: SubtitleTrack,
    sentence: DisplaySentence,
    hint: SwitchHint,
  ): void {
    const { explanationPanel, hoverPause, playback, screen } = this.ports
    // 快速切換視同使用者自己播放：滑鼠仍在字幕框內時不再暫停影片（要在關閉面板之前，R-02）
    // 提早播放的期間字幕框暫時消失，不算滑鼠移出
    hoverPause.userPlayed(
      this.ports.isPointerOnSubtitle() ||
        (this.isLeadingIn() && hoverPause.hasTakenOver()),
    )
    if (explanationPanel.isOpen()) {
      explanationPanel.close()
    }
    const seekTo = Math.max(0, sentence.speechStartTime() - LEAD_MS)
    this.target = { sentence, track, seekTo }
    playback.playFrom(seekTo)
    screen.showSwitchHint(hint)
  }
}
