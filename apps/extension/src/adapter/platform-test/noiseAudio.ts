// 建置模式 `test` 時取代 adapter/platform/noiseAudio.ts：讀取可由測試控制成失敗，輸出前多接一個 `AnalyserNode`，
// 把量到的結果寫在 `[data-testid="ext-noise-output"]` 上（20261223-190509/R-05、UI-05「測試版提供的讀值」）
import {
  loadNoiseData as loadFromExtension,
  type NoiseKind,
} from '../platform/noiseAudio'
import { onTestCommand } from './testControl'

export type { NoiseKind }

const REPORT_INTERVAL_MS = 50

interface Playing {
  readonly node: GainNode
  readonly kind: NoiseKind
  readonly analyser: AnalyserNode
}

let failing = false
let playing: Playing | null = null
let readout: HTMLElement | null = null

// `action` 為 `fail` 時讀取音檔一律失敗，`restore` 恢復；換影片後維持
onTestCommand('noiseAudio', (command) => {
  failing = command.action === 'fail'
})

export async function loadNoiseData(url: string): Promise<ArrayBuffer> {
  if (failing) {
    throw new Error('測試控制：讀取噪音音檔失敗')
  }
  return loadFromExtension(url)
}

function round(value: number): string {
  return String(Number(value.toFixed(4)))
}

function rms(analyser: AnalyserNode): number {
  const samples = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(samples)
  let sum = 0
  for (const sample of samples) {
    sum += sample * sample
  }
  return Math.sqrt(sum / samples.length)
}

function report(): void {
  if (readout === null) {
    return
  }
  // 暫停中的 AudioContext 不再更新 analyser 的內容，視為沒有在播放
  const current = playing?.node.context.state === 'running' ? playing : null
  readout.setAttribute('data-noise-type', current?.kind ?? 'none')
  readout.dataset.noiseGain = current ? round(current.node.gain.value) : '0'
  readout.dataset.noiseLevel = current ? round(rms(current.analyser)) : '0'
}

export function prepareNoiseOutput(): void {
  if (readout !== null) {
    return
  }
  readout = document.createElement('div')
  readout.dataset.testid = 'ext-noise-output'
  readout.hidden = true
  document.documentElement.append(readout)
  report()
  setInterval(report, REPORT_INTERVAL_MS)
}

export function connectNoiseOutput(
  node: GainNode,
  kind: NoiseKind,
): () => void {
  prepareNoiseOutput()
  const analyser = node.context.createAnalyser()
  node.connect(analyser)
  analyser.connect(node.context.destination)
  const current: Playing = { node, kind, analyser }
  playing = current
  return () => {
    node.disconnect()
    analyser.disconnect()
    if (playing === current) {
      playing = null
      report()
    }
  }
}
