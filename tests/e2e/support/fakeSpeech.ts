// 假的發音：替換網站分頁的 `window.speechSynthesis` 與 `window.SpeechSynthesisUtterance`，不發出聲音
// （specs/truth/features/frontend/dsl.md「假的發音」、20261225-153844/R-09）。
import type { BrowserContext, Page } from '@playwright/test'
import { BACKEND_URL } from './env'

export interface FakeVoice {
  /** 畫面上顯示的名稱；沒有指定時是語言標籤加上 `local` 或 `online`。 */
  readonly name?: string
  /** 識別（`voiceURI`），要和名稱不同；沒有指定時由名稱組成。 */
  readonly voiceURI?: string
  /** 含地區的語言標籤。 */
  readonly lang: string
  readonly local: boolean
  readonly isDefault: boolean
}

export interface FakeSpeechConfig {
  readonly voices: readonly FakeVoice[]
  /** 開始念之後多久念完（毫秒）。 */
  readonly durationMs: number
  /** 使用線上語音時不送出任何事件。 */
  readonly onlineSilent: boolean
  /** `navigator.onLine` 為 false。 */
  readonly offline: boolean
}

/** 一次 `speak()` 的紀錄；時間是頁面內不受 `page.clock` 影響的真實時間。 */
export interface SpeechRecord {
  readonly text: string
  readonly lang: string
  readonly voice: {
    readonly name: string
    readonly voiceURI: string
    readonly lang: string
    readonly local: boolean
  } | null
  readonly calledAt: number
  readonly startedAt: number | null
  readonly endedAt: number | null
  readonly cancelledAt: number | null
}

/** 預設每種學習語言各有一個本機語音。 */
export const DEFAULT_SPEECH: FakeSpeechConfig = {
  voices: ['en-US', 'ja-JP', 'ko-KR', 'fr-FR', 'zh-TW', 'zh-CN'].map(
    (lang) => ({ lang, local: true, isDefault: false }),
  ),
  durationMs: 1_000,
  onlineSilent: false,
  offline: false,
}

interface FakeWindow {
  __realNow: () => number
  __realFrame: (callback: () => void) => number
  __fakeSpeech?: {
    configure(config: FakeSpeechConfig): void
    readonly records: SpeechRecord[]
  }
}

interface InstallOptions {
  readonly origin: string
  readonly config: FakeSpeechConfig
}

/** 在頁面中執行，不能引用外面的變數。 */
function install({ origin, config: initial }: InstallOptions): void {
  if (window.location.origin !== origin) {
    return
  }
  // 在 page.clock 介入之前保留真正的時鐘與計時器
  const realNow = performance.now.bind(performance)
  const realTimeout = window.setTimeout.bind(window)
  const clearRealTimeout = window.clearTimeout.bind(window)
  const scope = window as unknown as FakeWindow
  scope.__realNow = realNow
  scope.__realFrame = window.requestAnimationFrame.bind(window)

  const START_MS = 50
  let config = initial
  const records: { -readonly [K in keyof SpeechRecord]: SpeechRecord[K] }[] = []
  const target = new EventTarget()
  interface Active {
    readonly utterance: FakeUtterance
    readonly record: (typeof records)[number]
    timers: number[]
  }
  let active: Active[] = []

  class FakeUtterance {
    voice: {
      name: string
      voiceURI: string
      lang: string
      localService: boolean
    } | null = null
    lang = ''
    onstart: ((event: unknown) => void) | null = null
    onend: ((event: unknown) => void) | null = null
    onerror: ((event: unknown) => void) | null = null
    constructor(readonly text: string) {}
  }

  const voices = () =>
    config.voices.map((voice) => {
      const name =
        voice.name ?? `${voice.lang} ${voice.local ? 'local' : 'online'}`
      return {
        lang: voice.lang,
        localService: voice.local,
        default: voice.isDefault,
        name,
        voiceURI: voice.voiceURI ?? `fake-voice:${name}`,
      }
    })

  const changed = () => {
    target.dispatchEvent(new Event('voiceschanged'))
  }

  const synthesis = {
    getVoices: voices,
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
    speak(utterance: FakeUtterance) {
      const voice = utterance.voice
      const record = {
        text: utterance.text,
        lang: utterance.lang,
        voice:
          voice === null
            ? null
            : {
                name: voice.name,
                voiceURI: voice.voiceURI,
                lang: voice.lang,
                local: voice.localService,
              },
        calledAt: realNow(),
        startedAt: null as number | null,
        endedAt: null as number | null,
        cancelledAt: null as number | null,
      }
      records.push(record)
      const entry: Active = { utterance, record, timers: [] }
      active.push(entry)
      const online = voice !== null && !voice.localService
      if (online && (config.onlineSilent || !navigator.onLine)) {
        return
      }
      entry.timers.push(
        realTimeout(() => {
          record.startedAt = realNow()
          utterance.onstart?.({})
          entry.timers.push(
            realTimeout(() => {
              record.endedAt = realNow()
              active = active.filter((item) => item !== entry)
              utterance.onend?.({})
            }, config.durationMs),
          )
        }, START_MS),
      )
    },
    cancel() {
      const stopped = active
      active = []
      for (const entry of stopped) {
        entry.timers.forEach(clearRealTimeout)
        entry.record.cancelledAt = realNow()
        entry.utterance.onerror?.({
          error: entry.record.startedAt === null ? 'canceled' : 'interrupted',
        })
      }
    },
    pause() {},
    resume() {},
  }

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: synthesis,
  })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: FakeUtterance,
  })
  const applyOnline = () => {
    Object.defineProperty(Navigator.prototype, 'onLine', {
      configurable: true,
      get: () => !config.offline,
    })
  }
  applyOnline()
  scope.__fakeSpeech = {
    records,
    configure(next) {
      config = next
      changed()
    },
  }
  realTimeout(changed, 20)
}

function configure(config: FakeSpeechConfig): void {
  ;(window as unknown as FakeWindow).__fakeSpeech?.configure(config)
}

/** 網站分頁載入前換上假的發音；要在第一次使用 `page.clock` 之前呼叫。 */
export async function installFakeSpeech(
  context: BrowserContext,
  config: FakeSpeechConfig,
): Promise<void> {
  await context.addInitScript(install, { origin: BACKEND_URL, config })
}

/** 更改語音的設定：之後載入的分頁帶入，已開啟的網站分頁直接更改並觸發 `voiceschanged`。 */
export async function configureFakeSpeech(
  context: BrowserContext,
  config: FakeSpeechConfig,
): Promise<void> {
  await context.addInitScript(configure, config)
  for (const page of context.pages()) {
    if (page.url().startsWith(BACKEND_URL)) {
      await page.evaluate(configure, config)
    }
  }
}

/** 這個分頁載入以來的發音紀錄。 */
export function speechRecords(page: Page): Promise<SpeechRecord[]> {
  return page.evaluate(
    () => (window as unknown as FakeWindow).__fakeSpeech?.records ?? [],
  )
}

/** 頁面內不受 `page.clock` 影響的真實時間。 */
export function realNow(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as FakeWindow).__realNow())
}
