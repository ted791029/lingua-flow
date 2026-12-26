import {
  connectVideoSoundOutput,
  connectVideoSource,
  reportVideoSound,
} from '#platform'
import type { VideoSound } from '../../application/port/VideoSound'
import { createBlurGraph, type BlurGraph } from './blurGraph'

/** `AudioContext` 在這段時間內沒有成為 `running` 就視為無法模糊（毫秒）。 */
const RUNNING_DEADLINE_MS = 1000

/**
 * 以 Web Audio API 接上主 `video` 的聲音，在原聲與模糊之間切換（20261225-154448/R-01、R-02）。
 * 接入後影片的聲音只能經過音訊圖，所以第一次要模糊時才接入，而且不拆除、不暫停 `AudioContext`。
 * 瀏覽器不等使用者操作就讓 `AudioContext` 成為 `running` 時，呼叫一次 `onAllowed`。
 */
export class BrowserVideoSound implements VideoSound {
  private context: AudioContext | undefined
  /** `AudioContext` 成為 `running` 只通知一次，無法使用時才不會反覆重試。 */
  private notified = false
  /** 每個 `video` 只能接入一次。 */
  private readonly graphs = new WeakMap<HTMLMediaElement, BlurGraph>()
  /** 目前切在模糊的音訊圖；同一時間最多一個。 */
  private blurred: BlurGraph | undefined
  /** 每次恢復原聲加一，讓等待中的模糊不再生效。 */
  private restored = 0
  /** 最後一次要求的模糊程度；較早的呼叫較晚完成時也以它作用。 */
  private blurLevel = 0

  constructor(
    private readonly findVideo: () => HTMLVideoElement | null,
    private readonly onAllowed: () => void,
  ) {}

  /**
   * 使用者操作過頁面，或 `AudioContext` 已經自己成為 `running`（從連結開啟的新分頁、使用者常看的網站）。
   * 只在要模糊時呼叫：使用者還沒操作時，有影片就建立 `AudioContext` 才知道瀏覽器准不准。
   */
  isSoundAllowed(): boolean {
    return (
      navigator.userActivation.hasBeenActive ||
      (this.findVideo() !== null && this.ensureContext().state === 'running')
    )
  }

  async blur(blurLevel: number): Promise<boolean> {
    this.blurLevel = blurLevel
    // 頁面上沒有影片時沒有要模糊的聲音，不算失敗
    if (this.findVideo() === null) {
      return true
    }
    const restored = this.restored
    try {
      const context = this.ensureContext()
      const running = await this.waitUntilRunning(context)
      if (restored !== this.restored) {
        return true
      }
      if (!running) {
        return false
      }
      // 等待期間主影片可能已經換了
      const video = this.findVideo()
      if (video === null) {
        return true
      }
      const graph = this.graphs.get(video) ?? this.connect(context, video)
      if (graph === null) {
        return false
      }
      this.switchBlurTo(graph)
      return true
    } catch (error) {
      console.warn('無法模糊影片的聲音', error)
      return false
    }
  }

  restore(): void {
    this.restored += 1
    if (this.blurred !== undefined) {
      this.switchBlurTo(undefined)
    }
  }

  /** 把模糊移到 `graph`，原本模糊的切回原聲；`undefined` 時全部是原聲。 */
  private switchBlurTo(graph: BlurGraph | undefined): void {
    if (this.blurred !== graph) {
      this.blurred?.setBlurLevel(0)
    }
    graph?.setBlurLevel(this.blurLevel)
    this.blurred = graph
    reportVideoSound(graph === undefined ? 'original' : 'blurred')
  }

  /** 接入影片的聲音，接上時是原聲；接入後只會得到無聲的來源不接，回傳 `null`。 */
  private connect(
    context: AudioContext,
    video: HTMLVideoElement,
  ): BlurGraph | null {
    if (isSilencedByOrigin(video)) {
      return null
    }
    // 先建好音訊圖：接入之後不能再有會失敗而讓影片沒有聲音的步驟
    const graph = createBlurGraph(context)
    const source = connectVideoSource(context, video)
    try {
      source.connect(graph.input)
      connectVideoSoundOutput(graph.output)
    } catch (error) {
      source.disconnect()
      source.connect(context.destination)
      throw error
    }
    this.graphs.set(video, graph)
    return graph
  }

  private ensureContext(): AudioContext {
    if (this.context !== undefined) {
      return this.context
    }
    const context = new AudioContext()
    this.context = context
    context.addEventListener('statechange', () => {
      if (context.state !== 'running') {
        // 停住的 AudioContext 會讓接入的影片跟著停住
        context.resume().catch(() => {})
      } else if (!this.notified) {
        this.notified = true
        this.onAllowed()
      }
    })
    return context
  }

  private async waitUntilRunning(context: AudioContext): Promise<boolean> {
    if (context.state === 'running') {
      return true
    }
    let timer: number | undefined
    await Promise.race([
      context.resume().catch(() => {}),
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, RUNNING_DEADLINE_MS)
      }),
    ])
    window.clearTimeout(timer)
    // 等待期間狀態已經改變，不沿用先前的型別收斂
    return (context.state as AudioContextState) === 'running'
  }
}

/** 其他網域而且沒有 `crossOrigin` 的來源，接進音訊圖只會得到無聲。 */
function isSilencedByOrigin(video: HTMLVideoElement): boolean {
  if (video.currentSrc === '' || video.crossOrigin !== null) {
    return false
  }
  const url = new URL(video.currentSrc, location.href)
  return url.protocol !== 'data:' && url.origin !== location.origin
}
