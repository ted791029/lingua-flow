import type { Language } from 'core'
import type { CancelTimer } from '../../application/port/Clock'
import type {
  RecognitionListener,
  SpeechRecognizer,
} from '../../application/port/SpeechRecognizer'
import { fakeClock } from './fakeClock'
import { fakeMicrophone } from './fakeMicrophone'
import { onTestCommand } from './testControl'

/** 開始後沒有聲音時，辨識自行結束的時間（實測值，20261221-205519/R-02）。 */
const NO_SPEECH_MS = 8000
/** 聽到聲音之後停頓多久，辨識自行結束（R-02）。 */
const SILENCE_AFTER_SPEECH_MS = 15000
/** 示範清單沒有列出的語言（R-03）。 */
const UNSUPPORTED: readonly string[] = ['ar', 'he']

/**
 * 測試版的語音辨識（20261221-205519/R-08）：以 `speech` 控制聽到的文字、連線與不支援的語言，
 * 沒有聲音的結束依假時鐘計時。
 */
export class FakeSpeechRecognizer implements SpeechRecognizer {
  private listener: RecognitionListener | null = null
  private heardText = ''
  private cancelSilence: CancelTimer | null = null
  private reachable = true
  private unsupported = new Set<string>(UNSUPPORTED)

  constructor() {
    fakeMicrophone.onUnplug(() => {
      const listener = this.finishSegment()
      listener?.failed('NO_MICROPHONE')
    })
  }

  async recognize(
    languageTag: string,
    listener: RecognitionListener,
  ): Promise<void> {
    this.finishSegment()
    const primary = (languageTag.split(/[-_]/)[0] ?? '').toLowerCase()
    if (this.unsupported.has(primary)) {
      listener.failed('LANGUAGE_UNSUPPORTED')
      return
    }
    if (!fakeMicrophone.startCapture()) {
      listener.failed(fakeMicrophone.failureReason())
      return
    }
    if (!this.reachable) {
      fakeMicrophone.endCapture()
      listener.failed('RECOGNIZER_UNREACHABLE')
      return
    }
    this.listener = listener
    this.heardText = ''
    this.waitForSilence(NO_SPEECH_MS)
  }

  async stop(): Promise<void> {
    this.finishSegment()
    fakeMicrophone.endCapture()
  }

  isSupported(language: Language): boolean {
    return !this.unsupported.has(language.getCode())
  }

  isReachable(): boolean {
    return this.reachable
  }

  /** 送出聽到的文字；沒有在辨識時忽略。 */
  say(text: string): void {
    if (this.listener === null) {
      return
    }
    this.heardText = this.heardText === '' ? text : `${this.heardText} ${text}`
    this.waitForSilence(SILENCE_AFTER_SPEECH_MS)
    this.listener.heard(this.heardText)
  }

  sayAfter(text: string, delayMs: number): void {
    fakeClock.setTimeout(() => this.say(text), delayMs)
  }

  setReachable(reachable: boolean): void {
    this.reachable = reachable
    if (!reachable && this.listener !== null) {
      const listener = this.finishSegment()
      fakeMicrophone.endCapture()
      listener?.failed('RECOGNIZER_UNREACHABLE')
    }
  }

  setUnsupported(languageCode: string): void {
    this.unsupported.add(languageCode)
  }

  reset(): void {
    this.finishSegment()
    this.reachable = true
    this.unsupported = new Set(UNSUPPORTED)
  }

  private waitForSilence(delayMs: number): void {
    this.cancelSilence?.()
    this.cancelSilence = fakeClock.setTimeout(() => {
      const listener = this.finishSegment()
      listener?.ended()
    }, delayMs)
  }

  private finishSegment(): RecognitionListener | null {
    const listener = this.listener
    this.listener = null
    this.cancelSilence?.()
    this.cancelSilence = null
    return listener
  }
}

export const fakeSpeechRecognizer = new FakeSpeechRecognizer()

onTestCommand('speech', (command) => {
  if (command.action === 'say' && typeof command.text === 'string') {
    if (typeof command.delayMs === 'number') {
      fakeSpeechRecognizer.sayAfter(command.text, command.delayMs)
    } else {
      fakeSpeechRecognizer.say(command.text)
    }
  } else if (command.action === 'disconnect') {
    fakeSpeechRecognizer.setReachable(false)
  } else if (command.action === 'reconnect') {
    fakeSpeechRecognizer.setReachable(true)
  } else if (command.action === 'unsupported') {
    fakeSpeechRecognizer.setUnsupported(String(command.language))
  } else if (command.action === 'reset') {
    fakeSpeechRecognizer.reset()
  }
})
