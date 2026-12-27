// 語音清單、按下發音與念了什麼的斷言（frontend/dsl.md 模組「發音」）。
import { expect, type Page } from '@playwright/test'
import {
  configureFakeSpeech,
  DEFAULT_SPEECH,
  realNow,
  speechRecords,
  type FakeSpeechConfig,
  type FakeVoice,
  type SpeechRecord,
} from '../../../support/fakeSpeech'
import { twoFrames } from '../../../support/pageTiming'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { reviewNext, textOf } from '../複習/ReviewPage'

/** 開始念失敗的時限（20261225-153844/UI-02「發音失敗」），再多留畫面更新的時間。 */
const SPEECH_ERROR_TIMEOUT_MS = 8_000
/** 語音清單的判定時限。 */
const VOICES_TIMEOUT_MS = 3_000

async function configure(
  world: World,
  change: Partial<FakeSpeechConfig>,
): Promise<void> {
  world.speech = { ...world.speech, ...change }
  await configureFakeSpeech(world.browser.context, world.speech)
}

function voiceOf(language: string, local: boolean): FakeVoice {
  const lang = DEFAULT_SPEECH.voices.find(
    (voice) => voice.lang.split('-')[0] === languageTag(language),
  )?.lang
  return { lang: lang ?? languageTag(language), local, isDefault: false }
}

export function useLocalVoice(world: World, language: string): Promise<void> {
  return configure(world, { voices: [voiceOf(language, true)] })
}

export function useOnlineVoice(world: World, language: string): Promise<void> {
  return configure(world, { voices: [voiceOf(language, false)] })
}

/** 線上語音排在前面並是預設。 */
export function useBothVoices(world: World, language: string): Promise<void> {
  return configure(world, {
    voices: [
      { ...voiceOf(language, false), isDefault: true },
      voiceOf(language, true),
    ],
  })
}

export function useNoVoice(world: World, language: string): Promise<void> {
  const other = languageTag(language) === 'en' ? '日文' : '英文'
  return configure(world, { voices: [voiceOf(other, true)] })
}

export function setSpeechDuration(world: World, seconds: number) {
  return configure(world, { durationMs: seconds * 1000 })
}

export function cutOnlineSpeech(world: World): Promise<void> {
  return configure(world, { offline: true, onlineSilent: true })
}

export function silenceOnlineSpeech(world: World): Promise<void> {
  return configure(world, { onlineSilent: true })
}

/** 按發音（按鈕或按鍵）之前記下已有的筆數與時間。 */
export async function markSpeech(world: World, page: Page): Promise<void> {
  const count = (await speechRecords(page)).length
  world.speakMark = { count, clickedAt: await realNow(page) }
}

export async function pressSpeak(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await markSpeech(world, page)
  await page.getByTestId('web-review-speak').click()
  await twoFrames(page)
}

/** 等到第 `index` 筆紀錄符合條件後回傳全部紀錄。 */
async function recordsWhen(
  page: Page,
  ready: (records: SpeechRecord[]) => boolean,
): Promise<SpeechRecord[]> {
  await expect
    .poll(async () => ready(await speechRecords(page)), {
      timeout: SPEECH_ERROR_TIMEOUT_MS,
    })
    .toBe(true)
  return speechRecords(page)
}

const startedLast = (records: SpeechRecord[]) =>
  records.at(-1)?.startedAt != null

const primary = (tag: string) => tag.split('-')[0]

export async function assertSpoken(
  world: World,
  language: string,
  text: string,
): Promise<void> {
  const mark = world.speakMark
  if (mark === undefined) {
    throw new Error('斷言念出的內容之前沒有按過發音')
  }
  const page = await websitePageOf(world)
  const records = await recordsWhen(page, startedLast)
  const last = records.at(-1) as SpeechRecord
  const tag = languageTag(language)
  expect(last.text).toBe(text)
  expect(primary(last.lang)).toBe(tag)
  expect(primary(last.voice?.lang ?? '')).toBe(tag)
  expect(records.length).toBe(mark.count + 1)
  expect((await api.settings()).learningLanguage).toBe(tag)
  expect((await reviewNext(world)).nextCard?.entry.text).toBe(text)
}

export async function assertSpokenByLocal(
  world: World,
  language: string,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(page, startedLast)
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(last.voice?.local).toBe(true)
  expect(primary(last.voice?.lang ?? '')).toBe(languageTag(language))
  expect(records.every((record) => record.voice?.local === true)).toBe(true)
}

export async function assertNothingSpoken(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.waitForTimeout(1_000)
  expect(await speechRecords(page)).toEqual([])
}

export async function assertNothingMoreSpoken(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.waitForTimeout(1_000)
  expect((await speechRecords(page)).length).toBe(1)
}

export async function assertRestarted(
  world: World,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(
    page,
    (all) => all.length === 2 && startedLast(all),
  )
  const [first, second] = records as [SpeechRecord, SpeechRecord]
  expect([first.text, second.text]).toEqual([text, text])
  expect(first.endedAt).toBeNull()
  expect(first.cancelledAt).not.toBeNull()
  expect(first.cancelledAt as number).toBeLessThanOrEqual(
    second.startedAt as number,
  )
  expect(second.cancelledAt).toBeNull()
  expect(second.endedAt).toBeNull()
  await expect(page.getByTestId('web-review-speak-error')).toHaveCount(0)
}

export async function assertStopped(world: World, text: string): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(
    page,
    (all) => all.at(-1)?.cancelledAt != null,
  )
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(last.startedAt).not.toBeNull()
  expect(last.endedAt).toBeNull()
  await twoFrames(page)
  expect((await speechRecords(page)).length).toBe(records.length)
}

export async function assertSpeechUnavailable(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const button = page.getByTestId('web-review-speak')
  await expect(button).toBeVisible()
  await expect(button).toHaveAttribute('aria-disabled', 'true', {
    timeout: VOICES_TIMEOUT_MS,
  })
  const why = page.getByTestId('web-review-speak-unavailable')
  const language = (await api.settings()).learningLanguage
  const name = { en: '英文', ja: '日文', fr: '法文', ko: '韓文' }[
    language ?? ''
  ]
  await expect(why).toHaveText(
    textOf('website.review.speech.unavailable', { language: name ?? '' }),
  )
  const id = await why.getAttribute('id')
  await expect(button).toHaveAttribute('aria-describedby', id ?? '')
  // aria-disabled 的按鈕 Playwright 視為停用，以 force 模擬使用者仍然點下去
  await button.click({ force: true })
  await page.keyboard.press('p')
  await twoFrames(page)
  expect(await speechRecords(page)).toEqual([])
}

export async function assertSpeechFailed(
  world: World,
  reason: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const error = page.getByTestId('web-review-speak-error')
  await expect(error).toBeVisible({ timeout: SPEECH_ERROR_TIMEOUT_MS })
  const language = (await api.settings()).learningLanguage
  const name = { en: '英文', ja: '日文', fr: '法文', ko: '韓文' }[
    language ?? ''
  ]
  const code = reason.includes('網路')
    ? 'website.review.speech.offline'
    : 'website.review.speech.failed'
  await expect(error).toHaveText(textOf(code, { language: name ?? '' }))
  await expect(error).toContainText(reason)
  expect((await error.textContent())?.startsWith('無法發音')).toBe(true)
  const button = page.getByTestId('web-review-speak')
  await expect(button).not.toHaveAttribute('aria-disabled', 'true')
  const before = (await speechRecords(page)).length
  await configure(world, { offline: false, onlineSilent: false })
  await button.click()
  await expect(error).toHaveCount(0)
  await recordsWhen(
    page,
    (all) => all.length === before + 1 && startedLast(all),
  )
}

export async function assertStartedWithin(
  world: World,
  seconds: number,
  text: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(page, startedLast)
  const last = records.at(-1) as SpeechRecord
  expect(last.text).toBe(text)
  expect(
    (last.startedAt as number) - (world.speakMark?.clickedAt ?? 0),
  ).toBeLessThanOrEqual(seconds * 1000)
}

export async function assertOnlineReceivedOnly(
  world: World,
  text: string,
  language: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const records = await recordsWhen(page, (all) => all.length > 0)
  const online = records.filter((record) => record.voice?.local === false)
  expect(online).toHaveLength(1)
  expect(online[0]?.text).toBe(text)
  expect(primary(online[0]?.lang ?? '')).toBe(languageTag(language))
  expect(online[0]?.calledAt).toBeGreaterThanOrEqual(
    world.speakMark?.clickedAt ?? Infinity,
  )
}
