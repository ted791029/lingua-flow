interface LanguageOption {
  readonly tag: string
  readonly name: string
}

/** 母語與學習語言都可選的語言與順序（UI 共用約定「語言名稱」），都是 Chrome 內建翻譯支援的語言。 */
const COMMON_LANGUAGES: readonly LanguageOption[] = [
  { tag: 'en', name: '英文' },
  { tag: 'ja', name: '日文' },
  { tag: 'ko', name: '韓文' },
  { tag: 'fr', name: '法文' },
  { tag: 'de', name: '德文' },
  { tag: 'es', name: '西班牙文' },
  { tag: 'pt', name: '葡萄牙文' },
  { tag: 'it', name: '義大利文' },
  { tag: 'nl', name: '荷蘭文' },
  { tag: 'ru', name: '俄文' },
  { tag: 'uk', name: '烏克蘭文' },
  { tag: 'pl', name: '波蘭文' },
  { tag: 'cs', name: '捷克文' },
  { tag: 'sk', name: '斯洛伐克文' },
  { tag: 'sl', name: '斯洛維尼亞文' },
  { tag: 'hr', name: '克羅埃西亞文' },
  { tag: 'hu', name: '匈牙利文' },
  { tag: 'ro', name: '羅馬尼亞文' },
  { tag: 'bg', name: '保加利亞文' },
  { tag: 'el', name: '希臘文' },
  { tag: 'tr', name: '土耳其文' },
  { tag: 'sv', name: '瑞典文' },
  { tag: 'no', name: '挪威文' },
  { tag: 'da', name: '丹麥文' },
  { tag: 'fi', name: '芬蘭文' },
  { tag: 'lt', name: '立陶宛文' },
  { tag: 'ar', name: '阿拉伯文' },
  { tag: 'he', name: '希伯來文' },
  { tag: 'hi', name: '印地文' },
  { tag: 'bn', name: '孟加拉文' },
  { tag: 'mr', name: '馬拉地文' },
  { tag: 'ta', name: '坦米爾文' },
  { tag: 'te', name: '泰盧固文' },
  { tag: 'kn', name: '卡納達文' },
  { tag: 'th', name: '泰文' },
  { tag: 'vi', name: '越南文' },
  { tag: 'id', name: '印尼文' },
]

/** 母語可選的語言：繁體中文與簡體中文排在最前面。 */
export const LANGUAGES: readonly LanguageOption[] = [
  { tag: 'zh-Hant', name: '繁體中文' },
  { tag: 'zh-Hans', name: '簡體中文' },
  ...COMMON_LANGUAGES,
]

/** 當前學習語言可選的語言：語言標籤是主語言子標籤，中文不分繁簡，排在最後（契約的 LanguageTag）。 */
export const LEARNING_LANGUAGES: readonly LanguageOption[] = [
  ...COMMON_LANGUAGES,
  { tag: 'zh', name: '中文' },
]

export function languageName(tag: string): string {
  return (
    LANGUAGES.find((language) => language.tag === tag)?.name ??
    LEARNING_LANGUAGES.find((language) => language.tag === tag)?.name ??
    tag
  )
}
