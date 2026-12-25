import { expect, type Page } from '@playwright/test'
import { loadVideoByTitle } from '../../../support/fakeYoutube'
import { sendTestCommand } from '../../shared/PluginControl'
import {
  isPaused,
  currentPosition,
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { openSettings } from './PluginSettingsDriver'

/** 聽得到與聽不到的分界（dsl.md 擬定的容許誤差）。 */
const AUDIBLE_LEVEL = 0.001
/** 「連續讀 1 秒」。 */
const OBSERVE_MS = 1_000
/** 背景噪音無法播放時，讀取前先等插件完成這次嘗試。 */
const ATTEMPT_SETTLE_MS = 1_000

const OUTPUT = '[data-testid="ext-noise-output"]'
const MAIN_VIDEO = 'video.html5-main-video'
/** 假頁面播放器右側的空白（播放器佔 x 8～968，搜尋框在上緣）。 */
const BLANK_POINT = { x: 1100, y: 300 }

const NOISE_TYPES: ReadonlyMap<string, string> = new Map([
  ['白噪音', 'white'],
  ['咖啡廳人聲', 'cafe'],
  ['街道', 'street'],
  ['雨聲', 'rain'],
])

function noiseValue(name: string): string {
  const value = NOISE_TYPES.get(name)
  if (value === undefined) {
    throw new Error(`不認識的噪音種類：${name}`)
  }
  return value
}

interface NoiseReading {
  readonly type: string
  readonly gain: number
  readonly level: number
}

function readNoise(page: Page): Promise<NoiseReading | null> {
  return page.evaluate((selector) => {
    const output = document.querySelector<HTMLElement>(selector)
    return output === null
      ? null
      : {
          type: output.dataset.noiseType ?? '',
          gain: Number(output.dataset.noiseGain),
          level: Number(output.dataset.noiseLevel),
        }
  }, OUTPUT)
}

async function requireNoise(page: Page): Promise<NoiseReading> {
  const reading = await readNoise(page)
  if (reading === null) {
    throw new Error('影片頁沒有 ext-noise-output')
  }
  return reading
}

/** 在指定的期間內每 50 毫秒讀一次。 */
async function observeNoise(page: Page, ms: number): Promise<NoiseReading[]> {
  const readings: NoiseReading[] = []
  const until = Date.now() + ms
  do {
    readings.push(await requireNoise(page))
    await page.waitForTimeout(50)
  } while (Date.now() < until)
  return readings
}

/** 最近 10 次更新的音量中位數。 */
async function medianLevel(page: Page): Promise<number> {
  const levels: number[] = []
  for (let index = 0; index < 10; index += 1) {
    levels.push((await requireNoise(page)).level)
    await page.waitForTimeout(50)
  }
  levels.sort((a, b) => a - b)
  return (levels[4] + levels[5]) / 2
}

/** 調整前的音量與大小，給「變大」「差不多大」「原本的一半」；影片頁還沒有讀值時不保存。 */
async function saveNoiseBaseline(world: World): Promise<void> {
  const page = videoPageOf(world)
  if ((await readNoise(page)) === null) {
    world.noiseBaseline = undefined
    return
  }
  const level = await medianLevel(page)
  world.noiseBaseline = { level, gain: (await requireNoise(page)).gain }
}

function baselineOf(world: World) {
  if (world.noiseBaseline === undefined) {
    throw new Error('調整前沒有保存背景噪音的讀值')
  }
  return world.noiseBaseline
}

async function settleFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
}

async function ensurePanel(world: World): Promise<Page> {
  await openSettings(world)
  return videoPageOf(world)
}

export async function breakNoiseLoading(world: World): Promise<void> {
  const page = videoPageOf(world)
  await sendTestCommand(page, { target: 'noiseAudio', action: 'fail' })
  world.noiseBroken = true
}

export async function restoreNoiseLoading(world: World): Promise<void> {
  const page = videoPageOf(world)
  await sendTestCommand(page, { target: 'noiseAudio', action: 'restore' })
  world.noiseBroken = false
  await settleFrames(page)
}

export async function retryNoise(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.getByTestId('ext-settings-noise-retry').click()
  await settleFrames(page)
}

export async function selectNoiseType(
  world: World,
  name: string,
): Promise<void> {
  await saveNoiseBaseline(world)
  const select = videoPageOf(world).getByTestId('ext-settings-noise-type')
  await select.selectOption({ label: name })
  await expect(select.locator('option:checked')).toHaveText(name, {
    timeout: UI_TIMEOUT_MS,
  })
}

async function sliderBox(page: Page) {
  const slider = page.getByTestId('ext-settings-noise-volume-slider')
  await slider.scrollIntoViewIfNeeded()
  const box = await slider.boundingBox()
  if (box === null) {
    throw new Error('找不到噪音音量的滑桿')
  }
  return { slider, box }
}

async function volumeOf(page: Page): Promise<number> {
  const text = await page.getByTestId('ext-settings-noise-volume').textContent()
  return Number((text ?? '').replace('%', ''))
}

/** 在目前的圓鈕上按下，回傳滑桿的範圍與按下的高度。 */
async function grabThumb(page: Page) {
  const { slider, box } = await sliderBox(page)
  const value = Number(await slider.inputValue())
  const y = box.y + box.height / 2
  // 圓鈕中心在兩端各內縮約半個圓鈕寬
  const x = box.x + 6 + ((box.width - 12) * value) / 100
  await page.mouse.move(x, y)
  await page.mouse.down()
  return { box, y }
}

export async function dragNoiseVolume(
  world: World,
  percent: number,
): Promise<void> {
  await saveNoiseBaseline(world)
  const page = videoPageOf(world)
  const { box, y } = await grabThumb(page)
  let x = box.x + 6 + ((box.width - 12) * percent) / 100
  await page.mouse.move(x, y, { steps: 5 })
  for (let step = 0; step < 40; step += 1) {
    const current = await volumeOf(page)
    if (current === percent) {
      break
    }
    x += current < percent ? 1 : -1
    await page.mouse.move(x, y)
  }
  await page.mouse.up()
  // 軌道太短、對不到時以方向鍵補
  for (let step = 0; step < 100; step += 1) {
    const current = await volumeOf(page)
    if (current === percent) {
      break
    }
    await page
      .getByTestId('ext-settings-noise-volume-slider')
      .press(current < percent ? 'ArrowRight' : 'ArrowLeft')
  }
  await expect(page.getByTestId('ext-settings-noise-volume')).toHaveText(
    `${percent}%`,
    { timeout: UI_TIMEOUT_MS },
  )
}

export async function dragNoiseVolumeToEnd(
  world: World,
  direction: 'left' | 'right',
): Promise<void> {
  const page = videoPageOf(world)
  const { box, y } = await grabThumb(page)
  const x = direction === 'right' ? box.x + box.width + 20 : box.x - 20
  await page.mouse.move(x, y, { steps: 5 })
  await page.mouse.up()
  await settleFrames(page)
}

export async function setYoutubeVolume(
  world: World,
  percent: number,
): Promise<void> {
  await saveNoiseBaseline(world)
  const page = videoPageOf(world)
  const volume = await page.evaluate((value) => {
    const player = document.getElementById('movie_player') as unknown as {
      setVolume(v: number): void
      getVolume(): number
    }
    player.setVolume(value)
    return player.getVolume()
  }, percent)
  expect(volume).toBe(percent)
  world.youtubeVolume = { ...world.youtubeVolume, volume: percent }
}

export async function setYoutubeMuted(
  world: World,
  muted: boolean,
): Promise<void> {
  const page = videoPageOf(world)
  const result = await page.evaluate((value) => {
    const player = document.getElementById('movie_player') as unknown as {
      mute(): void
      unMute(): void
      isMuted(): boolean
    }
    if (value) player.mute()
    else player.unMute()
    return player.isMuted()
  }, muted)
  expect(result).toBe(muted)
  world.youtubeVolume = { ...world.youtubeVolume, muted }
}

export async function startBuffering(world: World): Promise<void> {
  const page = videoPageOf(world)
  const buffering = await page.evaluate(() => {
    const fake = (
      window as unknown as {
        __fakeYoutube: { startBuffering(): void; isBuffering(): boolean }
      }
    ).__fakeYoutube
    fake.startBuffering()
    return fake.isBuffering()
  })
  expect(buffering).toBe(true)
}

export async function endBuffering(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = await currentPosition(page)
  await page.evaluate(() => {
    ;(
      window as unknown as { __fakeYoutube: { endBuffering(): void } }
    ).__fakeYoutube.endBuffering()
  })
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(before)
}

export async function endAd(world: World): Promise<void> {
  const page = videoPageOf(world)
  await world.youtube.setAdShowing(page, false)
  await settleFrames(page)
}

/** 點播放器以外的空白；不用 locator 或 evaluate 查位置，避免瀏覽器提前當成使用者已操作頁面。 */
export async function clickBlank(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.mouse.click(BLANK_POINT.x, BLANK_POINT.y)
  await settleFrames(page)
}

/**
 * 開啟影片而不讓瀏覽器認為使用者操作過頁面：頁面內的設定、等待與讀取一律以 CDP 的 `Runtime.evaluate`
 * 帶 `userGesture: false` 執行。
 */
export async function openVideoUntouched(
  world: World,
  title: string,
): Promise<void> {
  const video = loadVideoByTitle(title)
  await world.youtube.install(world.browser.context, [video])
  const page =
    world.videoPage !== undefined && !world.videoPage.isClosed()
      ? world.videoPage
      : await world.browser.context.newPage()
  world.videoPage = page
  world.currentVideo = video
  await world.youtube.open(page, video)
  const session = await world.browser.context.newCDPSession(page)
  const evaluate = async <T>(expression: string): Promise<T> => {
    const { result, exceptionDetails } = await session.send(
      'Runtime.evaluate',
      {
        expression,
        returnByValue: true,
        awaitPromise: true,
        userGesture: false,
      },
    )
    if (exceptionDetails !== undefined) {
      throw new Error(exceptionDetails.text)
    }
    return result.value as T
  }
  try {
    const hasSwitch = `(function find(root) {
      if (root.querySelector('[data-testid="ext-switch"]')) return true
      return [...root.querySelectorAll('*')].some((el) => el.shadowRoot && find(el.shadowRoot))
    })(document)`
    await expect
      .poll(() => evaluate<boolean>(hasSwitch), { timeout: UI_TIMEOUT_MS })
      .toBe(true)
    const video$ = `document.querySelector('${MAIN_VIDEO}')`
    await expect
      .poll(() => evaluate<number>(`${video$}.readyState`), {
        timeout: UI_TIMEOUT_MS,
      })
      .toBeGreaterThanOrEqual(3)
    await evaluate(`${video$}.play()`)
    await expect
      .poll(() => evaluate<boolean>(`${video$}.paused`), {
        timeout: UI_TIMEOUT_MS,
      })
      .toBe(false)
    const loudest = await evaluate<number>(`new Promise((resolve) => {
      let loudest = 0
      const read = () => {
        const output = document.querySelector('${OUTPUT}')
        loudest = Math.max(loudest, output ? Number(output.dataset.noiseLevel) : 0)
      }
      const timer = setInterval(read, 50)
      setTimeout(() => { clearInterval(timer); resolve(loudest) }, 1000)
    })`)
    expect(
      await evaluate<boolean>('navigator.userActivation.hasBeenActive'),
      '使用者還沒有操作過頁面',
    ).toBe(false)
    expect(loudest, '操作頁面之前沒有聲音').toBeLessThanOrEqual(AUDIBLE_LEVEL)
  } finally {
    await session.detach()
  }
}

/** 在另一個分頁開啟同一部影片、開始播放並點一次空白處，執行查證後關閉。 */
async function inNewTab(
  world: World,
  check: (tab: Page) => Promise<void>,
): Promise<void> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await tab.mouse.click(BLANK_POINT.x, BLANK_POINT.y)
    await tab.evaluate(
      (selector) => document.querySelector<HTMLVideoElement>(selector)?.play(),
      MAIN_VIDEO,
    )
    await expect.poll(() => isPaused(tab)).toBe(false)
    await check(tab)
  } finally {
    await tab.close()
  }
}

async function expectAudible(page: Page, type: string): Promise<void> {
  await expect
    .poll(
      async () => {
        const reading = await readNoise(page)
        return reading !== null && reading.level > AUDIBLE_LEVEL
          ? reading.type
          : null
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(type)
}

export async function assertAudible(world: World, name: string): Promise<void> {
  const type = noiseValue(name)
  await expectAudible(videoPageOf(world), type)
  await inNewTab(world, (tab) => expectAudible(tab, type))
}

export async function assertOnlyAudible(
  world: World,
  name: string,
): Promise<void> {
  const type = noiseValue(name)
  const page = videoPageOf(world)
  await expectAudible(page, type)
  const readings = await observeNoise(page, OBSERVE_MS)
  expect([...new Set(readings.map((reading) => reading.type))]).toEqual([type])
  await inNewTab(world, (tab) => expectAudible(tab, type))
}

export async function assertSilent(world: World): Promise<void> {
  const page = videoPageOf(world)
  if (world.noiseBroken) {
    await page.waitForTimeout(ATTEMPT_SETTLE_MS)
  }
  await expect
    .poll(async () => (await readNoise(page))?.level, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBeLessThanOrEqual(AUDIBLE_LEVEL)
  const readings = await observeNoise(page, OBSERVE_MS)
  expect(Math.max(...readings.map((r) => r.level))).toBeLessThanOrEqual(
    AUDIBLE_LEVEL,
  )
  expect(Math.max(...readings.map((r) => r.gain)), '套用的大小都是 0').toBe(0)
}

export async function assertLouder(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = baselineOf(world)
  await expect
    .poll(() => medianLevel(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(before.level)
  const percent = await volumeOf(page)
  const { gain } = await requireNoise(page)
  expect(gain).toBeGreaterThan(before.gain)
  expect(
    Math.abs(gain - (world.youtubeVolume.volume / 100) * (percent / 100)),
  ).toBeLessThanOrEqual(0.01)
}

export async function assertSameLoudness(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = baselineOf(world)
  expect(before.level, '更換種類前聽得到').toBeGreaterThan(AUDIBLE_LEVEL)
  await expect
    .poll(
      async () => {
        const ratio = (await medianLevel(page)) / before.level
        return ratio >= 0.5 && ratio <= 2
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(true)
  expect(
    Math.abs((await requireNoise(page)).gain - before.gain),
  ).toBeLessThanOrEqual(0.01)
}

export async function assertHalfLoudness(world: World): Promise<void> {
  const page = videoPageOf(world)
  const before = baselineOf(world)
  expect(before.level, '調整前聽得到').toBeGreaterThan(AUDIBLE_LEVEL)
  await expect
    .poll(
      async () => {
        const ratio = (await medianLevel(page)) / before.level
        return ratio >= 0.35 && ratio <= 0.65
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(true)
  expect(
    Math.abs((await requireNoise(page)).gain - before.gain / 2),
  ).toBeLessThanOrEqual(0.01)
}

export async function assertVideoVolumeUnchanged(world: World): Promise<void> {
  const page = videoPageOf(world)
  const actual = await page.evaluate((selector) => {
    const player = document.getElementById('movie_player') as unknown as {
      getVolume(): number
      isMuted(): boolean
    }
    const media = document.querySelector<HTMLVideoElement>(selector)
    return {
      volume: player.getVolume(),
      muted: player.isMuted(),
      mediaVolume: media?.volume,
      mediaMuted: media?.muted,
    }
  }, MAIN_VIDEO)
  const { volume, muted } = world.youtubeVolume
  expect(actual).toEqual({
    volume,
    muted,
    // 假頁面的響度標準化比例為 0.5，video 元素一直維持靜音
    mediaVolume: (volume / 100) * 0.5,
    mediaMuted: true,
  })
}

function isLocalUrl(url: string): boolean {
  const { protocol, hostname } = new URL(url)
  return (
    protocol === 'chrome-extension:' ||
    protocol === 'data:' ||
    protocol === 'blob:' ||
    hostname === '127.0.0.1' ||
    hostname === 'localhost' ||
    hostname === 'www.youtube.com'
  )
}

export async function assertNoExternalRequests(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect
    .poll(async () => (await readNoise(page))?.level, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBeGreaterThan(AUDIBLE_LEVEL)
  expect(world.requests.filter((url) => !isLocalUrl(url))).toEqual([])
  await world.browser.context.route(
    (url) => !isLocalUrl(url.href),
    (route) => route.abort(),
  )
  await inNewTab(world, async (tab) => {
    await expect
      .poll(async () => (await readNoise(tab))?.level, {
        timeout: UI_TIMEOUT_MS,
      })
      .toBeGreaterThan(AUDIBLE_LEVEL)
  })
}

async function assertNoiseSettings(
  page: Page,
  expected: { on?: string; type?: string; volume: string },
): Promise<void> {
  const options = { timeout: UI_TIMEOUT_MS }
  if (expected.on !== undefined) {
    await expect(page.getByTestId('ext-settings-noise')).toHaveAttribute(
      'aria-checked',
      String(expected.on === '開啟'),
      options,
    )
  }
  if (expected.type !== undefined) {
    await expect(
      page.getByTestId('ext-settings-noise-type').locator('option:checked'),
    ).toHaveText(expected.type, options)
  }
  await expect(page.getByTestId('ext-settings-noise-volume')).toHaveText(
    expected.volume,
    options,
  )
  await expect(
    page.getByTestId('ext-settings-noise-volume-slider'),
  ).toHaveValue(expected.volume.replace('%', ''), options)
}

export async function assertSettingsValues(
  world: World,
  expected: { on?: string; type?: string; volume: string },
): Promise<void> {
  await assertNoiseSettings(await ensurePanel(world), expected)
  // 跨視角：另一個分頁讀到相同的值
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await tab.getByTestId('ext-settings-button').click()
    await assertNoiseSettings(tab, expected)
  } finally {
    await tab.close()
  }
}

export async function assertNoiseError(
  world: World,
  message: string,
): Promise<void> {
  const page = await ensurePanel(world)
  const error = page.getByTestId('ext-settings-noise-error')
  await expect(error).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(error).toHaveText(message)
  await expect(page.getByTestId('ext-settings-noise-retry')).toBeVisible()
  await expect(page.getByTestId('ext-settings-noise-retry')).toBeEnabled()
  await expect
    .poll(async () => (await readNoise(page))?.type, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe('none')
}

export async function assertNoNoiseError(
  world: World,
  message: string,
): Promise<void> {
  const check = async (): Promise<void> => {
    const page = await ensurePanel(world)
    await expect(page.getByTestId('ext-settings-noise')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
    await expect(page.getByTestId('ext-settings-noise-error')).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
    await expect(page.getByTestId('ext-settings-noise-retry')).toHaveCount(0)
    await expect(page.getByTestId('ext-settings-panel')).not.toContainText(
      message,
    )
  }
  await check()
  // 再讀確認：關閉設定面板再開啟
  const page = videoPageOf(world)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('ext-settings-panel')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await check()
}
