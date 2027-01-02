import { Language } from '../domain/Language'
import { PronunciationResult } from '../domain/PronunciationResult'
import type { Voice } from '../domain/Voice'
import type { VoiceChoice } from '../domain/VoiceChoice'
import type { LanguagePreference } from './port/LanguagePreference'
import type { SpeechSynthesizer } from './port/SpeechSynthesizer'

/** 單字與片語的發音：選擇語音的規則與停止（20261225-153844/FR-015、FR-016、20261230-233556/R-03）。 */
export class Pronunciation {
  /** 停止或重新念時遞增，先前還在等語音清單的那一次就不再念。 */
  private generation = 0

  constructor(
    private readonly synthesizer: SpeechSynthesizer,
    /** 使用者選的語音。 */
    private readonly preference: Pick<LanguagePreference, 'voiceChoiceFor'>,
  ) {}

  /** 能不能念這種語言；語音清單還沒到達時先視為可以。 */
  isAvailable(language: string): boolean {
    return (
      !this.synthesizer.voicesKnown() || this.chooseVoice(language) !== null
    )
  }

  /** 語音清單改變時通知，重新判斷能不能念。 */
  readonly subscribe = (listener: () => void): (() => void) =>
    this.synthesizer.onVoicesChanged(listener)

  /** 能念這種語言的語音。 */
  voicesFor(language: string): readonly Voice[] {
    const wanted = new Language(language)
    return this.synthesizer.voices().filter((voice) => voice.canSpeak(wanted))
  }

  /** 選過語音，而清單中已經沒有它。 */
  isChosenVoiceMissing(language: string): boolean {
    const choice = this.choiceFor(language)
    return (
      !choice.isAutomatic() &&
      this.synthesizer.voicesKnown() &&
      !this.voicesFor(language).some((voice) => voice.isChosenBy(choice))
    )
  }

  /** 「自動」使用的語音：本機優先，沒有才用線上；同一類中英文先取美式，再依序取語言標籤相同、電腦預設、清單中第一個。 */
  automaticVoice(language: string): Voice | null {
    const wanted = new Language(language)
    const usable = this.voicesFor(language)
    const local = usable.filter((voice) => voice.isLocal())
    const group = local.length > 0 ? local : usable
    return (
      (wanted.getCode() === 'en'
        ? group.find((voice) => voice.isAmericanEnglish())
        : undefined) ??
      group.find((voice) => voice.hasTagOf(wanted)) ??
      group.find((voice) => voice.isPreferred()) ??
      group[0] ??
      null
    )
  }

  /** 先停止正在念的，再以這種語言念出文字。 */
  pronounce(text: string, language: string): Promise<PronunciationResult> {
    return this.say(text, language, () => this.chooseVoice(language))
  }

  /** 以目前選單上選的語音試念，不改變已儲存的選擇。 */
  tryOut(
    text: string,
    language: string,
    choice: VoiceChoice,
  ): Promise<PronunciationResult> {
    return this.say(text, language, () => this.voiceOf(language, choice))
  }

  stop(): void {
    this.generation += 1
    this.synthesizer.stop()
  }

  private async say(
    text: string,
    language: string,
    select: () => Voice | null,
  ): Promise<PronunciationResult> {
    this.stop()
    const generation = this.generation
    if (!this.synthesizer.voicesKnown()) {
      await this.voicesArrival()
      if (generation !== this.generation) {
        return PronunciationResult.STOPPED
      }
    }
    const voice = select()
    if (voice === null) {
      return PronunciationResult.NO_VOICE
    }
    const result = await this.synthesizer.speak(text, voice)
    // 另有本機語音時，沒有網路念不成的原因不是整個語言要連網，回報一般的失敗
    return result === PronunciationResult.OFFLINE &&
      this.voicesFor(language).some((other) => other.isLocal())
      ? PronunciationResult.FAILED
      : result
  }

  private voicesArrival(): Promise<void> {
    return new Promise((resolve) => {
      const cancel = this.synthesizer.onVoicesChanged(() => {
        if (this.synthesizer.voicesKnown()) {
          cancel()
          resolve()
        }
      })
    })
  }

  private choiceFor(language: string): VoiceChoice {
    return this.preference.voiceChoiceFor(new Language(language))
  }

  /** 使用者選的語音還在就用它，否則用「自動」。 */
  private chooseVoice(language: string): Voice | null {
    return this.voiceOf(language, this.choiceFor(language))
  }

  private voiceOf(language: string, choice: VoiceChoice): Voice | null {
    return (
      this.voicesFor(language).find((voice) => voice.isChosenBy(choice)) ??
      this.automaticVoice(language)
    )
  }
}
