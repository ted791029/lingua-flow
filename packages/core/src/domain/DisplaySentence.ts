import type { Language } from './Language'
import type { Word } from './Word'

/**
 * 顯示句：字幕句依兩行與 7 秒上限切成的一條（R-01）。
 * core 只需要原文、語言與選取用的詞；開始與結束時間、分詞由 extension 的 DisplaySentence 實作（implements 這個介面）。
 */
export interface DisplaySentence {
  getOriginal(): string
  getLanguage(): Language
  /** 字幕語言的 BCP 47 標籤（選取內容記住的語言）。 */
  getLanguageTag(): string
  /**
   * 兩個詞之間（含兩端）相連的詞，由左往右或由右往左都可以；詞與詞之間的空白與標點照原文保留在其中。
   * 任一個詞不在這條顯示句時沒有詞。
   */
  wordsBetween(from: Word, to: Word): readonly Word[]
}
