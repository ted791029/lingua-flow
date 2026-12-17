/** 機器翻譯的請求：來源語言與目標語言以 BCP 47 語言標籤表示。 */
export interface MachineTranslationRequest {
  readonly text: string
  readonly sourceLanguage: string
  readonly targetLanguage: string
}

/** 機器翻譯的結果：翻譯成功，或這組語言在這個瀏覽器無法翻譯。 */
export type MachineTranslation =
  | { readonly status: 'translated'; readonly text: string }
  | { readonly status: 'unavailable' }

/** 機器翻譯的 port：實作必須在瀏覽器內完成翻譯，不得把內容送到任何服務。 */
export interface MachineTranslator {
  translate(request: MachineTranslationRequest): Promise<MachineTranslation>
}
