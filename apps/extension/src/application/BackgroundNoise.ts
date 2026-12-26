import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { NoiseOutput } from './port/NoiseOutput'
import type { NoiseScreen } from './port/NoiseScreen'
import type { Playback } from './port/Playback'
import type { ShadowingSwitch } from './port/ShadowingSwitch'
import type { VideoVolume } from './port/VideoVolume'

/** 背景噪音：依開關、設定、跟讀與影片的播放決定播放、停止與大小（20261223-190509/R-03、20261225-154448/R-04）。 */
export class BackgroundNoise {
  private unplayable = false
  private playing = false
  /** 正在讀取、還沒發出聲音。 */
  private starting = false
  /** 每次停止或重新開始加一，讓較早的播放結果失效。 */
  private attempt = 0

  constructor(
    private readonly ports: {
      readonly settings: PluginDisplaySettings
      readonly pluginSwitch: PluginSwitch
      readonly playback: Playback
      readonly shadowing: ShadowingSwitch
      readonly videoVolume: VideoVolume
      readonly screen: NoiseScreen
      readonly output: NoiseOutput
    },
  ) {}

  /** 影片、音量、插件開關、跟讀的開關或設定改變，以及使用者第一次操作頁面時執行。 */
  async refresh(): Promise<void> {
    if (!this.isWanted()) {
      this.unplayable = false
      this.ports.screen.clearNoiseFailure()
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

  /** 選「噪音」時事先解碼。 */
  preload(): void {
    const { settings, output } = this.ports
    if (settings.hasNoise()) {
      output.preload()
    }
  }

  /** 使用者要噪音：選項、插件開關與跟讀都符合；不符合時也沒有無法播放可言。 */
  private isWanted(): boolean {
    const { settings, pluginSwitch, shadowing } = this.ports
    return (
      settings.hasNoise() && pluginSwitch.isEnabled() && !shadowing.isEnabled()
    )
  }

  /** 影片正在播放，沒有在緩衝，也不是在播廣告。 */
  private isVideoSounding(): boolean {
    const { playback } = this.ports
    return (
      playback.isPlaying() && !playback.isBuffering() && !playback.isAdPlaying()
    )
  }

  private async play(): Promise<void> {
    const { screen, output } = this.ports
    if (!output.isSoundAllowed()) {
      return
    }
    if (this.starting) {
      return
    }
    if (this.playing) {
      output.changeLoudness(this.loudness())
      return
    }
    const attempt = ++this.attempt
    this.starting = true
    const played = await output.play(this.loudness())
    if (attempt !== this.attempt) {
      return
    }
    this.starting = false
    if (played) {
      this.playing = true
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
    this.starting = false
    this.playing = false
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
