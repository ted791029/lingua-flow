// 解釋面板、單字卡片與單字庫解釋的標音（frontend/dsl.md 模組「標音」）。
import { readFileSync } from 'node:fs'
import { expect, type Locator, type Page } from '@playwright/test'
import { control } from '../../../support/control'
import { ECDICT } from '../../../support/dictionaryImport'
import { api } from '../../shared/ApiClient'
import { entryOf } from '../../shared/entries'
import { extensionWorker } from '../../shared/ExtensionWorker'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { isLocalUrl } from '../字幕/NoiseDriver'
import { clickWord, closePanel } from '../查詢解釋/PanelDriver'
import { reviewNext } from '../複習/ReviewPage'

/** 標音取得中沒有提示可以等，判斷沒有標音前先等這麼久（真實時間）。 */
const NO_READING_WAIT_MS = 1_000

/** 契約 `Transcription.yaml` 的 label 與畫面上的標示（母語是繁體中文）。 */
const LABELS: Readonly<Record<string, string>> = {
  現在式: 'present',
  過去式: 'past',
  名詞: 'noun',
  動詞: 'verb',
  形容詞: 'adjective',
  副詞: 'adverb',
}

interface Reading {
  readonly text: string
  readonly label: string | null
}

interface Transcription {
  readonly kind: string
  readonly readings: readonly Reading[]
}

/** 「名詞 [ˋrɛkɚd]、動詞 [rɪˋkɔrd]」拆成服務回覆的念法與標示。 */
function readingsOf(shown: string): Reading[] {
  return shown.split('、').map((part) => {
    const space = part.indexOf(' ')
    const label = space < 0 ? undefined : LABELS[part.slice(0, space)]
    const text = label === undefined ? part : part.slice(space + 1)
    return { text: text.replace(/^\[|\]$/g, ''), label: label ?? null }
  })
}

function expectReadings(
  transcription: Transcription | null | undefined,
  shown: string,
): void {
  expect(
    transcription?.readings.map(({ text, label }) => ({ text, label })),
  ).toEqual(readingsOf(shown))
}

async function transcriptionOf(
  text: string,
  language: string,
): Promise<Transcription | null> {
  const query = new URLSearchParams({ text, language })
  const result = await api.get(`/api/transcription?${query.toString()}`)
  expect(result.status).toBe(200)
  return (result.body as { transcription: Transcription | null }).transcription
}

/**
 * 依畫面順序把每個只含標示的元素與它後面的念法以空白連接，各念法以「、」連接。
 * 只給輔助工具的文字（視覺上藏起來的元素）不算。
 */
function shownReadings(container: Locator, prefix: string): Promise<string> {
  return container.evaluate((root, testId) => {
    const visibleText = (node: Node): string => {
      if (node instanceof Element) {
        const box = node.getBoundingClientRect()
        if (box.width <= 1 && box.height <= 1) {
          return ''
        }
        return Array.from(node.childNodes, visibleText).join('')
      }
      return node.textContent ?? ''
    }
    const parts: string[] = []
    let label: string | null = null
    for (const element of root.querySelectorAll(
      `[data-testid="${testId}"], [data-testid="${testId}-label"]`,
    )) {
      const text = visibleText(element).trim()
      if (element.getAttribute('data-testid') === `${testId}-label`) {
        if (label !== null) {
          return `標示沒有對應的念法：${label}`
        }
        label = text
      } else {
        parts.push(label === null ? text : `${label} ${text}`)
        label = null
      }
    }
    return label === null ? parts.join('、') : `標示沒有對應的念法：${label}`
  }, prefix)
}

/** 測試辭典中這個詞的音標（ECDICT 的第二欄）；沒有收錄時為空字串。 */
function phoneticOf(word: string): string {
  const row = readFileSync(ECDICT, 'utf8')
    .split(/\r?\n/)
    .find((line) => line.startsWith(`${word},`))
  return row?.split(',')[1] ?? ''
}

/** 去掉標音的元素後，其餘文字沒有其他音標。 */
async function expectNoOtherPhonetic(
  container: Locator,
  prefix: string,
  word: string,
): Promise<void> {
  const rest = await container.evaluate((root, testId) => {
    const copy = root.cloneNode(true) as Element
    copy
      .querySelectorAll(
        `[data-testid="${testId}"], [data-testid="${testId}-label"], style`,
      )
      .forEach((element) => element.remove())
    return copy.textContent ?? ''
  }, prefix)
  expect(rest).not.toMatch(/[[\]]/)
  const phonetic = phoneticOf(word)
  if (phonetic !== '') {
    expect(rest).not.toContain(phonetic)
  }
}

export async function failTranscription(world: World): Promise<void> {
  world.transcriptionFault = true
  await control.setTranscriptionFault(true)
}

async function lookedUpPanel(page: Page): Promise<Locator> {
  const panel = page.getByTestId('ext-panel')
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-panel-lookup-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  return panel
}

export async function assertPanelReading(
  world: World,
  text: string,
  shown: string,
): Promise<void> {
  const page = videoPageOf(world)
  const panel = await lookedUpPanel(page)
  await expect(page.getByTestId('ext-panel-selected')).toHaveText(text)
  await expect
    .poll(() => shownReadings(panel, 'ext-panel-reading'), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(shown)
  await expectNoOtherPhonetic(panel, 'ext-panel-reading', text)
  const { language } = await captionState(page)
  expectReadings(await transcriptionOf(text, language), shown)
}

export async function assertPanelWithoutReading(world: World): Promise<void> {
  const page = videoPageOf(world)
  await lookedUpPanel(page)
  await page.waitForTimeout(NO_READING_WAIT_MS)
  await expect(page.getByTestId('ext-panel-reading')).toHaveCount(0)
  const text = await page.getByTestId('ext-panel-selected').innerText()
  const { language } = await captionState(page)
  expect(await transcriptionOf(text, language)).toBeNull()
}

interface CardTranscription {
  readonly entry: { readonly text: string }
  readonly transcription?: Transcription | null
}

async function nextCard(world: World): Promise<CardTranscription> {
  const card = (await reviewNext(world)).nextCard as CardTranscription | null
  if (card === null) {
    throw new Error('沒有下一張卡片')
  }
  return card
}

async function cardSide(
  world: World,
  side: 'front' | 'back',
  text: string,
): Promise<Page> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    side,
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-review-text')).toHaveText(text)
  return page
}

export async function assertCardReading(
  world: World,
  side: 'front' | 'back',
  text: string,
  shown: string,
): Promise<void> {
  const page = await cardSide(world, side, text)
  const card = page.getByTestId('web-review-card')
  await expect
    .poll(() => shownReadings(card, 'web-review-reading'), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(shown)
  if (side === 'front') {
    const review = page.getByTestId('web-review-page')
    for (const testId of [
      'web-review-translation',
      'web-review-no-translation',
      'web-review-examples',
      'web-review-explain',
    ]) {
      await expect(review.getByTestId(testId)).toHaveCount(0)
    }
  }
  const next = await nextCard(world)
  expect(next.entry.text).toBe(text)
  expectReadings(next.transcription, shown)
}

export async function assertCardFrontWithoutReading(
  world: World,
  text: string,
): Promise<void> {
  const page = await cardSide(world, 'front', text)
  await expect(page.getByTestId('web-review-reading')).toHaveCount(0)
  const next = await nextCard(world)
  expect(next.entry.text).toBe(text)
  expect(next.transcription).toBeNull()
}

export async function assertEntryReading(
  world: World,
  text: string,
  shown: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const explain = page.locator(
    `[data-testid="web-explain"][aria-label="${text}的解釋"]`,
  )
  await expect
    .poll(() => shownReadings(explain, 'web-explain-reading'), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(shown)
  await expectNoOtherPhonetic(explain, 'web-explain-reading', text)
  const { language } = await entryOf(text)
  expectReadings(await transcriptionOf(text, language), shown)
}

/** 瀏覽器情境（含插件背景服務）到目前為止的連線只有本機、插件與假 YouTube 頁面，而且沒有帶出文字。 */
async function expectNothingSentOutside(
  world: World,
  text: string,
): Promise<void> {
  const worker = await extensionWorker(world.browser.context)
  const fromBackground = await worker.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => entry.name),
  )
  const urls = [...world.requests, ...fromBackground]
  expect(urls.filter((url) => !isLocalUrl(url))).toEqual([])
  for (const sent of world.youtubeRequests) {
    expect(decodeURIComponent(sent)).not.toContain(text)
  }
}

export async function assertTranscriptionStaysLocal(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const reading = page.getByTestId('ext-panel-reading')
  await expect(reading.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expectNothingSentOutside(world, text)
  await world.browser.context.route(
    (url) => !isLocalUrl(url.href),
    (route) => route.abort(),
  )
  await closePanel(world)
  await clickWord(world, text)
  await expect(reading.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
}
