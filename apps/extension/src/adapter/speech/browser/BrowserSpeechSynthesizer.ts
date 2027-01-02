import { PronunciationResult, Voice, type SpeechSynthesizer } from 'core'

/** 語音清單在這段時間後仍是空的，視為沒有語音（20261225-153844/UI-02「不能發音」）。 */
const VOICES_TIMEOUT_MS = 1000
/** 送出後這段時間內沒有開始念，視為失敗（20261225-153844/R-06）。 */
const START_TIMEOUT_MS = 5000

/** 瀏覽器內建的發音（Web Speech API）；和網站的實作各自一份。 */
export class BrowserSpeechSynthesizer implements SpeechSynthesizer {
  private readonly synthesis: SpeechSynthesis = window.speechSynthesis
  private readonly natives = new WeakMap<Voice, SpeechSynthesisVoice>()
  private readonly listeners = new Set<() => void>()
  private timedOut = false
  /** 正在念的那一次的結束方式；沒有在念時為 null。 */
  private finishActive: ((result: PronunciationResult) => void) | null = null
  /** 念的途中保留參照，避免瀏覽器提早回收而收不到事件。 */
  private utterance: SpeechSynthesisUtterance | null = null

  constructor() {
    this.synthesis.addEventListener('voiceschanged', () => this.notify())
    // 讓瀏覽器開始載入語音清單
    this.synthesis.getVoices()
    window.setTimeout(() => {
      this.timedOut = true
      this.notify()
    }, VOICES_TIMEOUT_MS)
  }

  voices(): readonly Voice[] {
    return this.synthesis.getVoices().map((native) => {
      const voice = new Voice(
        native.lang,
        native.voiceURI,
        native.name,
        native.localService,
        native.default,
      )
      this.natives.set(voice, native)
      return voice
    })
  }

  voicesKnown(): boolean {
    return this.timedOut || this.synthesis.getVoices().length > 0
  }

  onVoicesChanged(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  speak(text: string, voice: Voice): Promise<PronunciationResult> {
    const native = this.natives.get(voice)
    if (native === undefined) {
      return Promise.resolve(PronunciationResult.FAILED)
    }
    if (!voice.isLocal() && !navigator.onLine) {
      return Promise.resolve(PronunciationResult.OFFLINE)
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = native
    utterance.lang = native.lang
    this.utterance = utterance
    return new Promise((resolve) => {
      const finish = (result: PronunciationResult) => {
        window.clearTimeout(timer)
        if (this.finishActive === finish) {
          this.finishActive = null
        }
        resolve(result)
      }
      const timer = window.setTimeout(() => {
        finish(PronunciationResult.FAILED)
        this.synthesis.cancel()
      }, START_TIMEOUT_MS)
      utterance.onstart = () => window.clearTimeout(timer)
      utterance.onend = () => finish(PronunciationResult.SPOKEN)
      utterance.onerror = (event) =>
        finish(
          event.error === 'interrupted' || event.error === 'canceled'
            ? PronunciationResult.STOPPED
            : PronunciationResult.FAILED,
        )
      this.finishActive = finish
      this.synthesis.speak(utterance)
    })
  }

  stop(): void {
    // 有些瀏覽器停止時不送事件，先自行結束
    this.finishActive?.(PronunciationResult.STOPPED)
    this.utterance = null
    this.synthesis.cancel()
  }

  private notify(): void {
    for (const listener of [...this.listeners]) {
      listener()
    }
  }
}
