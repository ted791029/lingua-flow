import { PronunciationResult, Voice, type SpeechSynthesizer } from 'core'
import { onTestCommand } from './testControl'

// 設定與紀錄的格式和網站的假發音（tests/e2e/support/fakeSpeech.ts）相同。

interface FakeVoice {
  /** 畫面上顯示的名稱；沒有指定時是語言標籤加上 `local` 或 `online`。 */
  readonly name?: string
  /** 識別（`voiceURI`），要和名稱不同；沒有指定時由名稱組成。 */
  readonly voiceURI?: string
  /** 含地區的語言標籤。 */
  readonly lang: string
  readonly local: boolean
  readonly isDefault: boolean
}

interface FakeSpeechConfig {
  readonly voices: readonly FakeVoice[]
  /** 開始念之後多久念完（毫秒）。 */
  readonly durationMs: number
  /** 使用線上語音時不送出任何事件。 */
  readonly onlineSilent: boolean
  /** 電腦沒有連上網路。 */
  readonly offline: boolean
}

/** 實際使用的語音：名稱與識別已補齊。 */
interface UsedVoice {
  readonly name: string
  readonly voiceURI: string
  readonly lang: string
  readonly local: boolean
}

/** 一次 `speak()` 的紀錄；時間是內容腳本中不受假時鐘影響的真實時間。 */
interface SpeechRecord {
  readonly text: string
  readonly lang: string
  readonly voice: UsedVoice
  readonly calledAt: number
  startedAt: number | null
  endedAt: number | null
  cancelledAt: number | null
}

interface Active {
  readonly record: SpeechRecord
  readonly finish: (result: PronunciationResult) => void
}

/** 和網站的假發音相同的開始時間。 */
const START_MS = 50
/** 和正式版相同的時限：清單仍是空的視為沒有語音、沒有開始念視為失敗。 */
const VOICES_TIMEOUT_MS = 1000
const START_TIMEOUT_MS = 5000
/** 發音紀錄寫在 `html` 元素上讓測試讀取。 */
const RECORDS_ATTRIBUTE = 'data-linguaflow-speech'
const NOW_ATTRIBUTE = 'data-linguaflow-speech-now'

/** 預設每種學習語言各有一個本機語音。 */
const DEFAULT_CONFIG: FakeSpeechConfig = {
  voices: ['en-US', 'ja-JP', 'ko-KR', 'fr-FR', 'zh-TW', 'zh-CN'].map(
    (lang) => ({ lang, local: true, isDefault: false }),
  ),
  durationMs: 1_000,
  onlineSilent: false,
  offline: false,
}

/** 測試版的發音：不發出聲音，以 `voice` 控制語音清單與故障，並記下念了什麼。 */
class FakeSpeechSynthesizer implements SpeechSynthesizer {
  private config = DEFAULT_CONFIG
  private readonly used = new WeakMap<Voice, UsedVoice>()
  private readonly listeners = new Set<() => void>()
  private readonly records: SpeechRecord[] = []
  private readonly active = new Set<Active>()
  private timedOut = false

  constructor() {
    // 清單在載入時就完整，之後照常通知一次
    setTimeout(() => this.notify(), 20)
    setTimeout(() => {
      this.timedOut = true
      this.notify()
    }, VOICES_TIMEOUT_MS)
  }

  voices(): readonly Voice[] {
    return this.config.voices.map((fake) => {
      const name =
        fake.name ?? `${fake.lang} ${fake.local ? 'local' : 'online'}`
      const voiceURI = fake.voiceURI ?? `fake-voice:${name}`
      const voice = new Voice(
        fake.lang,
        voiceURI,
        name,
        fake.local,
        fake.isDefault,
      )
      this.used.set(voice, {
        name,
        voiceURI,
        lang: fake.lang,
        local: fake.local,
      })
      return voice
    })
  }

  voicesKnown(): boolean {
    return this.timedOut || this.config.voices.length > 0
  }

  onVoicesChanged(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  speak(text: string, voice: Voice): Promise<PronunciationResult> {
    const used = this.used.get(voice)
    if (used === undefined) {
      return Promise.resolve(PronunciationResult.FAILED)
    }
    if (!used.local && this.config.offline) {
      return Promise.resolve(PronunciationResult.OFFLINE)
    }
    const record: SpeechRecord = {
      text,
      lang: used.lang,
      voice: used,
      calledAt: performance.now(),
      startedAt: null,
      endedAt: null,
      cancelledAt: null,
    }
    this.records.push(record)
    this.report()
    const { durationMs, onlineSilent } = this.config
    return new Promise((resolve) => {
      let timer: ReturnType<typeof setTimeout>
      const entry: Active = {
        record,
        finish: (result) => {
          clearTimeout(timer)
          this.active.delete(entry)
          resolve(result)
        },
      }
      this.active.add(entry)
      if (!used.local && onlineSilent) {
        timer = setTimeout(() => {
          entry.finish(PronunciationResult.FAILED)
          record.cancelledAt = performance.now()
          this.stop()
          this.report()
        }, START_TIMEOUT_MS)
        return
      }
      timer = setTimeout(() => {
        record.startedAt = performance.now()
        this.report()
        timer = setTimeout(() => {
          record.endedAt = performance.now()
          this.report()
          entry.finish(PronunciationResult.SPOKEN)
        }, durationMs)
      }, START_MS)
    })
  }

  stop(): void {
    for (const entry of [...this.active]) {
      entry.record.cancelledAt = performance.now()
      entry.finish(PronunciationResult.STOPPED)
    }
    this.report()
  }

  configure(config: FakeSpeechConfig): void {
    this.config = config
    this.notify()
  }

  private notify(): void {
    for (const listener of [...this.listeners]) {
      listener()
    }
  }

  private report(): void {
    writeAttribute(RECORDS_ATTRIBUTE, JSON.stringify(this.records))
  }
}

/** 背景服務沒有 `document`。 */
function writeAttribute(name: string, value: string): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute(name, value)
  }
}

export const fakeSpeech = new FakeSpeechSynthesizer()

onTestCommand('voice', (command) => {
  if (command.action === 'configure') {
    fakeSpeech.configure(command.config as FakeSpeechConfig)
  } else if (command.action === 'now') {
    writeAttribute(NOW_ATTRIBUTE, String(performance.now()))
  }
})
