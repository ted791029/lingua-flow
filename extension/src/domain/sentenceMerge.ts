import {
  isSpaceSeparated,
  type CaptionSegment,
  type CaptionSentence,
} from './captionTrack'

/** 句末標點（FR-007）：句號、問號、驚嘆號與刪節號，含全形與半形。 */
const SENTENCE_ENDINGS = new Set(['.', '?', '!', '…', '。', '．', '？', '！'])
/** 每句最多合併的段數。 */
const MAX_SEGMENTS = 4
/** 相鄰兩段間隔超過這個毫秒數時不合併；剛好等於仍可合併。 */
const MAX_GAP_MS = 1000

function cleanText(text: string, joiner: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join(joiner)
}

function endsSentence(text: string): boolean {
  const trimmed = text.trimEnd()
  return trimmed !== '' && SENTENCE_ENDINGS.has(trimmed[trimmed.length - 1])
}

/**
 * 把連續的字幕段往後合併到以句末標點結尾的一段為止，每句最多 4 段，間隔超過 1 秒時不合併；
 * 整份字幕沒有任何一段以句末標點結尾時，一段就是一句。沒有文字的段不算一段。
 */
export function mergeSentences(
  segments: readonly CaptionSegment[],
  language: string,
): CaptionSentence[] {
  const joiner = isSpaceSeparated(language) ? ' ' : ''
  const cleaned = segments
    .map((segment) => ({ ...segment, text: cleanText(segment.text, joiner) }))
    .filter((segment) => segment.text !== '')
  const hasPunctuation = cleaned.some((segment) => endsSentence(segment.text))

  const sentences: CaptionSentence[] = []
  let group: typeof cleaned = []
  const flush = () => {
    if (group.length > 0) {
      const last = group[group.length - 1]
      sentences.push({
        startMs: group[0].startMs,
        endMs: last.startMs + last.durationMs,
        text: group.map((segment) => segment.text).join(joiner),
      })
      group = []
    }
  }

  for (const segment of cleaned) {
    const previous = group[group.length - 1]
    if (
      previous !== undefined &&
      segment.startMs - (previous.startMs + previous.durationMs) > MAX_GAP_MS
    ) {
      flush()
    }
    group.push(segment)
    if (
      !hasPunctuation ||
      endsSentence(segment.text) ||
      group.length >= MAX_SEGMENTS
    ) {
      flush()
    }
  }
  flush()
  return sentences
}
