import { Language } from './Language'
import type { VoiceChoice } from './VoiceChoice'

/** 一個可以發音的語音（20261225-153844/R-06、20261230-233556/R-03）。 */
export class Voice {
  constructor(
    private readonly languageTag: string,
    private readonly id: string,
    private readonly name: string,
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

  /** 是不是使用者選的那一個。 */
  isChosenBy(choice: VoiceChoice): boolean {
    return choice.getVoiceId() === this.id
  }

  isAmericanEnglish(): boolean {
    return this.languageTag.replace('_', '-').toLowerCase() === 'en-us'
  }

  getId(): string {
    return this.id
  }

  /** 瀏覽器給的完整名稱。 */
  getName(): string {
    return this.name
  }

  /** 以指定的語言寫出語言標籤中的地區；沒有地區時為空字串。 */
  regionIn(displayLanguage: Language): string {
    const region = this.languageTag
      .split(/[-_]/)
      .slice(1)
      .find((part) => /^([A-Za-z]{2}|\d{3})$/.test(part))
    if (region === undefined) {
      return ''
    }
    const names = new Intl.DisplayNames([displayLanguage.getTag()], {
      type: 'region',
    })
    return names.of(region.toUpperCase()) ?? region
  }
}

/** 名稱中「 - 語言（地區）」與結尾的括號是系統加的說明。 */
function withoutDescription(name: string): string {
  return name
    .replace(/\s+-\s+.*$/, '')
    .replace(/\s*[(（][^()（）]*[)）]\s*$/, '')
    .trim()
}

/** 畫面上顯示的語音名稱：去掉說明文字；去掉後和清單中別的語音同名時保留完整名稱。 */
export function voiceDisplayName(
  voice: Voice,
  among: readonly Voice[],
): string {
  const short = withoutDescription(voice.getName())
  const duplicated = among.some(
    (other) =>
      other.getId() !== voice.getId() &&
      withoutDescription(other.getName()) === short &&
      other.getName() !== voice.getName(),
  )
  return short === '' || duplicated ? voice.getName() : short
}
