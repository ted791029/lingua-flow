import kuromoji, { type IpadicFeatures, type Tokenizer } from '@sglkc/kuromoji'
import { Word } from 'core'
import type { JapaneseTokenizer } from '../../../application/port/JapaneseTokenizer'
import { mergeJapaneseTokens } from '../../../domain/japaneseWordMerge'
import type { TextSegment } from '../../../domain/textSegment'

/** 以 kuromoji 分詞（R-12）：辭典檔隨插件打包在 `dict/`，在背景服務第一次使用時載入。 */
export class KuromojiTokenizer implements JapaneseTokenizer {
  private tokenizer: Promise<Tokenizer<IpadicFeatures>> | undefined

  constructor(private readonly dictionaryPath: () => string) {}

  async segment(text: string): Promise<readonly TextSegment[]> {
    const tokenizer = await this.load()
    return mergeJapaneseTokens(
      tokenizer.tokenize(text).map((token) => ({
        surface: token.surface_form,
        pos: token.pos,
        posDetail1: token.pos_detail_1,
      })),
    )
  }

  /** 原文的詞（不含標點）：詞尾變化已合併，原形取詞的第一個詞素的原形。 */
  async tokenize(text: string): Promise<readonly Word[]> {
    const tokenizer = await this.load()
    const tokens = tokenizer.tokenize(text)
    const segments = await this.segment(text)
    const baseFormAt = new Map<number, string>()
    let offset = 0
    for (const token of tokens) {
      const base = token.basic_form
      baseFormAt.set(offset, base === '*' || base === undefined ? '' : base)
      offset += token.surface_form.length
    }
    const words: Word[] = []
    offset = 0
    for (const segment of segments) {
      if (segment.isWord) {
        const base = baseFormAt.get(offset)
        words.push(new Word(segment.text, base ? base : segment.text))
      }
      offset += segment.text.length
    }
    return words
  }

  /** 原文的讀音（片假名）；詞素沒有讀音時用原文。 */
  async readingOf(text: string): Promise<string> {
    const tokenizer = await this.load()
    return tokenizer
      .tokenize(text)
      .map((token) =>
        token.reading === undefined || token.reading === '*'
          ? token.surface_form
          : token.reading,
      )
      .join('')
  }

  private load(): Promise<Tokenizer<IpadicFeatures>> {
    this.tokenizer ??= new Promise((resolve, reject) => {
      kuromoji
        .builder({ dicPath: this.dictionaryPath() })
        .build((error, tokenizer) => {
          if (error) {
            this.tokenizer = undefined
            reject(error)
          } else {
            resolve(tokenizer)
          }
        })
    })
    return this.tokenizer
  }
}
