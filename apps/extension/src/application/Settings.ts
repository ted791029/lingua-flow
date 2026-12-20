import type { LanguagePreference } from './port/LanguagePreference'
import type { SettingsData } from './port/SettingsStore'

/** 設定的取得狀況：還在取得中、已取得（母語與學習語言可能尚未設定），或從未取得過（服務無法連線又沒有快取）。 */
type SettingsState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly settings: SettingsData }
  | { readonly kind: 'none' }

/** 影片頁取得的設定：母語與當前學習語言，以及設定本身有沒有取得。 */
export class Settings implements LanguagePreference {
  private state: SettingsState = { kind: 'loading' }

  apply(settings: SettingsData | undefined): void {
    this.state =
      settings === undefined ? { kind: 'none' } : { kind: 'ready', settings }
  }

  isLoaded(): boolean {
    return this.state.kind !== 'loading'
  }

  /** 已取得設定（母語與學習語言可能尚未設定）。 */
  isAvailable(): boolean {
    return this.state.kind === 'ready'
  }

  hasNativeLanguage(): boolean {
    return this.getNativeLanguage() !== null
  }

  hasLearningLanguage(): boolean {
    return this.getLearningLanguage() !== null
  }

  getNativeLanguage(): string | null {
    return this.state.kind === 'ready'
      ? this.state.settings.nativeLanguage
      : null
  }

  getLearningLanguage(): string | null {
    return this.state.kind === 'ready'
      ? this.state.settings.learningLanguage
      : null
  }
}
