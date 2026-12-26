import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { BlurScreen } from './port/BlurScreen'
import type { Playback } from './port/Playback'
import type { ShadowingSwitch } from './port/ShadowingSwitch'
import type { VideoSound } from './port/VideoSound'

/** 影片聲音的模糊：依選項、插件開關、廣告與跟讀決定模糊或原聲（20261225-154448/R-02、UI-03）。 */
export class VideoBlur {
  private unavailable = false
  /** 每次重新判斷加一，讓較早的模糊結果失效。 */
  private attempt = 0
  /** 正在嘗試模糊、還沒有結果。 */
  private trying = false

  constructor(
    private readonly ports: {
      readonly settings: PluginDisplaySettings
      readonly pluginSwitch: PluginSwitch
      readonly playback: Playback
      readonly shadowing: ShadowingSwitch
      readonly screen: BlurScreen
      readonly sound: VideoSound
    },
  ) {}

  /**
   * 選項、模糊程度、插件開關、廣告、跟讀的開關或影片改變，以及使用者第一次操作頁面時執行。
   * 無法使用時每次執行都會再嘗試，所以影片的播放、暫停與音量改變時不執行。
   */
  async refresh(): Promise<void> {
    const { settings, playback, screen, sound } = this.ports
    const attempt = ++this.attempt
    this.trying = false
    if (!this.isWanted()) {
      this.unavailable = false
      screen.clearBlurFailure()
      sound.restore()
      return
    }
    // 廣告與等待使用者操作時維持原聲，原有的訊息不變
    if (playback.isAdPlaying() || !sound.isSoundAllowed()) {
      sound.restore()
      return
    }
    this.trying = true
    const blurred = await sound.blur(settings.getBlurLevel()).catch(() => false)
    if (attempt !== this.attempt) {
      return
    }
    this.trying = false
    this.unavailable = !blurred
    if (blurred) {
      screen.clearBlurFailure()
    } else {
      screen.showBlurFailure()
    }
  }

  /** 使用者要高斯模糊：選項、模糊程度、插件開關與跟讀都符合；不符合時也沒有無法使用可言。 */
  private isWanted(): boolean {
    const { settings, pluginSwitch, shadowing } = this.ports
    return (
      settings.hasBlur() &&
      settings.getBlurLevel() > 0 &&
      pluginSwitch.isEnabled() &&
      !shadowing.isEnabled()
    )
  }

  /** 使用者按「重試」；影片沒有在播放也嘗試，嘗試期間再按不重複嘗試。 */
  async retry(): Promise<void> {
    if (this.trying) {
      return
    }
    await this.refresh()
  }

  isUnavailable(): boolean {
    return this.unavailable
  }
}
