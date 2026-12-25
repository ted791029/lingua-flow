import type {
  InterfaceTextCode,
  InterfaceTexts,
  Phrase,
  VocabularyStatus,
} from 'core'

/** 網站設定頁的網址。 */
export const SETTINGS_URL = 'http://127.0.0.1:8080/settings'

/** 不翻譯的產品名稱。 */
export const PRODUCT_NAME = 'LinguaFlow'

/** 單字庫狀態的名稱。 */
export const STATUS_NAMES: Readonly<
  Record<VocabularyStatus, InterfaceTextCode>
> = {
  memorizing: 'common.status.memorizing',
  mastered: 'common.status.mastered',
}

/** 一段提示：標題（或原因）與說明（或可以怎麼做）。 */
export interface Notice {
  readonly title: Phrase
  readonly detail: Phrase
}

export function notice(
  title: InterfaceTextCode,
  detail: InterfaceTextCode,
): Notice {
  return { title: { code: title }, detail: { code: detail } }
}

/** 變動內容是語言名稱的一段文字；名稱以這段文字的語言寫出。 */
export function phraseWithLanguages(
  texts: InterfaceTexts,
  code: InterfaceTextCode,
  languages: Readonly<Record<string, string>>,
): Phrase {
  return {
    code,
    values: Object.fromEntries(
      Object.entries(languages).map(([name, tag]) => [
        name,
        texts.languageName(tag, code),
      ]),
    ),
  }
}

/** 還沒有母語、讀不到設定與翻譯失敗的提示，字幕與跟讀的翻譯列共用。 */
export const NO_NATIVE_NOTICE = notice(
  'extension.noNative',
  'extension.subtitle.noNativeDetail',
)
export const PREPARING_NOTICE = notice(
  'extension.subtitle.preparing',
  'extension.subtitle.preparingDetail',
)

/** 瀏覽器不能翻譯這兩種語言。 */
export function unsupportedNotice(
  texts: InterfaceTexts,
  source: string,
  native: string,
): Notice {
  return {
    title: { code: 'extension.subtitle.unsupported' },
    detail: phraseWithLanguages(texts, 'extension.subtitle.unsupportedDetail', {
      source,
      native,
    }),
  }
}
