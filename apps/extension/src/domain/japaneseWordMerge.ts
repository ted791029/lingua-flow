import { hasLetter, type TextSegment } from './textSegment'

/** 日文分詞結果的一個詞素（kuromoji-ipadic 的詞性欄位）。 */
export interface JapaneseToken {
  readonly surface: string
  readonly pos: string
  readonly posDetail1: string
}

const INDEPENDENT_POS = new Set(['動詞', '形容詞'])
const CONNECTING_PARTICLES = new Set(['て', 'で'])

/** 接在自立的動詞或形容詞後面、要併進同一個詞的詞素：助動詞、接續助詞「て、で」、非自立動詞與接尾（R-12、FR-019）。 */
function attachesToPredicate(token: JapaneseToken): boolean {
  if (token.pos === '助動詞') {
    return true
  }
  if (
    token.pos === '助詞' &&
    token.posDetail1 === '接続助詞' &&
    CONNECTING_PARTICLES.has(token.surface)
  ) {
    return true
  }
  if (token.pos === '動詞' && token.posDetail1 === '非自立') {
    return true
  }
  return token.posDetail1 === '接尾'
}

/**
 * 把詞素合併成可以點選的詞：自立的動詞或形容詞與後面的詞尾變化合併為一個詞，其他詞素各自一個詞；
 * 記號（標點）不是詞。回傳的片段依序接起來等於原文。
 */
export function mergeJapaneseTokens(
  tokens: readonly JapaneseToken[],
): TextSegment[] {
  const segments: TextSegment[] = []
  let index = 0
  while (index < tokens.length) {
    const token = tokens[index]
    index += 1
    if (token === undefined) {
      break
    }
    if (token.pos === '記号') {
      segments.push({ text: token.surface, isWord: false })
      continue
    }
    let text = token.surface
    if (INDEPENDENT_POS.has(token.pos) && token.posDetail1 === '自立') {
      for (
        let next = tokens[index];
        next !== undefined && attachesToPredicate(next);
        next = tokens[index]
      ) {
        text += next.surface
        index += 1
      }
    }
    segments.push({ text, isWord: hasLetter(text) })
  }
  return segments
}
