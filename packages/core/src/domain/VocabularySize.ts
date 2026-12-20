/** 詞彙量：一種語言在單字庫中的單字與片語各算一筆。 */
export class VocabularySize {
  constructor(
    private readonly mastered: number,
    private readonly learning: number,
  ) {}

  total(): number {
    return this.mastered + this.learning
  }

  masteredCount(): number {
    return this.mastered
  }

  learningCount(): number {
    return this.learning
  }
}
