import type { Language } from 'core'
import type {
  RecognitionFailure,
  RecognitionListener,
  SpeechRecognizer,
} from '../../../application/port/SpeechRecognizer'
import { recognitionTagOf } from './languageTags'

interface RecognitionResultEvent {
  readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>>
}

/** `lib.dom` 沒有提供 `SpeechRecognition` 的型別，這裡只宣告用到的部分。 */
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: RecognitionResultEvent) => void) | null
  onerror: ((event: { readonly error: string }) => void) | null
  onend: (() => void) | null
  start(track: MediaStreamTrack): void
  stop(): void
  abort(): void
}

function recognitionConstructor(): (new () => Recognition) | undefined {
  const scope = globalThis as {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}

/** `no-speech`、`aborted` 與沒有列出的錯誤不是失敗，辨識結束後由使用端續接（R-01）。 */
const FAILURES: Readonly<Record<string, RecognitionFailure>> = {
  'audio-capture': 'NO_MICROPHONE',
  network: 'RECOGNIZER_UNREACHABLE',
  'service-not-allowed': 'RECOGNIZER_UNREACHABLE',
  'not-allowed': 'RECOGNIZER_UNREACHABLE',
  'language-not-supported': 'LANGUAGE_UNSUPPORTED',
}

/**
 * 瀏覽器內建的語音辨識（R-01）：自行取得麥克風音軌再交給辨識器，才能分辨沒有權限、沒有麥克風與
 * 連不上服務，也能在錄音中得知麥克風被拔除。一次錄音的各段辨識沿用同一個音軌。
 */
export class WebSpeechRecognizer implements SpeechRecognizer {
  private stream: MediaStream | null = null
  private recognition: Recognition | null = null
  private listener: RecognitionListener | null = null
  /** 按停止時等辨識送出最後結果。 */
  private finished: (() => void) | null = null
  private session = 0
  private reachable = true

  async recognize(
    languageTag: string,
    listener: RecognitionListener,
  ): Promise<void> {
    const tag = recognitionTagOf(languageTag)
    if (tag === null) {
      listener.failed('LANGUAGE_UNSUPPORTED')
      return
    }
    const Constructor = recognitionConstructor()
    if (Constructor === undefined) {
      listener.failed('RECOGNIZER_UNREACHABLE')
      return
    }
    this.listener = listener
    const session = this.session
    let stream = this.stream
    if (stream === null) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      } catch (error) {
        const name = error instanceof DOMException ? error.name : ''
        listener.failed(
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'NO_PERMISSION'
            : 'NO_MICROPHONE',
        )
        return
      }
      if (session !== this.session) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      this.stream = stream
      this.watch(stream)
    }
    const track = stream.getAudioTracks()[0]
    if (track === undefined) {
      this.fail('NO_MICROPHONE')
      return
    }
    const recognition = new Constructor()
    recognition.lang = tag
    recognition.continuous = true
    recognition.interimResults = true
    recognition.onresult = (event) => {
      this.reachable = true
      this.listener?.heard(
        Array.from(event.results, (result) => result[0]?.transcript ?? '')
          .join('')
          .trim(),
      )
    }
    recognition.onerror = (event) => {
      const failure = FAILURES[event.error]
      if (failure !== undefined && this.recognition === recognition) {
        this.reachable = failure !== 'RECOGNIZER_UNREACHABLE'
        this.fail(failure)
      }
    }
    recognition.onend = () => {
      if (this.recognition !== recognition) {
        return
      }
      this.recognition = null
      if (this.finished !== null) {
        this.finished()
        this.finished = null
      } else {
        this.listener?.ended()
      }
    }
    this.recognition = recognition
    try {
      recognition.start(track)
    } catch {
      this.fail('RECOGNIZER_UNREACHABLE')
    }
  }

  stop(): Promise<void> {
    this.session += 1
    const { recognition } = this
    const done =
      recognition === null
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            this.finished?.()
            this.finished = resolve
            // 先停辨識器再停音軌，最後的結果才會立刻送出（R-01）
            recognition.stop()
          })
    this.release()
    return done
  }

  isSupported(language: Language): boolean {
    return recognitionTagOf(language.getCode()) !== null
  }

  isReachable(): boolean {
    return this.reachable
  }

  private watch(stream: MediaStream): void {
    stream.getAudioTracks()[0]?.addEventListener('ended', () => {
      if (this.stream !== stream) {
        return
      }
      // 拔除麥克風或收回權限：以還有沒有麥克風分辨
      void navigator.mediaDevices.enumerateDevices().then((devices) => {
        if (this.stream === stream) {
          this.fail(
            devices.some((device) => device.kind === 'audioinput')
              ? 'NO_PERMISSION'
              : 'NO_MICROPHONE',
          )
        }
      })
    })
  }

  private fail(reason: RecognitionFailure): void {
    const { listener, recognition } = this
    this.session += 1
    this.recognition = null
    this.listener = null
    recognition?.abort()
    this.release()
    listener?.failed(reason)
  }

  /** 停止收音。 */
  private release(): void {
    this.stream?.getTracks().forEach((track) => track.stop())
    this.stream = null
  }
}
