import { Language } from './Language'

/** 一個可以發音的語音（20261225-153844/R-06）。 */
export class Voice {
  constructor(
    private readonly languageTag: string,
    private readonly local: boolean,
    private readonly preferred: boolean,
  ) {}

  /** 主語言相同就能念這種語言。 */
  canSpeak(language: Language): boolean {
    return new Language(this.languageTag).isSameAs(language)
  }

  /** 語言標籤和學習語言完全相同。 */
  hasTagOf(language: Language): boolean {
    return this.languageTag.toLowerCase() === language.getTag().toLowerCase()
  }

  isLocal(): boolean {
    return this.local
  }

  /** 電腦預設的語音。 */
  isPreferred(): boolean {
    return this.preferred
  }
}
