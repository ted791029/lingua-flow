/** 網站可選的語言：語言標籤與繁體中文名稱（用語表的語言表）。 */
export const LANGUAGES: ReadonlyArray<{
  readonly tag: string
  readonly name: string
}> = [
  { tag: 'en', name: '英文' },
  { tag: 'ja', name: '日文' },
  { tag: 'fr', name: '法文' },
  { tag: 'ko', name: '韓文' },
  { tag: 'zh-Hant', name: '繁體中文' },
  { tag: 'zh-Hans', name: '簡體中文' },
]

/** 當前學習語言可選的語言：語言標籤是主語言子標籤，中文不分繁簡（契約的 LanguageTag）。 */
export const LEARNING_LANGUAGES: ReadonlyArray<{
  readonly tag: string
  readonly name: string
}> = [
  { tag: 'en', name: '英文' },
  { tag: 'ja', name: '日文' },
  { tag: 'fr', name: '法文' },
  { tag: 'ko', name: '韓文' },
  { tag: 'zh', name: '中文' },
]

export function languageName(tag: string): string {
  return (
    LANGUAGES.find((language) => language.tag === tag)?.name ??
    LEARNING_LANGUAGES.find((language) => language.tag === tag)?.name ??
    tag
  )
}
