import { matchKey, type VocabularyItem, type VocabularyStatus } from 'core'
import { isSpaceSeparated } from './captionTrack'
import type { TextSegment } from './textSegment'

/** 字幕原文中被標示的一處：單字，或相連的詞組成的片語（片段位置含頭尾）。 */
export interface HighlightMark {
  readonly kind: 'word' | 'phrase'
  readonly first: number
  readonly last: number
  readonly status: VocabularyStatus
}

/** 只比對詞本身，不比對詞與詞之間的空白與標點。 */
function wordKeys(text: string, spaced: boolean): string {
  const words = matchKey(text)
    .split(/[^\p{L}\p{N}\p{M}'’]+/u)
    .filter((word) => word !== '')
  return words.join(spaced ? ' ' : '')
}

/**
 * 單字庫項目在一句原文中出現的位置（不分大小寫，同一句全部出現處都標示）。
 * 單字逐詞比對；片語比對相連的詞。長度（詞數）相同的片語重疊時取句中先出現的，較長的片語優先於與它重疊的較短片語；
 * 單字與片語各自獨立，重疊時兩者都保留。
 */
export function findHighlights(
  segments: readonly TextSegment[],
  library: readonly VocabularyItem[],
  language: string,
): readonly HighlightMark[] {
  if (library.length === 0) {
    return []
  }
  const spaced = isSpaceSeparated(language)
  const words = new Map<string, VocabularyItem>()
  const phrases = new Map<string, VocabularyItem>()
  let longestPhrase = 0
  for (const item of library) {
    if (item.type === 'word') {
      words.set(wordKeys(item.text, spaced), item)
    } else {
      const key = wordKeys(item.text, spaced)
      phrases.set(key, item)
      longestPhrase = Math.max(longestPhrase, item.text.split(/\s+/u).length, 1)
    }
  }
  const positions: number[] = []
  segments.forEach((segment, index) => {
    if (segment.isWord) {
      positions.push(index)
    }
  })
  const marks: HighlightMark[] = []
  for (const position of positions) {
    const item = words.get(wordKeys(segments[position].text, spaced))
    if (item !== undefined) {
      marks.push({
        kind: 'word',
        first: position,
        last: position,
        status: item.status,
      })
    }
  }
  // 片語候選：連續的詞（日文等不以空白分隔的語言沒有詞數上限，取全部詞）
  const maxWords = spaced ? Math.max(longestPhrase, 2) : positions.length
  const candidates: HighlightMark[] = []
  for (let from = 0; from < positions.length; from += 1) {
    let joined = ''
    for (
      let to = from;
      to < positions.length && to - from + 1 <= maxWords;
      to += 1
    ) {
      const key = wordKeys(segments[positions[to]].text, spaced)
      joined =
        to === from ? key : spaced ? `${joined} ${key}` : `${joined}${key}`
      const item = phrases.get(joined)
      if (item !== undefined && to > from) {
        candidates.push({
          kind: 'phrase',
          first: positions[from],
          last: positions[to],
          status: item.status,
        })
      }
    }
  }
  const length = (mark: HighlightMark) =>
    positions.filter((p) => p >= mark.first && p <= mark.last).length
  candidates.sort((a, b) => length(b) - length(a) || a.first - b.first)
  const taken: HighlightMark[] = []
  for (const candidate of candidates) {
    if (
      !taken.some(
        (other) =>
          candidate.first <= other.last && other.first <= candidate.last,
      )
    ) {
      taken.push(candidate)
    }
  }
  return [...marks, ...taken].sort(
    (a, b) => a.first - b.first || b.last - a.last,
  )
}
