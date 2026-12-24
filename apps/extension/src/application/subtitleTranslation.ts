import type { MachineTranslator } from 'core'

/** 提前翻譯目前句後面的句數（R-10）。 */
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
 * 字幕句的翻譯排程（R-10）：目前句最優先，其次依序翻譯後面 10 句；跳轉時捨棄還沒開始的工作。
 * 結果以「語言對＋原文」為鍵保存在記憶體。
 */
export class SubtitleTranslation {
  private readonly cache = new Map<string, string>()
  private readonly failed = new Set<string>()
  private readonly unavailablePairs = new Set<string>()
  /** 要等使用者在頁面上操作後才能開始翻譯的語言對（R-10）。 */
  private readonly awaitingPairs = new Set<string>()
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

  /** 依目前句排程：目前句先翻，再翻後面的句子；上一次排程還沒開始的工作捨棄。 */
  schedule(
    texts: readonly string[],
    currentIndex: number,
    sourceLanguage: string,
    targetLanguage: string,
  ): void {
    this.generation += 1
    const generation = this.generation
    const pair = `${sourceLanguage}>${targetLanguage}`
    if (this.unavailablePairs.has(pair)) {
      return
    }
    // 下次播放到失敗的那一句時再試
    this.failed.delete(`${pair}|${texts[currentIndex]}`)
    const queue = texts
      .slice(currentIndex, currentIndex + 1 + LOOKAHEAD_SENTENCES)
      .filter((text) => !this.cache.has(`${pair}|${text}`))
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
        const result = await this.translator.translate({
          text,
          sourceLanguage: source,
          targetLanguage: target,
        })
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
          // 只有這一句失敗：不影響語言對，下次播放到這一句時再試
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
