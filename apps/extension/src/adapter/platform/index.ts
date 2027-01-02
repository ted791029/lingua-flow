// 以別名 `#platform` 取用；建置模式 `test` 時換成 adapter/platform-test/index.ts（R-17、R-20）
import type { SpeechSynthesizer } from 'core'
import type { Clock } from '../../application/port/Clock'
import type { MediaSampler } from '../../application/port/MediaSampler'
import type { Microphone } from '../../application/port/Microphone'
import type { SpeechRecognizer } from '../../application/port/SpeechRecognizer'
import type { ServiceEndpoint } from '../../application/port/ServiceEndpoint'
import { BrowserMicrophone } from '../microphone/BrowserMicrophone'
import { BrowserSpeechSynthesizer } from '../speech/browser/BrowserSpeechSynthesizer'
import { WebSpeechRecognizer } from '../speech/webspeech/WebSpeechRecognizer'
import { FixedServiceEndpoint } from './serviceEndpoint'
import { SystemClock } from './systemClock'
import { VideoMediaSampler } from './videoMediaSampler'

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
  return new SystemClock()
}

export function createMediaSampler(
  findVideo: () => HTMLVideoElement | null,
): MediaSampler {
  return new VideoMediaSampler(findVideo)
}

export function createServiceEndpoint(): ServiceEndpoint {
  return new FixedServiceEndpoint()
}

/** 補送進行中的狀態通知（只有測試版使用）；正式版不做事。 */
export function reportFlushing(busy: boolean): void {
  void busy
  // 正式版沒有觀察者
}

export function createMicrophone(): Microphone {
  return new BrowserMicrophone()
}

export function createSpeechSynthesizer(): SpeechSynthesizer {
  return new BrowserSpeechSynthesizer()
}

export function createSpeechRecognizer(): SpeechRecognizer {
  return new WebSpeechRecognizer()
}

/** 正式版由背景服務的 `chrome.alarms` 定時補送，內容腳本不另外排程（R-07）。 */
export function scheduleResend(clock: Clock, resend: () => void): void {
  void clock
  void resend
}
