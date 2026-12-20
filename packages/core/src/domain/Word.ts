/** 字幕中可以點選的一個詞：原文的字面，與查辭典用的原形（沒有分析原形時與字面相同）。 */
export class Word {
  constructor(
    private readonly text: string,
    private readonly baseForm: string = text,
  ) {}

  getText(): string {
    return this.text
  }

  getBaseForm(): string {
    return this.baseForm
  }
}
