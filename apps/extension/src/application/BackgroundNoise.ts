import { NoiseType } from '../domain/NoiseType'
import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { NoiseOutput } from './port/NoiseOutput'
import type { NoiseScreen } from './port/NoiseScreen'
import type { Playback } from './port/Playback'
import type { VideoVolume } from './port/VideoVolume'

/** 背景噪音：依開關、設定與影片的播放決定播放、停止、更換種類與大小（20261223-190509/R-03）。 */
export class BackgroundNoise {
  private unplayable = false
  /** 正在播放的種類。 */
  private playingType: NoiseType | null = null
  /** 正在讀取、還沒發出聲音的種類。 */
  private startingType: NoiseType | null = null
  /** 每次停止或重新開始加一，讓較早的播放結果失效。 */
  private attempt = 0

  constructor(
    private readonly ports: {
      readonly settings: PluginDisplaySettings
      readonly pluginSwitch: PluginSwitch
      readonly playback: Playback
      readonly videoVolume: VideoVolume
      readonly screen: NoiseScreen
      readonly output: NoiseOutput
    },
  ) {}

  /** 影片、音量、開關或設定改變，以及使用者第一次操作頁面時執行。 */
  async refresh(): Promise<void> {
    const { settings, pluginSwitch, screen } = this.ports
    if (!pluginSwitch.isEnabled() || !settings.isNoiseEnabled()) {
      this.unplayable = false
      screen.clearNoiseFailure()
      this.stop()
      return
    }
    if (!this.isVideoSounding()) {
      this.stop()
      return
    }
    await this.play()
  }

  /** 使用者按「重試」；影片沒有在播放時訊息維持。 */
  async retry(): Promise<void> {
    await this.refresh()
  }

  isUnplayable(): boolean {
    return this.unplayable
  }

  /** 事先解碼：選定的種類，`all` 時連同其他三種。 */
  preload(all: boolean): void {
    const { settings, output } = this.ports
    if (!settings.isNoiseEnabled()) {
      return
    }
    const selected = settings.getNoiseType()
    output.preload(all ? Object.values(NoiseType) : [selected])
  }

  /** 影片正在播放，沒有在緩衝，也不是在播廣告。 */
  private isVideoSounding(): boolean {
    const { playback } = this.ports
    return (
      playback.isPlaying() && !playback.isBuffering() && !playback.isAdPlaying()
    )
  }

  private async play(): Promise<void> {
    const { settings, screen, output } = this.ports
    if (!output.isSoundAllowed()) {
      return
    }
    const type = settings.getNoiseType()
    if (type === this.startingType) {
      return
    }
    if (type === this.playingType) {
      output.changeLoudness(this.loudness())
      return
    }
    this.stop()
    const attempt = this.attempt
    this.startingType = type
    const played = await output.play(type, this.loudness())
    if (attempt !== this.attempt) {
      return
    }
    this.startingType = null
    if (played) {
      this.playingType = type
      this.unplayable = false
      screen.clearNoiseFailure()
      // 讀取期間音量可能已經改變
      output.changeLoudness(this.loudness())
    } else {
      this.unplayable = true
      screen.showNoiseFailure()
    }
  }

  private stop(): void {
    this.attempt += 1
    this.startingType = null
    this.playingType = null
    this.ports.output.stop()
  }

  /** YouTube 的音量 × 噪音音量。 */
  private loudness(): number {
    const { videoVolume, settings } = this.ports
    return videoVolume.isMuted()
      ? 0
      : videoVolume.volume() * (settings.getNoiseVolume() / 100)
  }
}
