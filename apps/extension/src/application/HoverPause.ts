import type { ShadowingStatus } from 'core'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { Playback } from './port/Playback'

/**
 * 滑鼠暫停（UI-02「滑鼠暫停的狀態」）：滑鼠進入字幕框且影片播放中，插件暫停影片；
 * 移到字幕框外繼續播放。使用者自己播放或暫停時由使用者接手，不再操作影片。
 */
export class HoverPause {
  /** 影片是由插件暫停的。 */
  private pausedByPlugin = false
  /** 使用者自己播放或暫停，插件不再操作影片。 */
  private userTookOver = false
  /** 插件自己呼叫繼續播放時，略過它觸發的播放事件。 */
  private ownPlay = false

  constructor(
    private readonly playback: Playback,
    private readonly pluginSwitch: PluginSwitch,
    /** 跟讀開啟時滑鼠移入移出不暫停也不播放影片（20261221-205519/FR-010）。 */
    private readonly shadowing: ShadowingStatus,
  ) {
    playback.onPlay(() => this.userPlayed())
  }

  /**
   * 滑鼠在字幕框內。只有滑鼠移動（座標改變）才算移入：字幕自行出現在滑鼠位置、
   * 版面改變產生的座標沒變的移動不暫停影片，
   * 之後滑鼠在字幕框內移動才算移入（20261125-220826/UI-02「滑鼠暫停的狀態」）；插件關閉或播放廣告時不暫停。
   */
  pointerEntered(pointerMoved: boolean): void {
    if (
      pointerMoved &&
      this.pluginSwitch.isEnabled() &&
      !this.playback.isAdPlaying()
    ) {
      this.pauseVideo()
    }
  }

  /** 滑鼠離開字幕框：解釋面板沒有開啟時，插件暫停的影片繼續播放。 */
  pointerLeft(panelOpen: boolean): void {
    if (!panelOpen) {
      this.release()
    }
  }

  /** 目前由使用者接手。 */
  hasTakenOver(): boolean {
    return this.userTookOver
  }

  /**
   * 影片開始播放（含使用者與插件觸發的）：不是插件自己繼續播放的就由使用者接手。
   * 快速切換改變影片之前帶入滑鼠是否在字幕框內：在框內改為使用者接手，不在框內改為未介入（UI-02「快速切換與滑鼠暫停」）。
   */
  userPlayed(switchedOnSubtitle?: boolean): void {
    if (switchedOnSubtitle !== undefined) {
      this.pausedByPlugin = false
      this.userTookOver = switchedOnSubtitle
      return
    }
    if (this.ownPlay) {
      this.ownPlay = false
      return
    }
    if (this.pausedByPlugin) {
      this.pausedByPlugin = false
      this.userTookOver = true
    }
  }

  /** 解釋面板開啟：影片維持暫停（播放中時由插件暫停），直到面板關閉。 */
  panelOpened(): void {
    this.pauseVideo()
  }

  /** 解釋面板關閉：滑鼠不在字幕上時，插件暫停的影片繼續播放。 */
  panelClosed(pointerOnSubtitle: boolean): void {
    if (!pointerOnSubtitle) {
      this.release()
    }
  }

  /** 換影片或關閉開關：插件暫停的影片繼續播放，改為未介入。 */
  switchedOff(): void {
    this.release()
  }

  /** 換影片：滑鼠暫停的狀態改為未介入，不操作新的影片（20261125-220826/UI-02）。 */
  reset(): void {
    this.pausedByPlugin = false
    this.userTookOver = false
    this.ownPlay = false
  }

  private isIdle(): boolean {
    return !this.pausedByPlugin && !this.userTookOver
  }

  private pauseVideo(): void {
    if (!this.isIdle() || this.shadowing.isActive()) {
      return
    }
    if (this.playback.isPaused()) {
      this.userTookOver = true
    } else {
      this.playback.pause()
      this.pausedByPlugin = true
    }
  }

  private release(): void {
    if (this.pausedByPlugin && !this.shadowing.isActive()) {
      this.ownPlay = true
      this.playback.resume()
    }
    this.pausedByPlugin = false
    this.userTookOver = false
  }
}
