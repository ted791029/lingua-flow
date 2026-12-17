import kuromoji, { type IpadicFeatures, type Tokenizer } from '@sglkc/kuromoji'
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
