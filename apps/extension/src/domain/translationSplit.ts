import { primaryLanguage } from './captionTrack'
import { segmentByIntl } from './textSegment'

/** 每一段和對應的原文各自翻譯的相似度下限（20261230-233539/R-03）。 */
const MIN_SIMILARITY = 0.4
/** 兩者長度的比例下限：差太多時，其中一邊多了或少了內容。 */
const MIN_LENGTH_RATIO = 0.55
/** 條數再多時不嘗試分開，避免組合太多。 */
const MAX_PIECES = 8

/** 各種文字的逗號、分號、冒號與句末標點；半形句點也用在縮寫，不在這裡切開。 */
const MARK = String.raw`(?![.．])\p{Terminal_Punctuation}`
/** 中文的頓號只分隔列舉的詞，不在這裡切開；日文的是逗號。 */
const CHINESE_MARK = String.raw`(?![.．、､])\p{Terminal_Punctuation}`
/** 詞與詞之間不空格，以空格分隔句子與片語的語言：泰文、寮文、高棉文、緬甸文。 */
const SPACED_PHRASES = new Set(['th', 'lo', 'km', 'my'])
/** 數字中間的逗號與冒號不是標點。 */
const NUMBER_MARK = /(?<=\p{Nd})[,:：，](?=\p{Nd})/gu
const PLACEHOLDER = '\uE000'
/** 比對的最小單位：漢字、假名與韓文逐字，其他文字逐詞。 */
const TOKENS =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[^\s\p{P}\p{S}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu

/** 分給一條顯示句的翻譯；相鄰幾條分不開時，這幾條的 `part` 相同。 */
export interface TranslationPart {
  readonly part: number
  readonly text: string
}

interface Division {
  /** 每一組顯示句的範圍 [開始, 結束)。 */
  readonly groups: readonly (readonly [number, number])[]
  readonly texts: readonly string[]
  readonly lowest: number
}

/**
 * 把整句的翻譯照它自己的標點切開，依順序分給各條顯示句（20261230-233539/FR-059）。
 * `anchors` 是每條原文各自的翻譯，只用來判斷每一段對應哪一條，不顯示。
 * 翻譯中間沒有標點、內容對不上或順序相反時為 null，各條共用整句的翻譯。
 */
export function splitTranslation(
  whole: string,
  anchors: readonly string[],
  language: string,
): readonly TranslationPart[] | null {
  const tokensOf = tokenizerOf(language)
  const similarity = (one: string, other: string) =>
    similarityOf(tokensOf(one), tokensOf(other))
  const parts = partsOf(whole, language, tokensOf)
  if (anchors.length < 2 || anchors.length > MAX_PIECES || parts.length < 2) {
    return null
  }
  const division = bestDivision(
    parts,
    anchors.length,
    similarityTable(parts, anchors, similarity),
  )
  if (division === null) {
    return null
  }
  const references = division.groups.map(([from, to]) =>
    anchors.slice(from, to).join(' '),
  )
  const reliable = division.texts.every(
    (text, index) =>
      lengthRatio(tokensOf(text), tokensOf(references[index] ?? '')) >=
        MIN_LENGTH_RATIO &&
      closest(references.map((reference) => similarity(text, reference))) ===
        index,
  )
  return reliable
    ? division.groups.flatMap(([from, to], part) =>
        Array.from({ length: to - from }, () => ({
          part,
          text: (division.texts[part] ?? '').trim(),
        })),
      )
    : null
}

/** 分成最多組、而且每組都夠相似的分法；組數相同時取最不像的那一組分數最高的。 */
function bestDivision(
  parts: readonly string[],
  count: number,
  similarityAt: SimilarityTable,
): Division | null {
  let best: Division | null = null
  for (let cuts = 1; cuts < 1 << (count - 1); cuts += 1) {
    const groups = groupsOf(cuts, count)
    if (
      groups.length > parts.length ||
      groups.length < (best?.groups.length ?? 2)
    ) {
      continue
    }
    const division = assign(parts, groups, similarityAt)
    if (
      division.lowest >= MIN_SIMILARITY &&
      (best === null ||
        groups.length > best.groups.length ||
        division.lowest > best.lowest)
    ) {
      best = division
    }
  }
  return best
}

/** `cuts` 的第 n 個位元為 1 時，在第 n 條之後分開。 */
function groupsOf(
  cuts: number,
  length: number,
): readonly (readonly [number, number])[] {
  const groups: [number, number][] = []
  let from = 0
  for (let index = 1; index <= length; index += 1) {
    if (index === length || ((cuts >> (index - 1)) & 1) === 1) {
      groups.push([from, index])
      from = index
    }
  }
  return groups
}

/** 依順序把各段分給每一組，讓相似度的總和最高；每一組至少一段。 */
function assign(
  parts: readonly string[],
  groups: readonly (readonly [number, number])[],
  similarityAt: SimilarityTable,
): Division {
  interface Partial {
    readonly total: number
    readonly lowest: number
    readonly ends: readonly number[]
  }
  let row: (Partial | undefined)[] = [{ total: 0, lowest: 1, ends: [] }]
  for (const group of groups) {
    const next: (Partial | undefined)[] = []
    for (let end = 1; end <= parts.length; end += 1) {
      for (let start = 0; start < end; start += 1) {
        const before = row[start]
        if (before === undefined) {
          continue
        }
        const similarity = similarityAt(start, end, group)
        const total = before.total + similarity
        if (total > (next[end]?.total ?? -1)) {
          next[end] = {
            total,
            lowest: Math.min(before.lowest, similarity),
            ends: [...before.ends, end],
          }
        }
      }
    }
    row = next
  }
  const done = row[parts.length]
  const ends = done?.ends ?? []
  return {
    groups,
    texts: ends.map((end, index) =>
      parts.slice(ends[index - 1] ?? 0, end).join(''),
    ),
    lowest: done?.lowest ?? 0,
  }
}

type SimilarityTable = (
  start: number,
  end: number,
  group: readonly [number, number],
) => number

/** 同一個範圍只計算一次。 */
function similarityTable(
  parts: readonly string[],
  anchors: readonly string[],
  similarity: (one: string, other: string) => number,
): SimilarityTable {
  const known = new Map<string, number>()
  return (start, end, [from, to]) => {
    const key = `${start}-${end}|${from}-${to}`
    let value = known.get(key)
    if (value === undefined) {
      value = similarity(
        parts.slice(start, end).join(''),
        anchors.slice(from, to).join(' '),
      )
      known.set(key, value)
    }
    return value
  }
}

/** 分數最高的是第幾個；一樣高的不只一個時分不出來，為 -1。 */
function closest(scores: readonly number[]): number {
  const highest = Math.max(...scores)
  return scores.filter((score) => score === highest).length === 1
    ? scores.indexOf(highest)
    : -1
}

/** 0（完全不同）到 1（相同）：相同的單位與相連兩個單位所占的比例，相連的加倍計算。 */
function similarityOf(
  one: readonly string[],
  other: readonly string[],
): number {
  const first = gramsOf(one)
  const second = gramsOf(other)
  let shared = 0
  let total = 0
  for (const [gram, count] of first) {
    total += count
    shared += Math.min(count, second.get(gram) ?? 0)
  }
  for (const count of second.values()) {
    total += count
  }
  return total === 0 ? 0 : (2 * shared) / total
}

function gramsOf(tokens: readonly string[]): ReadonlyMap<string, number> {
  const grams = new Map<string, number>()
  tokens.forEach((token, index) => {
    grams.set(token, (grams.get(token) ?? 0) + 1)
    const next = tokens[index + 1]
    if (next !== undefined) {
      const pair = `${token} ${next}`
      grams.set(pair, (grams.get(pair) ?? 0) + 2)
    }
  })
  return grams
}

type Tokenizer = (text: string) => readonly string[]

/** 詞與詞之間不空格的語言由瀏覽器切詞，其他語言依 `TOKENS`。 */
function tokenizerOf(language: string): Tokenizer {
  return SPACED_PHRASES.has(primaryLanguage(language))
    ? (text) =>
        segmentByIntl(text, language)
          .filter((segment) => segment.isWord)
          .map((segment) => segment.text)
    : (text) => text.toLowerCase().match(TOKENS) ?? []
}

function lengthRatio(one: readonly string[], other: readonly string[]): number {
  return (
    Math.min(one.length, other.length) / Math.max(one.length, other.length, 1)
  )
}

/** 一段內容加上後面的標點與引號；以空格分隔片語的語言，空格也算。 */
function partPattern(language: string): RegExp {
  const code = primaryLanguage(language)
  const mark = code === 'zh' ? CHINESE_MARK : MARK
  const end = SPACED_PHRASES.has(code) ? `(?:${mark}|\\s)` : `(?:${mark})`
  return new RegExp(`(?:(?!${end})[^])+${end}*[」』”"»]*`, 'gu')
}

/** 照標點切開的各段，接起來就是原本的翻譯；只有標點的部分併入前一段。 */
function partsOf(
  whole: string,
  language: string,
  tokensOf: Tokenizer,
): readonly string[] {
  const marks: string[] = []
  const masked = whole.replace(NUMBER_MARK, (mark) => {
    marks.push(mark)
    return PLACEHOLDER
  })
  const restore = (text: string) =>
    text.replaceAll(PLACEHOLDER, () => marks.shift() ?? '')
  const parts: string[] = []
  let end = 0
  for (const match of masked.matchAll(partPattern(language))) {
    const to = match.index + match[0].length
    const text = restore(masked.slice(end, to))
    end = to
    if (tokensOf(text).length > 0 || parts.length === 0) {
      parts.push(text)
    } else {
      parts.push((parts.pop() ?? '') + text)
    }
  }
  parts.push((parts.pop() ?? '') + restore(masked.slice(end)))
  return parts
}
