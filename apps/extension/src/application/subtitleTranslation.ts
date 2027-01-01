import type { MachineTranslation, MachineTranslator } from 'core'
import type { DisplaySentence } from '../domain/DisplaySentence'

/** 提前翻譯目前字幕句後面的句數（R-10）。 */
const LOOKAHEAD_SENTENCES = 10
/** 記憶體中保存的翻譯上限（R-10）。 */
const CACHE_LIMIT = 2000

export type TranslationOutcome =
  | { readonly status: 'translated'; readonly text: string }
  | { readonly status: 'pending' }
  | { readonly status: 'awaitingGesture' }
  | { readonly status: 'unavailable' }
  | { readonly status: 'failed' }

/**
 * 播放到 `current` 時要翻譯的原文，依先後：目前這條、同一個字幕句的其餘各條、後面 10 個字幕句的各條；
 * 相同的只有一段。整句翻譯要分給各條時，整句後面接著各條的原文（20261230-233539/R-03）。
 */
export function textsToTranslate(
  displays: readonly DisplaySentence[],
  current: DisplaySentence,
): readonly string[] {
  const within = (first: number, last: number) =>
    displays.filter(
      ({ sentenceIndex }) => sentenceIndex >= first && sentenceIndex <= last,
    )
  const own = current.sentenceIndex
  return [
    ...new Set(
      [
        current,
        ...within(own, own),
        ...within(own + 1, own + LOOKAHEAD_SENTENCES),
      ].flatMap((display) => {
        const unit = display.getTranslationUnit()
        return [unit.getOriginal(), ...unit.getPieces()]
      }),
    ),
  ]
}

/**
 * 字幕的翻譯排程（R-10）：依給的順序翻譯，排在最前面的是目前這條；跳轉時捨棄還沒開始的工作。
 * 結果以「語言對＋原文」為鍵保存在記憶體。
 */
export class SubtitleTranslation {
  private readonly cache = new Map<string, string>()
  private readonly failed = new Set<string>()
  private readonly unavailablePairs = new Set<string>()
  /** 要等使用者在頁面上操作後才能開始翻譯的語言對（R-10）。 */
  private readonly awaitingPairs = new Set<string>()
  /** 正在翻譯的原文：排程改變後又輪到同一段時等同一個結果，不重複翻譯。 */
  private readonly inProgress = new Map<string, Promise<MachineTranslation>>()
  private generation = 0
  private readonly listeners = new Set<() => void>()

  constructor(private readonly translator: MachineTranslator) {}

  onChange(listener: () => void): void {
    this.listeners.add(listener)
  }

  lookup(
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
  ): TranslationOutcome {
    const pair = `${sourceLanguage}>${targetLanguage}`
    const key = `${pair}|${text}`
    const translated = this.cache.get(key)
    if (translated !== undefined) {
      return { status: 'translated', text: translated }
    }
    if (this.unavailablePairs.has(pair)) {
      return { status: 'unavailable' }
    }
    if (this.failed.has(key)) {
      return { status: 'failed' }
    }
    if (this.awaitingPairs.has(pair)) {
      return { status: 'awaitingGesture' }
    }
    return { status: 'pending' }
  }

  /** 翻譯失敗過的句子下次排程時再試。 */
  retry(text: string, sourceLanguage: string, targetLanguage: string): void {
    this.failed.delete(`${sourceLanguage}>${targetLanguage}|${text}`)
  }

  /** 使用者在頁面上操作了：等待中的語言對可以再試，回傳原本有沒有在等待。 */
  userActed(): boolean {
    const wasAwaiting = this.awaitingPairs.size > 0
    this.awaitingPairs.clear()
    return wasAwaiting
  }

  /** 依序翻譯 `texts`，第一段是目前這條；上一次排程還沒開始的工作捨棄。 */
  schedule(
    texts: readonly string[],
    sourceLanguage: string,
    targetLanguage: string,
  ): void {
    this.generation += 1
    const generation = this.generation
    const pair = `${sourceLanguage}>${targetLanguage}`
    if (this.unavailablePairs.has(pair)) {
      return
    }
    // 下次播放到失敗的那一條時再試
    this.failed.delete(`${pair}|${texts[0]}`)
    const queue = texts.filter((text) => !this.cache.has(`${pair}|${text}`))
    void this.run(queue, generation, sourceLanguage, targetLanguage)
  }

  private async run(
    queue: readonly string[],
    generation: number,
    source: string,
    target: string,
  ): Promise<void> {
    const pair = `${source}>${target}`
    for (const text of queue) {
      if (generation !== this.generation) {
        return
      }
      const key = `${pair}|${text}`
      try {
        const result = await this.translate(key, text, source, target)
        if (result.status === 'unavailable') {
          this.unavailablePairs.add(pair)
          this.notify()
          return
        }
        if (result.status === 'awaitingGesture') {
          if (generation === this.generation) {
            this.awaitingPairs.add(pair)
            this.notify()
          }
          return
        }
        if (result.status === 'failed') {
          // 只有這一段失敗：不影響語言對，下次播放到這一條時再試
          this.failed.add(key)
        } else {
          this.awaitingPairs.delete(pair)
          this.remember(key, result.text)
        }
      } catch {
        this.failed.add(key)
      }
      this.notify()
    }
  }

  private translate(
    key: string,
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<MachineTranslation> {
    let translating = this.inProgress.get(key)
    if (translating === undefined) {
      translating = this.translator
        .translate({ text, sourceLanguage, targetLanguage })
        .finally(() => this.inProgress.delete(key))
      this.inProgress.set(key, translating)
    }
    return translating
  }

  private remember(key: string, translation: string): void {
    if (this.cache.size >= CACHE_LIMIT) {
      const oldest = this.cache.keys().next()
      if (oldest.done !== true) {
        this.cache.delete(oldest.value)
      }
    }
    this.cache.set(key, translation)
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }
}
