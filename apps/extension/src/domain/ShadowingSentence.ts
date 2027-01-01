import { Language } from 'core'
import type { DisplaySentence } from './DisplaySentence'

/** 只有這麼多個詞以下的顯示句併入下一句（FR-036）。 */
const SHORT_WORDS = 2
/** 與下一條有對白的顯示句間隔超過這個秒數時不併入。 */
const MAX_ABSORB_GAP_SECONDS = 3

/** 整份字幕的跟讀句範圍：去掉沒有對白的顯示句後，依序併入太短的顯示句。 */
export function groupForShadowing(
  displays: readonly DisplaySentence[],
): readonly (readonly DisplaySentence[])[] {
  const spoken = displays.filter((display) => display.hasDialogue())
  const groups: (readonly DisplaySentence[])[] = []
  let index = 0
  while (index < spoken.length) {
    const sentence = new ShadowingSentence(
      spoken.slice(index, index + 1),
      displays,
    )
    sentence.absorbShortSentences(spoken.slice(index + 1))
    groups.push(sentence.getDisplaySentences())
    index += sentence.getDisplaySentences().length
  }
  return groups
}

/** 目前的跟讀句：一條以上的顯示句，播完最後一條時停下。合併下一句時把下一句併進來。 */
export class ShadowingSentence {
  private counted = false
  private readonly displays: DisplaySentence[]

  constructor(
    displays: readonly DisplaySentence[],
    /** 整份字幕軌的顯示句（含沒有對白的），用來找出停下前下一條的開始時間。 */
    private readonly track: readonly DisplaySentence[],
  ) {
    this.displays = [...displays]
  }

  /**
   * 只有 2 個詞以下時併入後面相連的顯示句，直到併入超過 2 個詞的一條、
   * 後面沒有顯示句或間隔超過 3 秒（FR-036）。
   */
  absorbShortSentences(following: readonly DisplaySentence[]): void {
    let last = this.displays[this.displays.length - 1]
    for (const next of following.filter((display) => display.hasDialogue())) {
      if (
        last === undefined ||
        last.getWords().length > SHORT_WORDS ||
        last.gapTo(next) > MAX_ABSORB_GAP_SECONDS
      ) {
        return
      }
      this.displays.push(next)
      last = next
    }
  }

  /** 各條已準備好的翻譯，依順序，共用同一段的只列一次。 */
  translations(): string[] {
    return this.displaysByTranslation()
      .map((display) => display.getTranslation())
      .filter((translation) => translation !== null)
  }

  /** 各條的翻譯是否都準備好。 */
  isTranslationReady(): boolean {
    return this.displays.every((display) =>
      display.getTranslationUnit().isTranslationReady(),
    )
  }

  /** 每一段翻譯的第一條顯示句，依順序，共用同一段的只列一次。 */
  displaysByTranslation(): readonly DisplaySentence[] {
    return this.displays.filter(
      (display, index) =>
        !this.displays
          .slice(0, index)
          .some((earlier) => display.sharesTranslationWith(earlier)),
    )
  }

  getDisplaySentences(): readonly DisplaySentence[] {
    return this.displays
  }

  getLanguage(): Language {
    return new Language(this.displays[0]?.getLanguageTag() ?? '')
  }

  /** 第一條的開始（毫秒）。 */
  startTime(): number {
    return this.displays[0]?.startMs ?? 0
  }

  /** 停下的時間（毫秒）：最後一條說完的時間，下一條先開始時取下一條的開始。 */
  endTime(): number {
    const last = this.displays[this.displays.length - 1]
    if (last === undefined) {
      return 0
    }
    const spoken = last.speechEndMs()
    const next = this.track.find((display) => display.startMs > last.startMs)
    return next === undefined ? spoken : Math.min(spoken, next.startMs)
  }

  /** 位置（毫秒）是否在這一句的範圍內。 */
  contains(time: number): boolean {
    const last = this.displays[this.displays.length - 1]
    return last !== undefined && time >= this.startTime() && time < last.endMs
  }

  /** 是否排在 `other` 這幾條顯示句之後（用來找下一句）。 */
  precedes(other: readonly DisplaySentence[]): boolean {
    const last = this.displays[this.displays.length - 1]
    const first = other[0]
    return (
      last !== undefined && first !== undefined && first.startMs > last.startMs
    )
  }

  /** 合併下一句：併入它的顯示句，已計入的記號保留。 */
  merge(next: ShadowingSentence): void {
    this.displays.push(...next.displays)
  }

  isCounted(): boolean {
    return this.counted
  }

  markCounted(): void {
    this.counted = true
  }
}
