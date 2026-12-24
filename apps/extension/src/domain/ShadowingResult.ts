import type { Word } from 'core'
import type { DisplaySentence } from './DisplaySentence'
import { TranslationStatus } from './TranslationStatus'

/** 一個字幕句的翻譯。 */
export interface ResultTranslation {
  readonly status: TranslationStatus
  /** 翻譯好的文字；還沒有時為 null。 */
  readonly text: string | null
}

/** 對答案的結果：原文（每條顯示句）、翻譯（每個字幕句）、聽到的內容與沒辨識到的詞。 */
export class ShadowingResult {
  constructor(
    private readonly originals: readonly DisplaySentence[],
    private readonly translations: readonly ResultTranslation[],
    /** 聽到的內容；沒有錄音、沒有聽到聲音或改成自己核對時為 null。 */
    private readonly heardText: string | null,
    /** 比對還沒完成，聽到的內容顯示「正在辨識…」。 */
    private readonly comparing: boolean = false,
    private readonly unrecognized: ReadonlySet<Word> = new Set(),
  ) {}

  getDisplaySentences(): readonly DisplaySentence[] {
    return this.originals
  }

  getTranslations(): readonly ResultTranslation[] {
    return this.translations
  }

  getHeardText(): string | null {
    return this.heardText
  }

  isComparing(): boolean {
    return this.comparing
  }

  /** 原文中的這個詞是否沒有辨識到。 */
  isUnrecognized(word: Word): boolean {
    return this.unrecognized.has(word)
  }

  withTranslations(
    translations: readonly ResultTranslation[],
  ): ShadowingResult {
    return new ShadowingResult(
      this.originals,
      translations,
      this.heardText,
      this.comparing,
      this.unrecognized,
    )
  }

  withComparison(
    heardText: string | null,
    unrecognized: ReadonlySet<Word> = new Set(),
  ): ShadowingResult {
    return new ShadowingResult(
      this.originals,
      this.translations,
      heardText,
      false,
      unrecognized,
    )
  }
}
