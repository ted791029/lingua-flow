import { jaModel, Parser } from 'budoux'
import type { JapanesePhraseSplitter } from '../../../domain/JapanesePhraseSplitter'

/** 以 BudouX 的日文模型取得詞組；不是詞界的邊界不採用，和前一個詞組合併（20261230-233539/R-02）。 */
export class BudouxPhraseSplitter implements JapanesePhraseSplitter {
  private readonly parser = new Parser(jaModel)
  private readonly words = new Intl.Segmenter('ja', { granularity: 'word' })

  split(text: string): readonly string[] {
    const wordStarts = new Set(
      Array.from(this.words.segment(text), (word) => word.index),
    )
    const phrases: string[] = []
    let at = 0
    for (const phrase of this.parser.parse(text)) {
      if (phrases.length > 0 && !wordStarts.has(at)) {
        phrases[phrases.length - 1] += phrase
      } else {
        phrases.push(phrase)
      }
      at += phrase.length
    }
    return phrases
  }
}
