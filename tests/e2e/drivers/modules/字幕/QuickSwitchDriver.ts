import { expect, type Page } from '@playwright/test'
import { advancePluginClock } from '../../shared/PluginControl'
import {
  readSwitchRecord,
  sampleScreen,
  startSwitchRecord,
  type ScreenSample,
} from '../../shared/SwitchRecord'
import {
  captionState,
  currentPosition,
  eventsOf,
  isPaused,
  settleFrames,
  spokenRange,
  switchIsOn,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 快速切換的功能名稱與按鍵。 */
const KEYS: ReadonlyMap<string, 'a' | 's' | 'd'> = new Map([
  ['上一句', 'a'],
  ['重播本句', 's'],
  ['下一句', 'd'],
])

/** 修飾鍵名稱與 Playwright 的按鍵名稱。 */
const MODIFIERS: ReadonlyMap<string, string> = new Map([
  ['Ctrl', 'Control'],
  ['Alt', 'Alt'],
  ['Shift', 'Shift'],
  ['Win', 'Meta'],
])

/** 按住不放時重複按下的間隔與次數。 */
const REPEAT_INTERVAL_MS = 50
const REPEAT_COUNT = 10

/** SC-002：開始播放的位置不晚於該句第一個字，最多提早這麼多秒。 */
const MAX_EARLY_S = 0.2
/** 浮點數與媒體跳轉的誤差（秒）。 */
const POSITION_EPSILON_S = 0.01
/** 20261218-234241/SC-001：字幕出現時間的容許誤差（秒）。 */
const APPEAR_TOLERANCE_S = 0.1

/** SC-010：提示出現的時限與消失時間的下限、上限（毫秒）。 */
const HINT_APPEAR_MS = 200
const HINT_MIN_VISIBLE_MS = 750
const HINT_MAX_VISIBLE_MS = 1_250

/** 「影片沒有切換句子」「畫面沒有顯示提示」觀察的真實時間與位置誤差。 */
const OBSERVE_MS = 1_000
const ADVANCE_TOLERANCE_S = 0.3

/** 等影片播完一句的上限（固定影片的一句最長 7 秒）。 */
const SENTENCE_END_TIMEOUT_MS = 15_000

function keyOf(name: string): 'a' | 's' | 'd' {
  const key = KEYS.get(name)
  if (key === undefined) {
    throw new Error(`不認識的切換功能：${name}`)
  }
  return key
}

/** 開始切換紀錄並記下按鍵前的視角與按鍵次數。 */
async function beforeKey(world: World, key: 'a' | 's' | 'd'): Promise<Page> {
  const page = videoPageOf(world)
  // 剛關閉 YouTube 字幕時，等插件讀到播放器的新狀態（出現開啟字幕的提示）才按
  if (!(await captionState(page)).on && (await switchIsOn(page))) {
    await expect(page.getByTestId('ext-caption-notice')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
  }
  world.keyBaseline = { ...(await startSwitchRecord(page)), key }
  return page
}

/** 記下按鍵前的狀態、按下切換功能的按鍵，等插件處理完。 */
async function withSwitchKey(
  world: World,
  name: string,
  act: (page: Page, key: 'a' | 's' | 'd') => Promise<void>,
): Promise<void> {
  const key = keyOf(name)
  const page = await beforeKey(world, key)
  await act(page, key)
  await settleFrames(page)
}

export function pressSwitchKey(world: World, name: string): Promise<void> {
  return withSwitchKey(world, name, (page, key) => page.keyboard.press(key))
}

export function holdSwitchKey(world: World, name: string): Promise<void> {
  return withSwitchKey(world, name, async (page, key) => {
    await page.keyboard.down(key)
    for (let repeat = 0; repeat < REPEAT_COUNT; repeat += 1) {
      await page.waitForTimeout(REPEAT_INTERVAL_MS)
      await page.keyboard.down(key)
    }
    await page.keyboard.up(key)
  })
}

export function pressSwitchKeyWithCapsLock(
  world: World,
  name: string,
): Promise<void> {
  return withSwitchKey(world, name, (page, key) =>
    page.keyboard.press(key.toUpperCase()),
  )
}

export async function pressSwitchKeyWithModifier(
  world: World,
  modifier: string,
  name: string,
): Promise<void> {
  const held = MODIFIERS.get(modifier)
  if (held === undefined) {
    throw new Error(`不認識的修飾鍵：${modifier}`)
  }
  await withSwitchKey(world, name, async (page, key) => {
    await page.keyboard.down(held)
    await page.keyboard.press(key)
    await page.keyboard.up(held)
  })
}

async function rangeOf(
  world: World,
  sentence: string,
): Promise<{ start: number; end: number }> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(videoPageOf(world))
  return spokenRange(
    video,
    captions.language,
    sentence,
    captions.translationLanguage,
  )
}

/** 不操作畫面，等影片播過目前這一句的結束時間。 */
export async function waitForSentenceEnd(world: World): Promise<void> {
  const page = videoPageOf(world)
  const original = page.getByTestId('ext-subtitle-original')
  let end = 0
  // 切換後字幕還沒換成目標句時，畫面上的文字與影片位置對不上
  await expect(async () => {
    const sentence = await original.textContent({ timeout: 1_000 })
    const range = await rangeOf(world, sentence ?? '')
    const position = await currentPosition(page)
    expect(position).toBeGreaterThanOrEqual(range.start - MAX_EARLY_S)
    expect(position).toBeLessThan(range.end)
    end = range.end
  }).toPass({ timeout: UI_TIMEOUT_MS })
  await expect
    .poll(() => currentPosition(page), {
      timeout: SENTENCE_END_TIMEOUT_MS,
      intervals: [50],
    })
    .toBeGreaterThan(end)
}

/** 等這次操作後主播放器跳轉。 */
async function waitForSeek(page: Page): Promise<void> {
  await expect
    .poll(async () => (await readSwitchRecord(page)).seeks.length, {
      message: '這次操作後影片沒有跳轉',
      timeout: UI_TIMEOUT_MS,
    })
    .toBeGreaterThan(0)
}

/** 以切換紀錄判斷：這次按鍵後恰好跳轉一次，從該句第一個說出的字播放。 */
export async function assertSwitchedToStart(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const { start } = await rangeOf(world, sentence)
  await waitForSeek(page)
  await page.waitForTimeout(500)
  const { seeks } = await readSwitchRecord(page)
  expect(seeks, '這次操作後恰好跳轉一次').toHaveLength(1)
  expect(seeks[0].position, '不晚於第一個字').toBeLessThanOrEqual(
    start + POSITION_EPSILON_S,
  )
  expect(seeks[0].position, '最多提早 0.2 秒').toBeGreaterThanOrEqual(
    Math.max(start - MAX_EARLY_S, 0) - POSITION_EPSILON_S,
  )
  expect(await isPaused(page), '跳轉後影片播放中').toBe(false)
  const before = await currentPosition(page)
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(before)
  // 查證：跳轉後字幕出現的第一個文字是該句（沒有改變時是畫面上原有的文字）
  await expect
    .poll(
      async () => {
        const record = await readSwitchRecord(page)
        const first = record.captions.find(
          (entry) => entry.t > record.seeks[0].t && entry.text !== null,
        )
        return first?.text ?? (await sampleScreen(page)).text
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(sentence)
}

/** 畫面上的字幕是目前影片位置的那一條。 */
function captionMatches(
  world: World,
  language: string,
  translationLanguage: string | undefined,
  switchOn: boolean,
  captionsOn: boolean,
  sample: ScreenSample,
): boolean {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const at = sample.position * 1000
  const current = captionsOn
    ? eventsOf(video, language, translationLanguage).find(
        (event) => event.startMs <= at && at < event.startMs + event.durationMs,
      )
    : undefined
  if (!switchOn) {
    return sample.nativeText === (current?.text ?? '')
  }
  if (current === undefined) {
    return sample.text === null || sample.text === ''
  }
  // 顯示句可能由多條字幕合併，或由一條字幕切開
  return (
    sample.text !== null &&
    sample.text !== '' &&
    (sample.text.includes(current.text) || current.text.includes(sample.text))
  )
}

/** 跟讀開啟且沒有暫停作用。 */
async function shadowingIsActive(page: Page): Promise<boolean> {
  return (
    (await page
      .getByTestId('ext-shadowing-switch')
      .getAttribute('aria-checked')) === 'true' &&
    (await page.getByTestId('ext-shadowing-notice').count()) === 0
  )
}

export async function assertNotSwitched(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.waitForTimeout(OBSERVE_MS)
  const record = await readSwitchRecord(page)
  const sample = await sampleScreen(page)
  expect(record.seeks, '主播放器沒有任何跳轉').toHaveLength(0)
  if (record.startPaused) {
    expect(sample.paused, '原本暫停時仍暫停').toBe(true)
    expect(
      Math.abs(sample.position - record.startPosition),
    ).toBeLessThanOrEqual(POSITION_EPSILON_S)
  } else {
    expect(sample.paused, '原本播放中時仍播放中').toBe(false)
    const elapsed = (sample.now - record.startTime) / 1000
    expect(
      Math.abs(sample.position - record.startPosition - elapsed),
      '位置前進的量等於經過的真實時間',
    ).toBeLessThanOrEqual(ADVANCE_TOLERANCE_S)
  }
  const captions = await captionState(page)
  const switchOn = await switchIsOn(page)
  const adShowing = (await page.locator('#movie_player.ad-showing').count()) > 0
  if (switchOn && (adShowing || (await shadowingIsActive(page)))) {
    // 播放廣告或跟讀作用中時插件不顯示字幕，YouTube 原本的字幕也維持隱藏
    await expect(page.getByTestId('ext-subtitle-original')).toBeHidden({
      timeout: 1_000,
    })
    await expect(page.locator('.ytp-caption-window-container')).toBeHidden({
      timeout: 1_000,
    })
    return
  }
  await expect
    .poll(
      async () =>
        captionMatches(
          world,
          captions.language,
          captions.translationLanguage,
          switchOn,
          captions.on,
          await sampleScreen(page),
        ),
      {
        message: '畫面上的字幕是目前影片位置的那一條',
        timeout: 1_000,
      },
    )
    .toBe(true)
}

export async function assertContinuesTo(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const { start, end } = await rangeOf(world, sentence)
  const before = await readSwitchRecord(page)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(sentence, {
    timeout: UI_TIMEOUT_MS,
  })
  const position = await currentPosition(page)
  const record = await readSwitchRecord(page)
  expect(record.seeks, '等待期間沒有跳轉').toHaveLength(before.seeks.length)
  expect(record.pauses, '等待期間沒有暫停').toHaveLength(before.pauses.length)
  expect(await isPaused(page), '影片仍在播放中').toBe(false)
  const appeared = record.captions.findLast((entry) => entry.text === sentence)
  expect(appeared?.position ?? position).toBeGreaterThanOrEqual(
    start - APPEAR_TOLERANCE_S,
  )
  expect(appeared?.position ?? position).toBeLessThanOrEqual(
    end + APPEAR_TOLERANCE_S,
  )
}

export async function assertNothingElseBefore(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const { start } = await rangeOf(world, sentence)
  await waitForSeek(page)
  // 播過出現時間一小段，提早的期間與出現的那一刻都已記下
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(start + 0.5)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(sentence, {
    timeout: UI_TIMEOUT_MS,
  })
  const record = await readSwitchRecord(page)
  const seek = record.seeks[0]
  const after = record.captions.filter((entry) => entry.t > seek.t)
  expect([null, sentence], '跳轉當下的字幕').toContain(seek.text)
  expect(
    after.filter((entry) => entry.text !== null && entry.text !== sentence),
    '跳轉後沒有出現過其他文字',
  ).toEqual([])
  const appeared = after.find((entry) => entry.text === sentence)
  if (appeared !== undefined) {
    expect(appeared.position, '不早於該句的出現時間').toBeGreaterThanOrEqual(
      start - APPEAR_TOLERANCE_S,
    )
  }
  const until = appeared?.t ?? seek.t
  const atSeek = record.native.findLast((entry) => entry.t <= seek.t)
  expect(
    [
      atSeek,
      ...record.native.filter((entry) => entry.t > seek.t && entry.t <= until),
    ].filter((entry) => entry?.visible),
    'YouTube 原本的字幕在這段期間不可見',
  ).toEqual([])
}

/** 以切換紀錄判斷：從主播放器跳轉到該句出現為止，翻譯列沒有出現過這段翻譯。 */
export async function assertNoTranslationBefore(
  world: World,
  sentence: string,
  translation: string,
): Promise<void> {
  const page = videoPageOf(world)
  const { start } = await rangeOf(world, sentence)
  await waitForSeek(page)
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(start + 0.5)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(sentence, {
    timeout: UI_TIMEOUT_MS,
  })
  const record = await readSwitchRecord(page)
  const seek = record.seeks[0]
  expect(
    seek.position,
    '跳轉目標早於該句的出現時間（有提早播放）',
  ).toBeLessThan(start)
  const appeared = record.captions.find(
    (entry) => entry.t > seek.t && entry.text === sentence,
  )
  if (appeared === undefined) {
    // 跳轉前後畫面一直是該句
    expect(seek.text).toBe(sentence)
  } else {
    expect(appeared.position, '不早於該句的出現時間').toBeGreaterThanOrEqual(
      start - APPEAR_TOLERANCE_S,
    )
  }
  const atSeek = record.translations.findLast((entry) => entry.t <= seek.t)
  const shown = [
    atSeek === undefined ? record.startTranslation : atSeek.text,
    ...record.translations
      .filter(
        (entry) =>
          entry.t > seek.t && (appeared === undefined || entry.t <= appeared.t),
      )
      .map((entry) => entry.text),
  ]
  expect(shown, '提早播放的期間翻譯列顯示過的文字').not.toContain(translation)
}

export async function assertHintShownBriefly(
  world: World,
  hint: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-quick-switch-hint')).toHaveText(hint, {
    timeout: UI_TIMEOUT_MS,
  })
  const record = await readSwitchRecord(page)
  const appeared = record.hints.find((entry) => entry.text === hint)
  // 按鍵前同樣的提示還在時沒有新的紀錄
  if (appeared === undefined) {
    expect(record.startHint).toBe(hint)
  } else {
    expect(
      appeared.t - record.startTime,
      'SC-010 出現的時限',
    ).toBeLessThanOrEqual(HINT_APPEAR_MS)
  }
  expect(
    record.hints.filter((entry) => entry.text !== null && entry.text !== hint),
    '沒有出現過其他提示文字',
  ).toEqual([])
  expect(record.maxHints, '同時只有一個提示').toBe(1)
  expect(record.hintOutsideStatus, '提示在播報區之內').toBe(false)
  await advancePluginClock(page, HINT_MIN_VISIBLE_MS)
  await settleFrames(page)
  await expect(page.getByTestId('ext-quick-switch-hint')).toHaveText(hint, {
    timeout: 100,
  })
  await advancePluginClock(page, HINT_MAX_VISIBLE_MS - HINT_MIN_VISIBLE_MS)
  await expect(page.getByTestId('ext-quick-switch-hint')).toHaveCount(0, {
    timeout: 500,
  })
}

export async function assertNoHint(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.waitForTimeout(OBSERVE_MS)
  const record = await readSwitchRecord(page)
  expect(record.maxHints, '沒有出現過快速切換的提示').toBe(0)
}
