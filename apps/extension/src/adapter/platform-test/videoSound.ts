// 建置模式 `test` 時取代 adapter/platform/videoSound.ts：接入可由測試控制成失敗，輸出前多接一個 `AnalyserNode`，
// 把量到的結果寫在 `[data-testid="ext-video-sound-output"]` 上（20261225-154448/R-05、UI-03「測試版提供的讀值」）
import {
  connectVideoSource as connectFromPage,
  type VideoSoundKind,
} from '../platform/videoSound'
import { onTestCommand } from './testControl'

export type { VideoSoundKind }

const REPORT_INTERVAL_MS = 50
/** 假 YouTube 頁面影片的兩個固定音（Hz）。 */
const LOW_HZ = 200
const HIGH_HZ = 3000
const FFT_SIZE = 4096
/** 固定音前後一併查看的頻率格數。 */
const BIN_SPREAD = 2
const FLOOR_DB = -100

let failing = false
let kind: VideoSoundKind = 'original'
/** 最後一次接到輸出的量測節點；還沒接入時為 `null`。 */
let analyser: AnalyserNode | null = null
const analysers = new WeakMap<BaseAudioContext, AnalyserNode>()
let readout: HTMLElement | null = null

// `action` 為 `fail` 時接入影片聲音一律失敗，`restore` 恢復；換影片後維持
onTestCommand('videoSound', (command) => {
  failing = command.action === 'fail'
})

export function connectVideoSource(
  context: AudioContext,
  video: HTMLMediaElement,
): MediaElementAudioSourceNode {
  if (failing) {
    // 與影片聲音已被其他插件接走時相同的錯誤
    throw new DOMException('測試控制：接入影片聲音失敗', 'InvalidStateError')
  }
  return connectFromPage(context, video)
}

/** 指定頻率附近量到的最大音量（分貝）。 */
function levelAt(
  spectrum: Float32Array,
  sampleRate: number,
  frequency: number,
): string {
  const center = Math.round((frequency * FFT_SIZE) / sampleRate)
  const nearby = spectrum.subarray(center - BIN_SPREAD, center + BIN_SPREAD + 1)
  const level = Math.max(FLOOR_DB, ...nearby)
  return String(Number(level.toFixed(4)))
}

function report(): void {
  if (readout === null) {
    return
  }
  readout.dataset.videoSound = analyser === null ? 'original' : kind
  if (analyser === null) {
    readout.dataset.videoSoundLow = 'none'
    readout.dataset.videoSoundHigh = 'none'
    return
  }
  const { context } = analyser
  const spectrum = new Float32Array(analyser.frequencyBinCount)
  // 暫停中的 AudioContext 不再更新 analyser 的內容，視為沒有聲音
  if (context.state === 'running') {
    analyser.getFloatFrequencyData(spectrum)
  } else {
    spectrum.fill(FLOOR_DB)
  }
  const { sampleRate } = context
  readout.dataset.videoSoundLow = levelAt(spectrum, sampleRate, LOW_HZ)
  readout.dataset.videoSoundHigh = levelAt(spectrum, sampleRate, HIGH_HZ)
}

export function prepareVideoSoundOutput(): void {
  if (readout !== null) {
    return
  }
  readout = document.createElement('div')
  readout.dataset.testid = 'ext-video-sound-output'
  readout.hidden = true
  document.documentElement.append(readout)
  report()
  setInterval(report, REPORT_INTERVAL_MS)
}

/** 同一個 `AudioContext` 的輸出共用一個量測節點，量到的是實際送出的聲音。 */
function analyserOf(context: BaseAudioContext): AnalyserNode {
  let existing = analysers.get(context)
  if (existing === undefined) {
    existing = context.createAnalyser()
    existing.fftSize = FFT_SIZE
    // 每次讀值只反映目前的聲音，不與先前的結果平均
    existing.smoothingTimeConstant = 0
    existing.connect(context.destination)
    analysers.set(context, existing)
  }
  return existing
}

export function connectVideoSoundOutput(node: AudioNode): void {
  prepareVideoSoundOutput()
  analyser = analyserOf(node.context)
  node.connect(analyser)
}

export function reportVideoSound(next: VideoSoundKind): void {
  kind = next
  report()
}
