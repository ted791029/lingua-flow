import {
  connectNoiseOutput,
  loadNoiseData,
  prepareNoiseOutput,
} from '#platform'
import type { NoiseOutput } from '../../application/port/NoiseOutput'
import type { NoiseType } from '../../domain/NoiseType'
import { TYPE_BOOST } from './typeBoost'

/** 開始、停止與改變大小時的升降時間（秒），避免爆音。 */
const RAMP_SECONDS = 0.02
/** 停止時等升降走完才拆除音源（毫秒）。 */
const STOP_SETTLE_MS = 40

interface Playing {
  readonly source: AudioBufferSourceNode
  readonly gain: GainNode
  readonly detach: () => void
}

/**
 * 以 Web Audio API 讀取、解碼並循環播放插件內的噪音音檔（音源 → 增益 → 輸出），不接觸影片的聲音
 * （20261223-190509/R-03）。瀏覽器准許發出聲音時呼叫 `onAllowed`。
 */
export class BrowserNoiseOutput implements NoiseOutput {
  private context: AudioContext | undefined
  private allowed = false
  private readonly buffers = new Map<NoiseType, Promise<AudioBuffer>>()
  private playing: Playing | undefined
  private stopping: Promise<void> = Promise.resolve()
  /** 每次播放或停止加一，讓讀取中的播放知道自己已經過期。 */
  private generation = 0

  constructor(private readonly onAllowed: () => void) {
    prepareNoiseOutput()
  }

  isSoundAllowed(): boolean {
    const context = this.ensureContext()
    return (
      this.allowed ||
      context.state === 'running' ||
      navigator.userActivation.hasBeenActive
    )
  }

  async play(noiseType: NoiseType, loudness: number): Promise<boolean> {
    const generation = ++this.generation
    try {
      const context = this.ensureContext()
      await this.stopping
      const buffer = await this.load(noiseType)
      await context.resume()
      if (generation !== this.generation) {
        return true
      }
      this.playing = this.startLoop(context, buffer, noiseType, loudness)
      return true
    } catch {
      return false
    }
  }

  changeLoudness(loudness: number): void {
    if (this.playing !== undefined) {
      this.ramp(this.playing.gain, loudness)
    }
  }

  stop(): void {
    const generation = ++this.generation
    const stopped = this.playing
    if (stopped === undefined) {
      return
    }
    this.playing = undefined
    this.ramp(stopped.gain, 0)
    this.stopping = new Promise((resolve) => {
      window.setTimeout(() => {
        stopped.source.stop()
        stopped.source.disconnect()
        stopped.detach()
        // 這段期間沒有要再播放時才暫停音訊處理
        if (generation === this.generation) {
          void this.context?.suspend()
        }
        resolve()
      }, STOP_SETTLE_MS)
    })
  }

  preload(noiseTypes: readonly NoiseType[]): void {
    for (const type of noiseTypes) {
      this.load(type).catch(() => {})
    }
  }

  /** 建立「循環音源 → 增益 → 輸出」，從無聲升到指定的大小。 */
  private startLoop(
    context: AudioContext,
    buffer: AudioBuffer,
    noiseType: NoiseType,
    loudness: number,
  ): Playing {
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const gain = context.createGain()
    gain.gain.value = 0
    this.ramp(gain, loudness)
    // 各種類的加大倍率接在使用者音量之前，`gain` 仍是 YouTube 音量 × 噪音音量
    const boost = context.createGain()
    boost.gain.value = TYPE_BOOST[noiseType]
    source.connect(boost)
    boost.connect(gain)
    const detach = connectNoiseOutput(gain, noiseType)
    source.start()
    return { source, gain, detach }
  }

  private ramp(gain: GainNode, loudness: number): void {
    const now = gain.context.currentTime
    const current = gain.gain.value
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(current, now)
    gain.gain.linearRampToValueAtTime(loudness, now + RAMP_SECONDS)
  }

  private ensureContext(): AudioContext {
    if (this.context !== undefined) {
      return this.context
    }
    const context = new AudioContext()
    this.context = context
    context.addEventListener('statechange', () => {
      if (context.state === 'running' && !this.allowed) {
        this.allowed = true
        this.onAllowed()
      }
    })
    if (context.state === 'running') {
      this.allowed = true
    } else {
      // 瀏覽器准許時才會完成
      context.resume().catch(() => {})
    }
    return context
  }

  /** 解碼後依種類保留；失敗的結果不保留，下次重新讀取。 */
  private load(noiseType: NoiseType): Promise<AudioBuffer> {
    const cached = this.buffers.get(noiseType)
    if (cached !== undefined) {
      return cached
    }
    const loading = loadNoiseData(
      chrome.runtime.getURL(`noise/${noiseType}.ogg`),
    ).then((data) => this.ensureContext().decodeAudioData(data))
    this.buffers.set(noiseType, loading)
    loading.catch(() => this.buffers.delete(noiseType))
    return loading
  }
}
