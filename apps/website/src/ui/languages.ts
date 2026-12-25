import { Language } from 'core'
import NATIVE_LANGUAGES from 'core/native-languages.json'

/** 語言選單的一個選項：以該語言自己的文字顯示。 */
export interface LanguageOption {
  readonly tag: string
  readonly name: string
}

function option(tag: string): LanguageOption {
  return { tag, name: new Language(tag).ownName() }
}

/** 母語可選的語言與順序，和服務匯入翻譯檔時的檢查使用同一份清單。 */
export const LANGUAGES: readonly LanguageOption[] = NATIVE_LANGUAGES.map(option)

/** 當前學習語言可選的語言：中文不分繁簡，排在最後（契約的 LanguageTag）。 */
export const LEARNING_LANGUAGES: readonly LanguageOption[] = [
  ...LANGUAGES.filter(({ tag }) => !tag.startsWith('zh-')),
  option('zh'),
]
