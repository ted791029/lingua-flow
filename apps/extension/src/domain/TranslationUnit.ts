import { splitTranslation, type TranslationPart } from './translationSplit'

/**
 * 翻譯的單位：一條顯示句自己的原文，或各條共用的整個字幕句的原文。
 * 整句翻譯配得準時，各條只得到自己那一段（20261230-233539/R-03）。
 */
export class TranslationUnit {
  private translation: string | null = null
  /** 分給各條的翻譯；整句共用時為 null。 */
  private parts: readonly TranslationPart[] | null = null
  private attached: string | null = null

  constructor(
    private readonly original: string,
    /** 整句翻譯要分給各條時，每條的原文；它們的翻譯只用來對位置。 */
    private readonly pieces: readonly string[] = [],
  ) {}

  /** 要翻譯的原文，不含換人說話的符號。 */
  getOriginal(): string {
    return this.original
  }

  /** 對位置用的各條原文；不用分開時為空。 */
  getPieces(): readonly string[] {
    return this.pieces
  }

  /** 第 `index` 條的母語翻譯：還沒有翻譯時為 null。 */
  getTranslation(index = 0): string | null {
    return this.translation === null
      ? null
      : (this.parts?.[index]?.text ?? this.translation)
  }

  /** 第 `index` 條的翻譯是第幾段；顯示同一段的各條相同。 */
  partOf(index: number): number {
    return this.parts?.[index]?.part ?? 0
  }

  isTranslationReady(): boolean {
    return this.translation !== null
  }

  /** 附上翻譯與各條原文的翻譯；有一條翻不出來時對不了位置，各條共用整句。 */
  attachTranslation(
    translation: string,
    language: string,
    anchors: readonly (string | null)[],
  ): void {
    // 每次更新畫面都會附上，內容相同時不重新對位置
    const attached = JSON.stringify([translation, language, anchors])
    if (attached === this.attached) {
      return
    }
    this.attached = attached
    this.translation = translation
    const known = anchors.filter((anchor) => anchor !== null)
    this.parts =
      known.length === this.pieces.length
        ? splitTranslation(translation, known, language)
        : null
  }
}
