import { Language } from '../domain/Language'
import { VoiceChoice } from '../domain/VoiceChoice'
import type {
  LanguagePreference,
  LanguageSettings,
} from './port/LanguagePreference'

/** 設定的取得狀況：還在取得中、已取得（母語與學習語言可能尚未設定），或從未取得過（服務無法連線又沒有快取）。 */
type SettingsState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly settings: LanguageSettings }
  | { readonly kind: 'none' }

/** 影片頁與網站取得的設定：母語與當前學習語言，以及設定本身有沒有取得。 */
export class Settings implements LanguagePreference {
  private state: SettingsState = { kind: 'loading' }

  apply(settings: LanguageSettings | undefined): void {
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

  voiceChoiceFor(language: Language): VoiceChoice {
    const chosen =
      this.state.kind === 'ready'
        ? this.state.settings.voiceChoices?.find((choice) =>
            new Language(choice.language).isSameAs(language),
          )
        : undefined
    return chosen === undefined
      ? VoiceChoice.automatic()
      : new VoiceChoice(chosen.voice.id, chosen.voice.name)
  }
}
