/** 請 AI 解釋時附上的上下文：選取內容所屬的字幕句與前後各一句（沒有時為 null）。 */
export interface ExplanationContext {
  readonly previousSentence: string | null
  readonly subtitleSentence: string
  readonly nextSentence: string | null
}
