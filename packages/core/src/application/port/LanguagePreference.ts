/** 取得的語言設定：母語與當前學習語言，尚未設定或選擇時為 null。 */
export interface LanguageSettings {
  readonly nativeLanguage: string | null
  readonly learningLanguage: string | null
}

/** 母語與學習語言的偏好：是否取得、是否已設定，以及兩個語言（沒有設定時為 null）。 */
export interface LanguagePreference {
  /** 套用取得的設定；`undefined` 表示從未取得過設定。 */
  apply(settings: LanguageSettings | undefined): void
  isLoaded(): boolean
  /** 已取得設定（母語與學習語言可能尚未設定）；從未取得過時為 false。 */
  isAvailable(): boolean
  hasNativeLanguage(): boolean
  hasLearningLanguage(): boolean
  getNativeLanguage(): string | null
  getLearningLanguage(): string | null
}
