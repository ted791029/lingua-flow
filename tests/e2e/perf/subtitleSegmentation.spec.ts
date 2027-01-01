import { existsSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import type { DisplaySentence } from '../../../apps/extension/src/domain/DisplaySentence'

// 20261230-233539 的 SC-001、SC-002、SC-003、SC-004、SC-006：以研究時保存的真實字幕與產品的切句程式量測。
// 字幕是 YouTube 影片的內容，不進版控，放在 captions/（見 README.md）

// 產品的 core 套件匯入 JSON 時沒有寫 import attribute（打包工具不需要）：Node 直接載入時在這裡補上，
// 再以動態匯入載入產品程式（靜態匯入會早於這個設定）
registerHooks({
  load: (url, context, nextLoad) =>
    nextLoad(
      url,
      url.endsWith('.json')
        ? { ...context, importAttributes: { type: 'json' } }
        : context,
    ),
})

type Product = {
  parseCaptionBody: typeof import('../../../apps/extension/src/adapter/youtube/captionInterceptor').parseCaptionBody
  BudouxPhraseSplitter: typeof import('../../../apps/extension/src/adapter/phrase/budoux/BudouxPhraseSplitter').BudouxPhraseSplitter
  CaptionSourceType: typeof import('../../../apps/extension/src/domain/CaptionSourceType').CaptionSourceType
  charsPerLine: typeof import('../../../apps/extension/src/domain/captionTrack').charsPerLine
  endsSentence: typeof import('../../../apps/extension/src/domain/sentenceEndings').endsSentence
  SubtitleTrack: typeof import('../../../apps/extension/src/domain/SubtitleTrack').SubtitleTrack
}
let product: Product

test.beforeAll(async () => {
  const src = '../../../apps/extension/src'
  product = {
    ...(await import(`${src}/adapter/youtube/captionInterceptor`)),
    ...(await import(`${src}/adapter/phrase/budoux/BudouxPhraseSplitter`)),
    ...(await import(`${src}/domain/CaptionSourceType`)),
    ...(await import(`${src}/domain/captionTrack`)),
    ...(await import(`${src}/domain/sentenceEndings`)),
    ...(await import(`${src}/domain/SubtitleTrack`)),
  }
})

const CAPTIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'captions')
const CAPTIONS = [
  'en-6PJnEdbq8qc.en-orig',
  'en-c1iXs66uYSk.en-orig',
  'en-Eo6nSjUWe68.en-orig',
  'ja-4EeTnIV05j4.ja',
  'ja-4EeTnIV05j4.ja-orig',
  'ja-67-fAdvRpSA.ja',
  'ja-67-fAdvRpSA.ja-orig',
  'ja-FLjSd3SL5NA.ja',
  'ja-FLjSd3SL5NA.ja-orig',
  'ko-8D3X8uCv_bA.ko',
  'ko-8D3X8uCv_bA.ko-orig',
  'ko-KREOAfy32R4.ko',
  'ko-KREOAfy32R4.ko-orig',
  'ko-pUxlwAcBeh0.ko',
  'ko-pUxlwAcBeh0.ko-orig',
  'zh-lUNoOxTZJi4.zh-TW',
]
/** 有自己翻譯的顯示句至少要占的比例：兩部有標點的英文（SC-001）與幾乎沒有標點的一部（SC-002）。 */
const OWN_TRANSLATION_SHARE: Readonly<Record<string, number>> = {
  'en-c1iXs66uYSk.en-orig': 0.8,
  'en-Eo6nSjUWe68.en-orig': 0.8,
  'en-6PJnEdbq8qc.en-orig': 0.2,
}
const MAX_DISPLAY_MS = 7000
const MAX_LINES = 2
/** 中間有「.」「,」「:」的數字。 */
const NUMBER_WITH_MARK = /\p{Nd}+(?:[.,:．，：]\p{Nd}+)+/gu

function read(name: string) {
  const path = join(CAPTIONS_DIR, `${name}.json3`)
  expect(existsSync(path), `缺少字幕 ${path}`).toBe(true)
  const segments = product.parseCaptionBody(readFileSync(path, 'utf8'))
  expect(segments.length, `${name} 沒有任何字幕段`).toBeGreaterThan(0)
  const tag = name.slice(name.lastIndexOf('.') + 1)
  return {
    segments,
    language: tag.replace(/-orig$/, ''),
    source: tag.endsWith('-orig')
      ? product.CaptionSourceType.AUTO_GENERATED
      : product.CaptionSourceType.MANUAL,
  }
}

/** 照 `SubtitleTrack` 播放時的做法切成顯示句，每個字幕句一組。 */
function split({ segments, language, source }: ReturnType<typeof read>) {
  return new product.SubtitleTrack(
    segments,
    language,
    source,
    new product.BudouxPhraseSplitter(),
  )
    .splitIntoSentences()
    .map((sentence, index) => ({
      text: sentence.getOriginal(),
      displays: sentence.splitIntoDisplaySentences(language, index),
    }))
}

function snapshot(displays: readonly DisplaySentence[]) {
  return displays.map((display) => [
    display.getOriginal(),
    display.startTime(),
    display.endTime(),
    display.sentenceIndex,
    display.getTranslationUnit(),
  ])
}

/** 每個中間有符號的數字出現的次數；被切開的數字在切句後會變少。 */
function numbersIn(texts: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const text of texts) {
    for (const [number] of text.matchAll(NUMBER_WITH_MARK)) {
      counts[number] = (counts[number] ?? 0) + 1
    }
  }
  return counts
}

// 探索試用找到的縮寫（FR-001）：這些句點不是句末，月份後面不是數字時仍是句末
for (const { text, sentences } of [
  {
    text: 'On Jan. 5, we met Dr. Lee. It rained.',
    sentences: ['On Jan. 5, we met Dr. Lee.', 'It rained.'],
  },
  {
    text: 'A.I. is changing the U.K. at 9:30 p.m. today. Yes.',
    sentences: ['A.I. is changing the U.K. at 9:30 p.m. today.', 'Yes.'],
  },
  {
    text: 'We moved here in Jan. It was cold.',
    sentences: ['We moved here in Jan.', 'It was cold.'],
  },
]) {
  test(`縮寫：${text}`, () => {
    const track = new product.SubtitleTrack(
      [{ text, startMs: 0, durationMs: 5000 }],
      'en',
      product.CaptionSourceType.MANUAL,
      new product.BudouxPhraseSplitter(),
    )
    expect(track.splitIntoSentences().map((s) => s.getOriginal())).toEqual(
      sentences,
    )
  })
}

test('縮寫：切成兩條時不把月份縮寫後面當成標點', () => {
  const text =
    'My whole family finally moved into the new house on Jan. 5 and everybody was really happy about it.'
  expect(
    split({
      segments: [{ text, startMs: 0, durationMs: 6000 }],
      language: 'en',
      source: product.CaptionSourceType.MANUAL,
    }).flatMap(({ displays }) => displays.map((d) => d.getOriginal())),
  ).toEqual([
    'My whole family finally moved into the new house',
    'on Jan. 5 and everybody was really happy about it.',
  ])
})

for (const name of CAPTIONS) {
  test(`切句：${name}`, () => {
    const caption = read(name)
    const sentences = split(caption)
    const all = sentences.flatMap((sentence) => sentence.displays)
    const spoken = all.filter((display) => display.isSpoken())
    expect(spoken.length).toBeGreaterThan(0)

    // 所屬字幕句只有一條，或各條的翻譯單位不同
    const own = sentences
      .filter(
        ({ displays }) =>
          new Set(displays.map((d) => d.getTranslationUnit())).size ===
          displays.length,
      )
      .flatMap(({ displays }) => displays)
      .filter((display) => display.isSpoken()).length
    const share = own / spoken.length

    const maxChars = product.charsPerLine(caption.language) * MAX_LINES
    const tooLong = all
      .filter((display) => display.getOriginal().length > maxChars)
      .map((display) => display.getOriginal())
    const longestMs = Math.max(
      ...all.map((display) => display.endTime() - display.startTime()),
    )
    const mostDisplays = (ended: boolean) =>
      Math.max(
        0,
        ...sentences
          .filter(({ text }) => product.endsSentence(text) === ended)
          .map(({ displays }) => displays.length),
      )
    // 空白、換行與不以空白分隔的語言，字幕段的接法不影響數字的比對
    const sourceNumbers = numbersIn(caption.segments.map((s) => s.text))
    const shownNumbers = numbersIn(all.map((d) => d.getOriginal()))
    const cutNumbers = Object.entries(sourceNumbers).filter(
      ([number, count]) => (shownNumbers[number] ?? 0) < count,
    )

    console.log(
      `${name}：顯示句 ${spoken.length}，有自己翻譯 ${(share * 100).toFixed(1)}%，` +
        `超過兩行 ${tooLong.length}，最長 ${(longestMs / 1000).toFixed(2)} 秒，` +
        `每個字幕句最多 ${mostDisplays(true)} 條（有句末標點）、${mostDisplays(false)} 條（沒有），` +
        `數字 ${Object.values(sourceNumbers).reduce((a, b) => a + b, 0)} 個、切開 ${cutNumbers.length}`,
    )

    const threshold = OWN_TRANSLATION_SHARE[name]
    if (threshold !== undefined) {
      expect.soft(share, 'SC-001、SC-002').toBeGreaterThanOrEqual(threshold)
    }
    expect.soft(tooLong, 'SC-003 兩行').toEqual([])
    expect.soft(longestMs, 'SC-003 7 秒').toBeLessThanOrEqual(MAX_DISPLAY_MS)
    expect
      .soft(mostDisplays(false), 'SC-004 沒有句末標點')
      .toBeLessThanOrEqual(2)
    expect.soft(mostDisplays(true), 'SC-004 有句末標點').toBeLessThanOrEqual(4)
    expect.soft(cutNumbers, 'SC-006').toEqual([])
    expect(
      snapshot(split(caption).flatMap((sentence) => sentence.displays)),
      '同一份字幕切兩次',
    ).toEqual(snapshot(all))
  })
}
