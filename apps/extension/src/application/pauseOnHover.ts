import type { Player } from './port/Player'

type HoverState = 'idle' | 'pluginPaused' | 'userTookOver'

/**
 * 滑鼠暫停（UI-02「滑鼠暫停的狀態」）：滑鼠移動後位於字幕框內且影片播放中，插件暫停影片；
 * 移到字幕框外繼續播放。使用者自己播放或暫停時由使用者接手，不再操作影片。
 */
export class PauseOnHover {
  private state: HoverState = 'idle'
  private ownPlay = false
  private inside = false
  /** 解釋面板開啟時為 true：滑鼠移開不繼續播放，關閉面板時才依滑鼠位置決定。 */
  private held = false

  constructor(private readonly player: Player) {
    player.onPlay(() => {
      if (this.ownPlay) {
        this.ownPlay = false
        return
      }
      if (this.state === 'pluginPaused') {
        this.state = 'userTookOver'
      }
    })
  }

  /** 滑鼠移動（座標改變）後，位於字幕框內或框外。 */
  mouseMoved(insideSubtitle: boolean): void {
    this.inside = insideSubtitle
    if (insideSubtitle) {
      if (this.state !== 'idle') {
        return
      }
      if (this.player.isPaused()) {
        this.state = 'userTookOver'
      } else {
        this.player.pause()
        this.state = 'pluginPaused'
      }
      return
    }
    if (!this.held) {
      this.release()
    }
  }

  /** 解釋面板開啟：影片維持暫停（播放中時由插件暫停），直到面板關閉。 */
  hold(): void {
    this.held = true
    if (this.state !== 'idle') {
      return
    }
    if (this.player.isPaused()) {
      this.state = 'userTookOver'
    } else {
      this.player.pause()
      this.state = 'pluginPaused'
    }
  }

  /** 解釋面板關閉：滑鼠不在字幕上時，插件暫停的影片繼續播放。 */
  unhold(): void {
    this.held = false
    if (!this.inside) {
      this.release()
    }
  }

  /** 換影片或關閉開關：不再保留面板的暫停，插件暫停的影片繼續播放。 */
  reset(): void {
    this.held = false
    this.release()
  }

  /** 關閉開關或換影片：插件暫停的影片繼續播放，改為未介入。 */
  release(): void {
    if (this.state === 'pluginPaused') {
      this.ownPlay = true
      this.player.play()
    }
    this.state = 'idle'
  }
}
