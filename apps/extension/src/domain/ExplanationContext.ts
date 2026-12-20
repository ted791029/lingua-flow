import type { ExplanationContext as CoreExplanationContext } from 'core'

/**
 * 請 AI 解釋時附上的上下文：選取內容所屬的字幕句與前後各一句（沒有時為 null）。
 * 欄位與 core 的定義相同，送給服務時以這三個欄位序列化。
 */
export class ExplanationContext implements CoreExplanationContext {
  constructor(
    readonly previousSentence: string | null,
    readonly subtitleSentence: string,
    readonly nextSentence: string | null,
  ) {}

  /** 上下文的句子，依序為前一句、所屬的字幕句、後一句（沒有的略過）。 */
  getSentences(): string[] {
    return [
      this.previousSentence,
      this.subtitleSentence,
      this.nextSentence,
    ].filter((sentence): sentence is string => sentence !== null)
  }
}
