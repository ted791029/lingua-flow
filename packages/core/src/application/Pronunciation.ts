import { Language } from '../domain/Language'
import { PronunciationResult } from '../domain/PronunciationResult'
import type { Voice } from '../domain/Voice'
import type { SpeechSynthesizer } from './port/SpeechSynthesizer'

/** 單字與片語的發音：選擇語音的規則與停止（20261225-153844/FR-015、FR-016、R-06）。 */
export class Pronunciation {
  /** 停止或重新念時遞增，先前還在等語音清單的那一次就不再念。 */
  private generation = 0

  constructor(private readonly synthesizer: SpeechSynthesizer) {}

  /** 能不能念這種語言；語音清單還沒到達時先視為可以。 */
  isAvailable(language: string): boolean {
    return (
      !this.synthesizer.voicesKnown() || this.chooseVoice(language) !== null
    )
  }

  /** 語音清單改變時通知，重新判斷能不能念。 */
  readonly subscribe = (listener: () => void): (() => void) =>
    this.synthesizer.onVoicesChanged(listener)

  /** 先停止正在念的，再以這種語言念出文字。 */
  async pronounce(
    text: string,
    language: string,
  ): Promise<PronunciationResult> {
    this.stop()
    const generation = this.generation
    if (!this.synthesizer.voicesKnown()) {
      await this.voicesArrival()
      if (generation !== this.generation) {
        return PronunciationResult.STOPPED
      }
    }
    const voice = this.chooseVoice(language)
    return voice === null
      ? PronunciationResult.NO_VOICE
      : this.synthesizer.speak(text, voice)
  }

  stop(): void {
    this.generation += 1
    this.synthesizer.stop()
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

  /** 本機語音優先，沒有才用線上語音；同一類中依序取語言標籤相同、電腦預設、清單中第一個。 */
  private chooseVoice(tag: string): Voice | null {
    const language = new Language(tag)
    const usable = this.synthesizer
      .voices()
      .filter((voice) => voice.canSpeak(language))
    const local = usable.filter((voice) => voice.isLocal())
    const group = local.length > 0 ? local : usable
    return (
      group.find((voice) => voice.hasTagOf(language)) ??
      group.find((voice) => voice.isPreferred()) ??
      group[0] ??
      null
    )
  }
}
