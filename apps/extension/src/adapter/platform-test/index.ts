// 建置模式 `test` 時取代 adapter/platform/index.ts（別名 `#platform`），匯出相同的工廠（R-17、R-20）
import type { Clock } from '../../application/port/Clock'
import type { MediaSampler } from '../../application/port/MediaSampler'
import type { Microphone } from '../../application/port/Microphone'
import type { SpeechRecognizer } from '../../application/port/SpeechRecognizer'
import type { SpeechSynthesizer } from 'core'
import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'
import { fakeClock } from './fakeClock'
import { fakeMicrophone } from './fakeMicrophone'
import { fakeSpeech } from './fakeSpeech'
import { fakeSpeechRecognizer } from './fakeSpeechRecognizer'
import { VideoMediaSampler } from '../platform/videoMediaSampler'
import { relayEndpoint } from './relayEndpoint'

export {
  connectNoiseOutput,
  loadNoiseData,
  prepareNoiseOutput,
  type NoiseKind,
} from './noiseAudio'
export {
  connectVideoSoundOutput,
  connectVideoSource,
  prepareVideoSoundOutput,
  reportVideoSound,
  type VideoSoundKind,
} from './videoSound'

export function createClock(): Clock {
  return fakeClock
}

// 與正式版相同：讀假頁面的 video 元素，影片位置與暫停由測試操作假頁面決定
export function createMediaSampler(
  findVideo: () => HTMLVideoElement | null,
): MediaSampler {
  return new VideoMediaSampler(findVideo)
}

export function createServiceEndpoint(): ServiceEndpoint {
  return relayEndpoint
}

export function createMicrophone(): Microphone {
  return fakeMicrophone
}

export function createSpeechRecognizer(): SpeechRecognizer {
  return fakeSpeechRecognizer
}

export function createSpeechSynthesizer(): SpeechSynthesizer {
  return fakeSpeech
}

/** 補送進行中時在 `html` 元素標示 `data-linguaflow-flushing`，讓測試知道插件是否完成補送（測試版專用）。 */
export function reportFlushing(busy: boolean): void {
  document.documentElement.setAttribute(
    'data-linguaflow-flushing',
    String(busy),
  )
}

/** 內容腳本定時請背景服務補送暫存：依假時鐘，讓測試控制補送的時機（測試版專用）。 */
export function scheduleResend(clock: Clock, resend: () => void): void {
  clock.setInterval(resend, 30_000)
}
