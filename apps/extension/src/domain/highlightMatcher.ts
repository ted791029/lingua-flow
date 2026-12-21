import { EntryType, matchKey, type VocabularyEntry } from 'core'
import type { MasteryStatus } from 'core'
import { isSpaceSeparated } from './captionTrack'
import type { TextSegment } from './textSegment'

/** 字幕原文中被標示的範圍：單字，或相連的詞組成的片語（片段位置含頭尾）。 */
export interface HighlightRange {
  readonly kind: 'word' | 'phrase'
  readonly first: number
  readonly last: number
}

/** 字幕原文中被標示的一處，連同它在單字庫的項目。 */
export interface HighlightMatch extends HighlightRange {
  readonly entry: VocabularyEntry
}

/** 標示在畫面上的一處。 */
export interface HighlightMark extends HighlightRange {
  readonly status: MasteryStatus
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
  library: readonly VocabularyEntry[],
  segments: readonly TextSegment[],
  language: string,
): readonly HighlightMatch[] {
  if (library.length === 0) {
    return []
  }
  const spaced = isSpaceSeparated(language)
  const words = new Map<string, VocabularyEntry>()
  const phrases = new Map<string, VocabularyEntry>()
  let longestPhrase = 0
  for (const entry of library) {
    if (entry.getEntryType() === EntryType.WORD) {
      words.set(wordKeys(entry.getText(), spaced), entry)
    } else {
      const key = wordKeys(entry.getText(), spaced)
      phrases.set(key, entry)
      // 詞數與切詞同一規則：連字號與撇號以外的符號都切開（state-of-the-art 是 4 個詞）
      longestPhrase = Math.max(
        longestPhrase,
        key === '' ? 1 : key.split(' ').length,
      )
    }
  }
  const positions: number[] = []
  segments.forEach((segment, index) => {
    // 數字不能點選，但單字庫的片語可以含數字（例如 covid 19），比對時仍算一個詞
    if (segment.isWord || /\p{N}/u.test(segment.text)) {
      positions.push(index)
    }
  })
  const marks: HighlightMatch[] = []
  for (const position of positions) {
    const item = words.get(wordKeys(segments[position]?.text ?? '', spaced))
    if (item !== undefined) {
      marks.push({
        kind: 'word',
        first: position,
        last: position,
        entry: item,
      })
    }
  }
  // 片語候選：連續的詞（日文等不以空白分隔的語言沒有詞數上限，取全部詞）
  const maxWords = spaced ? Math.max(longestPhrase, 2) : positions.length
  const candidates: HighlightMatch[] = []
  for (let from = 0; from < positions.length; from += 1) {
    let joined = ''
    for (
      let to = from;
      to < positions.length && to - from + 1 <= maxWords;
      to += 1
    ) {
      const fromPosition = positions[from]
      const toPosition = positions[to]
      if (fromPosition === undefined || toPosition === undefined) {
        break
      }
      const key = wordKeys(segments[toPosition]?.text ?? '', spaced)
      joined =
        to === from ? key : spaced ? `${joined} ${key}` : `${joined}${key}`
      const item = phrases.get(joined)
      if (item !== undefined && to > from) {
        candidates.push({
          kind: 'phrase',
          first: fromPosition,
          last: toPosition,
          entry: item,
        })
      }
    }
  }
  const length = (mark: HighlightMatch) =>
    positions.filter((p) => p >= mark.first && p <= mark.last).length
  candidates.sort((a, b) => length(b) - length(a) || a.first - b.first)
  const taken: HighlightMatch[] = []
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
