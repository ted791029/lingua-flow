// 語言名稱與語言標籤的對照，來源：specs/truth/features/用語表.md 的語言表。
const LANGUAGE_TAGS: Readonly<Record<string, string>> = {
  英文: 'en',
  日文: 'ja',
  法文: 'fr',
  阿拉伯文: 'ar',
  韓文: 'ko',
  泰文: 'th',
  繁體中文: 'zh-Hant',
  簡體中文: 'zh-Hans',
  中文: 'zh',
}

export function languageTag(name: string): string {
  const tag = LANGUAGE_TAGS[name]
  if (tag === undefined) {
    throw new Error(`用語表沒有這個語言：${name}`)
  }
  return tag
}
