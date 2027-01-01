/** 所有書寫系統的句末標點與刪節號（20261230-233539/FR-001）。 */
const TERMINAL = /[\p{Sentence_Terminal}…]/u
/** 句末標點後面可接的引號與括號。 */
const CLOSER = /["'”’)\]）」』]/
const ENDS_SENTENCE = /[\p{Sentence_Terminal}…]["'”’)\]）」』]*\s*$/u
/** 半形的句末標點與刪節號要後接空白、段尾或下列文字；其他的一定是句末。 */
const NEEDS_BOUNDARY = new Set(['.', '?', '!', '…'])
/** 直接接在半形「.」「?」「!」與「…」後面也算新的一句的文字：漢字、假名與諺文。 */
const CJK =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
const HALF_WIDTH_MARK = /[.?!…]/
const NUMBER = /\p{Nd}/u
/** 句點前是這些縮寫時不切（不分大小寫）。 */
const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'st',
  'vs',
  'etc',
  'e.g',
  'i.e',
  'a.m',
  'p.m',
  'u.s',
  'no',
])
/** 月份的縮寫後面接數字時不切，例如「Jan. 5」；後面不是數字時可能是句末。 */
const MONTHS = new Set([
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
])
/** 單一大寫字母（姓名縮寫），或以句點分開的大寫字母，例如「A.I」「U.K」。 */
const INITIALS = /^[A-Z](?:\.[A-Z])*$/

/** 判斷縮寫時往前看的字元數，比最長的縮寫多。 */
const ABBREVIATION_LOOKBACK = 20

/** 句點是否為縮寫或姓名縮寫，不是句末，也不是標點之後的切點。 */
export function isAbbreviation(text: string, dot: number): boolean {
  const before = /[A-Za-z]+(?:\.[A-Za-z]+)*$/.exec(
    text.slice(Math.max(0, dot - ABBREVIATION_LOOKBACK), dot),
  )?.[0]
  if (before === undefined) {
    return false
  }
  const word = before.toLowerCase()
  return (
    ABBREVIATIONS.has(word) ||
    INITIALS.test(before) ||
    (MONTHS.has(word) && /^\s*\p{Nd}/u.test(text.slice(dot + 1)))
  )
}

/** 這段文字是否以句末標點結尾。 */
export function endsSentence(text: string): boolean {
  return ENDS_SENTENCE.test(text)
}

/**
 * 每個句末標點（含後面的引號與括號）之後的位置；`isSegmentEnd` 回答位置是否為字幕段的結尾。
 * 縮寫與兩個數字之間的符號不算句末。
 */
export function sentenceEndsIn(
  text: string,
  isSegmentEnd: (index: number) => boolean,
): readonly number[] {
  const ends: number[] = []
  let index = 0
  while (index < text.length) {
    const mark = text[index] ?? ''
    if (!TERMINAL.test(mark)) {
      index += 1
      continue
    }
    let end = index + 1
    while (
      end < text.length &&
      (TERMINAL.test(text[end] ?? '') || CLOSER.test(text[end] ?? ''))
    ) {
      end += 1
    }
    const next = text[end] ?? ''
    const single = end === index + 1
    const inNumber =
      single && NUMBER.test(text[index - 1] ?? '') && NUMBER.test(next)
    const bounded =
      !NEEDS_BOUNDARY.has(mark) ||
      next === '' ||
      /\s/.test(next) ||
      isSegmentEnd(end) ||
      (HALF_WIDTH_MARK.test(text[end - 1] ?? '') && CJK.test(next))
    if (
      bounded &&
      !inNumber &&
      !(single && mark === '.' && isAbbreviation(text, index))
    ) {
      ends.push(end)
    }
    index = end
  }
  return ends
}
