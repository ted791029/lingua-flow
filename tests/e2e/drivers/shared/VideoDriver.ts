import { expect, type Page } from '@playwright/test'
import { loadVideoByTitle, type FakeVideo } from '../../support/fakeYoutube'
import { languageTag } from './languages'
import {
  configurePluginSpeech,
  makeTranslatorFail,
  makeTranslatorUnavailable,
  setPluginClock,
} from './PluginControl'
import { DEFAULT_SPEECH } from '../../support/fakeSpeech'
import { startSwitchRecord } from './SwitchRecord'
import type { World } from './World'

/** 等插件的元件出現或消失的上限（毫秒）。 */
export const UI_TIMEOUT_MS = 8_000

const MAIN_VIDEO = 'video.html5-main-video'

export function videoPageOf(world: World): Page {
  if (world.videoPage === undefined) {
    throw new Error('還沒有影片分頁，要先「開啟影片」')
  }
  return world.videoPage
}

export async function waitForSwitch(page: Page): Promise<void> {
  await expect(page.getByTestId('ext-switch')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

/** 影片從頭開始播放。 */
async function playFromStart(page: Page): Promise<void> {
  // 換影片後媒體重新載入，載入完成前設定播放位置不會生效
  await page.waitForFunction(
    (selector) =>
      (document.querySelector<HTMLVideoElement>(selector)?.readyState ?? 0) >=
      3,
    MAIN_VIDEO,
    { timeout: UI_TIMEOUT_MS },
  )
  await page.evaluate((selector) => {
    const media = document.querySelector<HTMLVideoElement>(selector)
    if (media === null) {
      throw new Error('假頁面沒有主播放器')
    }
    media.currentTime = 0
    return media.play()
  }, MAIN_VIDEO)
}

/** 重新載入頁面後，插件測試版的假模組回到預設，要把已注入的故障再通知一次。 */
export async function applyInjectedFaults(
  world: World,
  page: Page,
): Promise<void> {
  if (world.translatorUnavailable) {
    await makeTranslatorUnavailable(page)
  }
  for (const text of world.failingTexts) {
    await makeTranslatorFail(page, text)
  }
  // 假的發音的設定不跨頁保存
  if (world.speech !== DEFAULT_SPEECH) {
    await configurePluginSpeech(page, world.speech)
  }
}

/** 開啟影片：還沒有假 YouTube 頁面時前往 `/watch`，已經在假頁面時以站內換頁切換（不重新載入）。 */
export async function openVideo(world: World, title: string): Promise<void> {
  const video = loadVideoByTitle(title)
  // 切換過的音軌只屬於原本那部影片
  if (world.currentVideo?.id !== video.id) {
    world.youtube.options.audioLanguage = undefined
    world.youtube.options.isAutoDubbed = undefined
  }
  await world.youtube.install(world.browser.context, [video])
  let page = world.videoPage
  if (
    page !== undefined &&
    !page.isClosed() &&
    page.url().startsWith('https://www.youtube.com/')
  ) {
    await world.youtube.navigate(page, video)
  } else {
    page = await world.browser.context.newPage()
    world.videoPage = page
    await world.youtube.open(page, video)
  }
  world.currentVideo = video
  await waitForSwitch(page)
  await setPluginClock(page, world.testNow)
  await applyInjectedFaults(world, page)
  await playFromStart(page)
}

export async function reloadVideoPage(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.reload()
  await waitForSwitch(page)
  await setPluginClock(page, world.testNow)
  await applyInjectedFaults(world, page)
}

/** 使用者重新整理影片頁：和 YouTube 相同，載入後影片自動從頭播放；重新整理前已暫停時維持暫停。 */
export async function reloadVideoPageAsUser(world: World): Promise<void> {
  const wasPlaying = !(await isPaused(videoPageOf(world)))
  await reloadVideoPage(world)
  if (wasPlaying) {
    await playFromStart(videoPageOf(world))
  }
}

interface CaptionState {
  readonly on: boolean
  readonly language: string
  readonly translationLanguage: string | undefined
}

export function captionState(page: Page): Promise<CaptionState> {
  return page.evaluate(() => {
    const state = (
      window as unknown as {
        __fakeYoutube: {
          state: {
            captionsOn: boolean
            captionLanguage: string
            translationLanguage: string | null
          }
        }
      }
    ).__fakeYoutube.state
    return {
      on: state.captionsOn,
      language: state.captionLanguage,
      translationLanguage: state.translationLanguage ?? undefined,
    }
  })
}

/** 字幕軌中組成這一句的連續片段（合併斷句後的整句）。 */
function sentenceSegments(
  video: FakeVideo,
  language: string,
  sentence: string,
  translationLanguage?: string,
) {
  // 自動翻譯的字幕軌（來源語言>目標語言）的內容在 autoTranslations
  const events =
    translationLanguage === undefined
      ? (video.captions[language] ?? [])
      : (video.autoTranslations?.[`${language}>${translationLanguage}`] ?? [])
  for (let first = 0; first < events.length; first += 1) {
    for (const joiner of [' ', '']) {
      let text = ''
      for (let last = first; last < events.length; last += 1) {
        text =
          last === first
            ? events[last].text
            : `${text}${joiner}${events[last].text}`
        if (text === sentence) {
          return events.slice(first, last + 1)
        }
        if (!sentence.startsWith(text)) {
          break
        }
      }
    }
  }
  throw new Error(
    `影片 ${video.title} 的 ${language} 字幕軌沒有這一句：${sentence}`,
  )
}

export async function switchIsOn(page: Page): Promise<boolean> {
  return (
    (await page.getByTestId('ext-switch').getAttribute('aria-checked')) ===
    'true'
  )
}

type CaptionEvent = FakeVideo['captions'][string][number]

export function eventsOf(
  video: FakeVideo,
  language: string,
  translationLanguage?: string,
): readonly CaptionEvent[] {
  return translationLanguage === undefined
    ? (video.captions[language] ?? [])
    : (video.autoTranslations?.[`${language}>${translationLanguage}`] ?? [])
}

/**
 * 事件中第 `charIndex` 個字元所屬的字開始說出的時間（20261218-234241/R-01）：有每個字的時間時取該字的時間，
 * 沒有時依字元位置按事件的長度等比例推算。
 */
function timeOfCharacter(event: CaptionEvent, charIndex: number): number {
  if (event.words !== undefined) {
    let end = 0
    for (const word of event.words) {
      end += word.text.length
      if (charIndex < end) {
        return event.startMs + word.offsetMs
      }
    }
    // 超過最後一個字（事件最後一條顯示句的結尾）
    return event.startMs + event.durationMs
  }
  return (
    event.startMs +
    Math.round((event.durationMs * charIndex) / Math.max(event.text.length, 1))
  )
}

/** 找出一句顯示句（或一個字）開始說出的時間；找不到時丟出錯誤。 */
function locateText(
  video: FakeVideo,
  language: string,
  text: string,
  translationLanguage?: string,
): number {
  const events = eventsOf(video, language, translationLanguage)
  try {
    // 跨字幕段合併成的整句：第一段的開始時間
    return sentenceSegments(video, language, text, translationLanguage)[0]
      .startMs
  } catch {
    // 整句不是連續字幕段的組合：找包含它的字幕段
  }
  for (const event of events) {
    const index = event.text.indexOf(text)
    if (index >= 0) {
      return timeOfCharacter(event, index)
    }
  }
  // 跨字幕段、從段中開始的句子：把各段以空白相接後找，再換算成所在段的字元位置
  let joined = ''
  const starts: number[] = []
  for (const event of events) {
    starts.push(joined.length)
    joined += `${event.text} `
  }
  const at = joined.indexOf(text)
  if (at >= 0) {
    let order = starts.length - 1
    while (starts[order] > at) {
      order -= 1
    }
    return timeOfCharacter(events[order], at - starts[order])
  }
  throw new Error(
    `影片 ${video.title} 的 ${language} 字幕軌沒有這一句：${text}`,
  )
}

/** 聲音標示與音樂符號：不算說話的內容。 */
const SOUND_TAGS = /\[[^\]]*\]|\([^)]*\)|[♪♫]/g

/** 顯示句只是字幕段的一部分、後面還有說話內容時，這一條自己的結束時間（毫秒）。 */
function pieceEndTime(
  video: FakeVideo,
  language: string,
  sentence: string,
  translationLanguage?: string,
): number | undefined {
  const event = eventsOf(video, language, translationLanguage).find(
    (candidate) => candidate.text.includes(sentence),
  )
  if (event === undefined) {
    return undefined
  }
  const after = event.text.indexOf(sentence) + sentence.length
  const rest = event.text.slice(after).replace(SOUND_TAGS, '')
  return rest.replace(/[>＞\s]/g, '') === ''
    ? undefined
    : timeOfCharacter(event, after)
}

/** 一句顯示句從第一個說出的字開始、到最後一段字幕結束的時間（秒）；切開的分條取它自己的結束時間。 */
export function spokenRange(
  video: FakeVideo,
  language: string,
  sentence: string,
  translationLanguage?: string,
): { start: number; end: number } {
  const spoken = sentence.replace(SOUND_TAGS, '').trim()
  const startMs = locateText(
    video,
    language,
    spoken === '' ? sentence : spoken,
    translationLanguage,
  )
  const last = eventsOf(video, language, translationLanguage).findLast(
    (event) => sentence.includes(event.text) || event.text.includes(sentence),
  )
  if (last === undefined) {
    throw new Error(
      `影片 ${video.title} 的 ${language} 字幕軌沒有這一句：${sentence}`,
    )
  }
  return {
    start: startMs / 1000,
    end:
      (pieceEndTime(video, language, sentence, translationLanguage) ??
        last.startMs + last.durationMs) / 1000,
  }
}

/** 影片播放到一條沒有人說話的字幕（目前字幕軌中第一條相同內容的字幕），維持原本的播放或暫停。 */
export async function playToCaption(
  world: World,
  content: string,
): Promise<void> {
  const page = videoPageOf(world)
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(page)
  const event = eventsOf(
    video,
    captions.language,
    captions.translationLanguage,
  ).find((candidate) => candidate.text === content)
  if (event === undefined) {
    throw new Error(`影片 ${video.title} 沒有這條字幕：${content}`)
  }
  await setPosition(page, event.startMs / 1000 + SETTLE_AFTER_START_S)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(content, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 從結尾前 1 秒讓影片自然播到結尾。 */
export async function playToEnd(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.evaluate((selector) => {
    const media = document.querySelector<HTMLVideoElement>(selector)
    if (media === null) {
      throw new Error('假頁面沒有主播放器')
    }
    media.currentTime = media.duration - 1
    return media.play()
  }, MAIN_VIDEO)
  await page.waitForFunction(
    (selector) =>
      document.querySelector<HTMLVideoElement>(selector)?.ended === true,
    MAIN_VIDEO,
    { timeout: UI_TIMEOUT_MS },
  )
}

/** 假頁面切換為播放廣告。 */
export async function startAd(world: World): Promise<void> {
  const page = videoPageOf(world)
  await world.youtube.setAdShowing(page, true)
  await settleFrames(page)
}

const SEARCH_BOX = 'input[name="search_query"]'

export async function assertSearchBox(
  world: World,
  text: string,
): Promise<void> {
  const box = videoPageOf(world).locator(SEARCH_BOX)
  await expect(box).toHaveValue(text, { timeout: UI_TIMEOUT_MS })
  await expect(box).toBeFocused({ timeout: UI_TIMEOUT_MS })
}

function sphericalView(page: Page): Promise<{ yaw: number; pitch: number }> {
  return page.evaluate(() => {
    const view = (
      document.getElementById('movie_player') as unknown as {
        getSphericalProperties(): { yaw: number; pitch: number }
      }
    ).getSphericalProperties()
    return { yaw: view.yaw, pitch: view.pitch }
  })
}

function receivedKeyCount(page: Page, key: string): Promise<number> {
  return page.evaluate(
    (name) =>
      (
        window as unknown as {
          __fakeYoutube: { receivedKeys: Record<string, number> }
        }
      ).__fakeYoutube.receivedKeys[name],
    key,
  )
}

function keyBaselineOf(world: World) {
  const baseline = world.keyBaseline
  if (baseline === undefined || baseline.view === null) {
    throw new Error('按鍵前沒有保存 360 度影片的視角')
  }
  return { ...baseline, view: baseline.view }
}

export async function assertViewChanged(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = keyBaselineOf(world)
  await expect
    .poll(() => sphericalView(page), { timeout: UI_TIMEOUT_MS })
    .not.toEqual(before.view)
  expect(await receivedKeyCount(page, before.key), 'YouTube 收到這次按鍵').toBe(
    before.received[before.key] + 1,
  )
}

export async function assertViewUnchanged(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = keyBaselineOf(world)
  await page.waitForTimeout(1_000)
  expect(await sphericalView(page)).toEqual(before.view)
  expect(await receivedKeyCount(page, before.key), 'YouTube 沒有收到按鍵').toBe(
    before.received[before.key],
  )
}

/** 找出一個字開始說出的時間：以空白或標點為界的第一個相同的字。 */
function locateWord(
  video: FakeVideo,
  language: string,
  word: string,
  translationLanguage?: string,
): number {
  for (const event of eventsOf(video, language, translationLanguage)) {
    const match = new RegExp(`(^|[\\s,.!?])${word}(?=$|[\\s,.!?])`).exec(
      event.text,
    )
    if (match !== null) {
      return timeOfCharacter(event, match.index + match[1].length)
    }
  }
  throw new Error(
    `影片 ${video.title} 的 ${language} 字幕軌沒有這個字：${word}`,
  )
}

/** 設定影片位置（秒）。 */
function setPosition(page: Page, seconds: number): Promise<void> {
  return page.evaluate(
    ([selector, value]) => {
      const media = document.querySelector<HTMLVideoElement>(selector as string)
      if (media !== null) {
        media.currentTime = value as number
      }
    },
    [MAIN_VIDEO, seconds] as const,
  )
}

/** 把假頁面的影片位置設為這句開始說出的時間，維持原本的播放或暫停。 */
export async function playToSentence(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(page)
  const startMs = locateText(
    video,
    captions.language,
    sentence,
    captions.translationLanguage,
  )
  await setPosition(page, startMs / 1000 + SETTLE_AFTER_START_S)
  world.lastSentence = sentence
  world.playedToSecond = undefined
  if (await switchIsOn(page)) {
    await expect(page.getByTestId('ext-subtitle-original')).toHaveText(
      sentence,
      { timeout: UI_TIMEOUT_MS },
    )
  } else {
    const first = eventsOf(
      video,
      captions.language,
      captions.translationLanguage,
    ).find(
      (event) =>
        event.startMs <= startMs + 1 &&
        startMs < event.startMs + event.durationMs,
    )
    await expect(page.locator('.ytp-caption-segment')).toHaveText(
      first?.text ?? sentence,
      { timeout: UI_TIMEOUT_MS },
    )
  }
}

/** 依序播放到每一條顯示句，每一條都等它出現才做下一條。 */
export async function playToSentences(
  world: World,
  sentences: readonly string[],
): Promise<void> {
  for (const sentence of sentences) {
    await playToSentence(world, sentence)
  }
}

/** 把影片位置設為該秒數，維持原本的播放或暫停；這個時間可能沒有字幕，不等字幕。 */
export async function playToSecond(
  world: World,
  seconds: number,
): Promise<void> {
  const page = videoPageOf(world)
  await setPosition(page, seconds)
  world.playedToSecond = seconds
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThanOrEqual(seconds)
  await settleFrames(page)
}

/** 影片位置設在字開始說出的時間之後多少秒：讓插件依該字的時間決定出現的字幕，又不會跨到下一個字。 */
const SETTLE_AFTER_START_S = 0.1

/**
 * 不移動滑鼠，播放到某個字開始說出之後停住（dsl.md「影片播放到說出單字」）：影片位置設在該字開始時間之後，
 * 然後暫停；不等待特定的字幕文字，出現的時間由之後的 Then 驗證。
 */
export async function playToWord(world: World, word: string): Promise<void> {
  const page = videoPageOf(world)
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(page)
  const startMs = locateWord(
    video,
    captions.language,
    word,
    captions.translationLanguage,
  )
  await setPosition(page, startMs / 1000 + SETTLE_AFTER_START_S)
  await page.evaluate((selector) => {
    document.querySelector<HTMLVideoElement>(selector)?.pause()
  }, MAIN_VIDEO)
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThanOrEqual(startMs / 1000)
}

/** 控制列是否被 YouTube 的自動隱藏藏起來。 */
export function controlsHidden(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      document
        .getElementById('movie_player')
        ?.classList.contains('ytp-autohide') ?? false,
  )
}

/** 把滑鼠移到播放器中央偏上、不在插件畫面之上的位置，等控制列出現。 */
export async function moveMouseToPlayer(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.locator('#movie_player').boundingBox()
  if (box === null) {
    throw new Error('找不到播放器')
  }
  const target = { x: box.x + box.width / 2, y: box.y + box.height * 0.25 }
  // 先從旁邊移進來，確保座標改變、一定會有滑鼠移動事件
  await page.mouse.move(target.x - 40, target.y)
  await page.mouse.move(target.x, target.y, { steps: 3 })
  world.mouse = target
  await expect
    .poll(() => controlsHidden(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
}

export async function currentPosition(page: Page): Promise<number> {
  return page.evaluate(
    (selector) =>
      document.querySelector<HTMLVideoElement>(selector)?.currentTime ?? 0,
    MAIN_VIDEO,
  )
}

export async function seekTo(page: Page, seconds: number): Promise<void> {
  await page.evaluate(
    ([selector, value]) => {
      const media = document.querySelector<HTMLVideoElement>(selector as string)
      if (media !== null) {
        media.currentTime = value as number
      }
    },
    [MAIN_VIDEO, seconds] as const,
  )
}

export async function isPaused(page: Page): Promise<boolean> {
  return page.evaluate(
    (selector) =>
      document.querySelector<HTMLVideoElement>(selector)?.paused ?? true,
    MAIN_VIDEO,
  )
}

export function pauseVideo(page: Page): Promise<void> {
  return page.evaluate((selector) => {
    document.querySelector<HTMLVideoElement>(selector)?.pause()
  }, MAIN_VIDEO)
}

/** 影片暫停在目前位置時執行 `check`，之後恢復原本的播放狀態：字幕剩下的時間很短時，檢查期間不會播完。 */
export async function whilePaused(
  page: Page,
  check: () => Promise<void>,
): Promise<void> {
  const wasPlaying = !(await isPaused(page))
  if (wasPlaying) {
    await page.evaluate((selector) => {
      document.querySelector<HTMLVideoElement>(selector)?.pause()
    }, MAIN_VIDEO)
  }
  try {
    await check()
  } finally {
    if (wasPlaying) {
      await page.evaluate((selector) => {
        void document.querySelector<HTMLVideoElement>(selector)?.play()
      }, MAIN_VIDEO)
    }
  }
}

/** 插件每 250 毫秒讀一次播放器的狀態：使用者的下一個操作前，先讓插件讀到這次的切換。 */
async function letPluginReadPlayer(page: Page): Promise<void> {
  await page.waitForTimeout(500)
  await settleFrames(page)
}

export async function switchCaptionTrack(
  world: World,
  label: string,
): Promise<void> {
  const page = videoPageOf(world)
  const translated = /^(.+)（自動翻譯）$/.exec(label)
  if (translated !== null) {
    // 自動翻譯的字幕軌：來源仍是目前的字幕軌，翻譯成標示的語言
    const source = (await captionState(page)).language
    const target = languageTag(translated[1])
    world.youtube.options.captionLanguage = source
    world.youtube.options.translationLanguage = target
    await world.youtube.setCaptions(page, true, source, target)
    await expect
      .poll(async () => (await captionState(page)).translationLanguage)
      .toBe(target)
    await letPluginReadPlayer(page)
    return
  }
  const language = languageTag(label)
  // YouTube 會記住使用者選的字幕軌，重新整理後仍是同一軌
  world.youtube.options.captionLanguage = language
  await world.youtube.setCaptions(page, true, language)
  await expect
    .poll(async () => (await captionState(page)).language)
    .toBe(language)
  await letPluginReadPlayer(page)
}

export async function closeCaptions(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = await captionState(page)
  world.captionBeforeClose = {
    language: before.language,
    translationLanguage: before.translationLanguage,
  }
  // YouTube 會記住字幕按鈕的狀態，重新整理後字幕仍是關閉的
  world.youtube.options.captionsOn = false
  await world.youtube.setCaptions(page, false)
  await expect.poll(async () => (await captionState(page)).on).toBe(false)
  await letPluginReadPlayer(page)
}

export async function openCaptions(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = world.captionBeforeClose
  if (before === undefined) {
    throw new Error('字幕不是被「關閉 YouTube 字幕」關掉的，沒有可恢復的字幕軌')
  }
  world.youtube.options.captionsOn = true
  world.youtube.options.captionLanguage = before.language
  await world.youtube.setCaptions(
    page,
    true,
    before.language,
    before.translationLanguage,
  )
  await expect.poll(async () => (await captionState(page)).on).toBe(true)
  await letPluginReadPlayer(page)
}

/** 使用者以 YouTube 的鍵盤快捷鍵 k 暫停或播放影片，不移動滑鼠。 */
async function pressPlayPauseKey(page: Page): Promise<void> {
  // 焦點在插件的按鈕、選單與滑桿上時按鍵不觸發 YouTube 的快捷鍵，先讓焦點回到頁面（不點按、不移動滑鼠）
  await page.evaluate(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement && active.shadowRoot !== null) {
      active.blur()
    }
  })
  await page.keyboard.press('k')
}

export async function userPausesVideo(world: World): Promise<void> {
  const page = videoPageOf(world)
  await pressPlayPauseKey(page)
  await expect.poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS }).toBe(true)
}

export async function userPlaysVideo(world: World): Promise<void> {
  const page = videoPageOf(world)
  await pressPlayPauseKey(page)
  await expect
    .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
}

/**
 * 影片連續播放指定的分鐘數：影片在播放中（暫停中先繼續播放），插件測試版的時鐘每次推進 1 秒，
 * 假頁面的影片位置隨時鐘以正常速度前進。
 */
export async function playForMinutes(
  world: World,
  minutes: number,
): Promise<void> {
  const page = videoPageOf(world)
  if (await isPaused(page)) {
    await userPlaysVideo(world)
  }
  const start = await currentPosition(page)
  // 插件實際上每 30 秒補送一次；整段一口氣推進會讓暫存堆積成一大批，所以每推進一段就等它送完
  for (let done = 0; done < minutes * 60; done += PLAY_CHUNK_S) {
    const seconds = Math.min(PLAY_CHUNK_S, minutes * 60 - done)
    await tickSeconds(page, seconds, start + done)
    await waitForResend(page)
  }
  await flushLastRecords(page)
}

/** 播放時每次連續推進的秒數：這段時間的紀錄少於一次補送的上限（100 筆）。 */
const PLAY_CHUNK_S = 300

/** 插件補送暫存紀錄的間隔（秒）。 */
const RESEND_INTERVAL_S = 30

/** 不操作畫面，以插件測試版的時鐘每次推進 1 秒、共推進該分鐘數，等插件完成進行中的補送。 */
export async function advanceClockForMinutes(
  world: World,
  minutes: number,
): Promise<void> {
  const page = videoPageOf(world)
  // 補送的逾時以真實時間計算：每過一個補送間隔就等這次送完，下一次補送才不會和它重疊
  for (let done = 0; done < minutes * 60; done += RESEND_INTERVAL_S) {
    await tickSeconds(page, RESEND_INTERVAL_S)
    await waitForResend(page)
  }
}

/** 等插件完成進行中的補送。 */
async function waitForResend(page: Page): Promise<void> {
  await page.waitForTimeout(PLUGIN_STATE_SETTLE_MS)
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-linguaflow-flushing',
    'true',
    { timeout: FLUSH_TIMEOUT_MS },
  )
}

/** 影片位置不動的 30 秒不計時，只讓補送的間隔到期，把最後暫存的紀錄送出。 */
async function flushLastRecords(page: Page): Promise<void> {
  await tickSeconds(page, RESEND_INTERVAL_S)
  await waitForResend(page)
}

/** 等插件補送完暫存的紀錄：長時間播放（例如 70 分鐘）的暫存紀錄多，依序寫入與送出需要較久。 */
const FLUSH_TIMEOUT_MS = 60_000

/** 等插件讀到播放器狀態的變化所需的真實時間（播放器狀態每 250 毫秒讀一次，留兩次）。 */
const PLUGIN_STATE_SETTLE_MS = 600

/**
 * 以插件測試版的時鐘每次推進 1 秒、共推進指定的秒數；給了起點時假頁面的影片位置每秒前進 1 秒。
 * 整段在頁面內一次執行，長時間的播放不必每秒往返一次。
 */
export async function tickSeconds(
  page: Page,
  seconds: number,
  videoStartSeconds?: number,
): Promise<void> {
  // 插件每 250 毫秒（真實時間）讀一次播放器狀態，先等它跟上前一個步驟造成的變化，整段推進才不會依舊的狀態計時
  await page.waitForTimeout(PLUGIN_STATE_SETTLE_MS)
  await page.evaluate(
    ([selector, count, start]) => {
      const media = document.querySelector<HTMLVideoElement>(selector as string)
      for (let second = 1; second <= (count as number); second += 1) {
        if (media !== null && typeof start === 'number') {
          media.currentTime = start + second
        }
        document.dispatchEvent(
          new CustomEvent('linguaflow-test', {
            detail: JSON.stringify({
              target: 'clock',
              action: 'advance',
              ms: 1000,
            }),
          }),
        )
      }
    },
    [MAIN_VIDEO, seconds, videoStartSeconds ?? null] as const,
  )
}

/** 等插件處理完一次操作：兩個畫面更新（dsl.md 的擬定）。 */
export async function settleFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
}

export interface SentenceRange {
  /** 第一個字開始的時間。 */
  readonly startMs: number
  /** 最後一個字結束的時間。 */
  readonly endMs: number
  /** 前一條顯示句結束的時間；沒有前一條時為 0。 */
  readonly previousEndMs: number
}

/**
 * 目前字幕軌中一條顯示句的起訖：跨字幕段的整句取各段的起訖，段中切開的句子依字元位置等比例推算
 * （20261218-234241/UI-02「出現與消失」）。跟讀用的固定資料沒有每個字的時間。
 */
export async function sentenceRange(
  world: World,
  sentence: string,
): Promise<SentenceRange> {
  const page = videoPageOf(world)
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(page)
  const events = eventsOf(
    video,
    captions.language,
    captions.translationLanguage,
  )
  const startMs = locateText(
    video,
    captions.language,
    sentence,
    captions.translationLanguage,
  )
  let joined = ''
  const starts: number[] = []
  for (const event of events) {
    starts.push(joined.length)
    joined += `${event.text} `
  }
  const after = joined.indexOf(sentence) + sentence.length
  let endMs: number
  if (joined.includes(sentence)) {
    let order = starts.length - 1
    while (starts[order] >= after) {
      order -= 1
    }
    endMs = timeOfCharacter(events[order], after - starts[order])
  } else {
    // 日文等字幕段之間不加空白的整句
    const segments = sentenceSegments(
      video,
      captions.language,
      sentence,
      captions.translationLanguage,
    )
    const last = segments[segments.length - 1]
    endMs = last.startMs + last.durationMs
  }
  const before = events.filter((event) => event.startMs < startMs)
  const previous = before[before.length - 1]
  const previousEndMs =
    previous === undefined
      ? 0
      : Math.min(previous.startMs + previous.durationMs, startMs)
  return { startMs, endMs, previousEndMs }
}

/** 影片位置設在這一句開始與結束的正中間，維持原本的播放。 */
export async function playToMiddle(
  world: World,
  sentence: string,
): Promise<void> {
  const { startMs, endMs } = await sentenceRange(world, sentence)
  const page = videoPageOf(world)
  await setPosition(page, (startMs + endMs) / 2000)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(sentence, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 模擬拖動 YouTube 的進度條到這一句的開頭；跟讀停下時會接著播放。 */
export async function dragToSentence(
  world: World,
  sentence: string,
): Promise<void> {
  const { startMs } = await sentenceRange(world, sentence)
  const page = videoPageOf(world)
  await setPosition(page, startMs / 1000)
  await expect(page.getByTestId('ext-shadowing')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect
    .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
}

/** 模擬在 YouTube 的音軌選單選擇另外提供的人工配音。 */
export async function switchAudioTrack(
  world: World,
  language: string,
): Promise<void> {
  const page = videoPageOf(world)
  const tag = languageTag(language)
  // 重新整理後仍是同一個音軌
  world.youtube.options.audioLanguage = tag
  world.youtube.options.isAutoDubbed = false
  await world.youtube.setAudioTrack(page, tag, false)
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const player = document.getElementById('movie_player') as unknown as {
            getAudioTrack(): { Xu: { id: string } }
          }
          return player.getAudioTrack().Xu.id.split('.')[0]
        }),
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(tag)
  await letPluginReadPlayer(page)
}

/** 按下按鍵與跟讀按鈕後，影片或畫面反應的時限（20261221-205519/SC-002）。 */
export const RESPONSE_MS = 200

/** 在假頁面的搜尋框逐字輸入，不送出；動作之前開始切換紀錄。 */
export async function typeInSearchBox(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  await startSwitchRecord(page)
  const box = page.locator(SEARCH_BOX)
  await box.click()
  await page.keyboard.type(text)
  await expect(box).toHaveValue(text)
  await page.waitForTimeout(RESPONSE_MS)
}

/** 播放到目前這一段的中途時插播廣告：廣告與影片共用播放器，位置從 0 開始。 */
export async function playAd(world: World, seconds: number): Promise<void> {
  const page = videoPageOf(world)
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const captions = await captionState(page)
  const now = (await currentPosition(page)) * 1000
  const event = eventsOf(
    video,
    captions.language,
    captions.translationLanguage,
  ).find((item) => now < item.startMs + item.durationMs)
  if (event !== undefined) {
    await expect
      .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
      .toBeGreaterThanOrEqual((event.startMs + event.durationMs / 2) / 1000)
  }
  world.positionBeforeAd = await currentPosition(page)
  await world.youtube.setAdShowing(page, true)
  await setPosition(page, 0)
  await page.evaluate((selector) => {
    void document.querySelector<HTMLVideoElement>(selector)?.play()
  }, MAIN_VIDEO)
  await page.waitForTimeout(seconds * 1000)
}

/** 廣告結束：回到廣告前的位置繼續播放。 */
export async function endAd(world: World): Promise<void> {
  const page = videoPageOf(world)
  if (world.positionBeforeAd === undefined) {
    throw new Error('沒有播放中的廣告')
  }
  await setPosition(page, world.positionBeforeAd)
  await page.evaluate((selector) => {
    void document.querySelector<HTMLVideoElement>(selector)?.play()
  }, MAIN_VIDEO)
  await world.youtube.setAdShowing(page, false)
  world.positionBeforeAd = undefined
  await expect(page.locator('#movie_player')).not.toHaveClass(/ad-showing/)
  await expect
    .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
}
