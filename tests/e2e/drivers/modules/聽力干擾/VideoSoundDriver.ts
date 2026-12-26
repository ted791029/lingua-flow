import { expect, type CDPSession, type Page } from '@playwright/test'
import { sendTestCommand } from '../../shared/PluginControl'
import { dragSliderTo, dragSliderToEnd } from '../../shared/SliderDriver'
import {
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 影片的聲音變為預期的等待上限（dsl.md 擬定；生效時限由 tests/e2e/perf/ 量測）。 */
const CHANGE_TIMEOUT_MS = 2_000
/** 變為預期後必須維持的時間。 */
const HOLD_MS = 500
/** 插件測試版更新讀值的間隔。 */
const READ_INTERVAL_MS = 50
/** 「連續讀 1 秒」。 */
const OBSERVE_MS = 1_000
/** 大於它才算真的有聲音（分貝）。 */
const AUDIBLE_DB = -60
/** 小於等於它算聽不到（分貝）。 */
const SILENT_DB = -90
/** 3000 Hz 比 200 Hz 低這麼多以上是模糊（分貝）。 */
const BLUR_GAP_DB = 20
/** 「影片的聲音變小」至少要小這麼多（分貝）。 */
const QUIETER_DB = 3
/** 兩個固定音的差距至少要差這麼多才算比較模糊或清楚（分貝）。 */
const BLUR_CHANGE_DB = 5
/** 取中位數的讀值個數。 */
const MEDIAN_SAMPLES = 10
const BLUR_SLIDER = 'ext-settings-blur-level'

interface Sample {
  readonly paused: boolean
  readonly shadowing: boolean
  /** 影片頁沒有 `ext-video-sound-output` 時三個讀值都是 `null`。 */
  readonly kind: string | null
  readonly low: string | null
  readonly high: string | null
}

const READ_SAMPLE = `(() => {
  const find = (root) => {
    const hit = root.querySelector('[data-testid="ext-shadowing-switch"]')
    if (hit) return hit
    for (const element of root.querySelectorAll('*')) {
      const inner = element.shadowRoot && find(element.shadowRoot)
      if (inner) return inner
    }
    return null
  }
  const video = document.querySelector('video.html5-main-video')
  const output = document.querySelector('[data-testid="ext-video-sound-output"]')
  return {
    paused: video ? video.paused : true,
    shadowing: find(document)?.getAttribute('aria-checked') === 'true',
    kind: output?.dataset.videoSound ?? null,
    low: output?.dataset.videoSoundLow ?? null,
    high: output?.dataset.videoSoundHigh ?? null,
  }
})()`

/**
 * 以 CDP 帶 `userGesture: false` 讀取，讓「還沒操作頁面」的情境不會因為讀值而變成已操作過。
 */
async function withSampler<T>(
  page: Page,
  action: (read: () => Promise<Sample>) => Promise<T>,
): Promise<T> {
  const session: CDPSession = await page.context().newCDPSession(page)
  try {
    return await action(async () => {
      const { result, exceptionDetails } = await session.send(
        'Runtime.evaluate',
        {
          expression: READ_SAMPLE,
          returnByValue: true,
          userGesture: false,
        },
      )
      if (exceptionDetails !== undefined) {
        throw new Error(exceptionDetails.text)
      }
      return result.value as Sample
    })
  } finally {
    await session.detach()
  }
}

interface SoundKind {
  readonly output: string
  matches(sample: Sample): boolean
}

const SOUND_KINDS: ReadonlyMap<string, SoundKind> = new Map([
  [
    '模糊',
    {
      output: 'blurred',
      matches: ({ low, high }: Sample) =>
        Number(low) > AUDIBLE_DB && Number(high) <= Number(low) - BLUR_GAP_DB,
    },
  ],
  [
    '原聲',
    {
      output: 'original',
      // 影片的聲音還沒接入時兩者都是 `none`
      matches: ({ low, high }: Sample) =>
        (low === 'none' && high === 'none') ||
        (Number(low) > AUDIBLE_DB &&
          Math.abs(Number(low) - Number(high)) < BLUR_GAP_DB),
    },
  ],
])

/**
 * 影片播放中讀到預期的聲音並維持 0.5 秒。跟讀開啟而影片停在句尾時只採計停下前的讀值，
 * 停下前沒有讀到就失敗（dsl.md「影片的聲音為」）。
 */
export async function assertVideoSound(
  world: World,
  name: string,
): Promise<void> {
  const sound = SOUND_KINDS.get(name)
  if (sound === undefined) {
    throw new Error(`不認識的聲音：${name}`)
  }
  const page = videoPageOf(world)
  await withSampler(page, async (read) => {
    const deadline = Date.now() + CHANGE_TIMEOUT_MS
    let since: number | undefined
    for (;;) {
      const sample = await read()
      const now = Date.now()
      const seen = `影片的聲音應為${name}，讀到 ${JSON.stringify(sample)}`
      if (sample.paused && sample.shadowing) {
        expect(since, `跟讀停下前沒有讀到。${seen}`).toBeDefined()
        return
      }
      const matched =
        !sample.paused && sample.kind === sound.output && sound.matches(sample)
      if (matched) {
        since ??= now
        if (now - since >= HOLD_MS) {
          return
        }
      } else {
        expect(since, `沒有維持。${seen}`).toBeUndefined()
        expect(now, seen).toBeLessThan(deadline)
      }
      await page.waitForTimeout(READ_INTERVAL_MS)
    }
  })
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = sorted.length / 2
  return (sorted[middle - 1] + sorted[middle]) / 2
}

/** 最近 10 次更新讀值的中位數；影片沒有聲音讀值或 `skip` 時為 `undefined`。 */
async function medianOf(
  page: Page,
  valueOf: (sample: Sample) => number,
  skip: (sample: Sample) => boolean = () => false,
): Promise<number | undefined> {
  return withSampler(page, async (read) => {
    const values: number[] = []
    for (let index = 0; index < MEDIAN_SAMPLES; index += 1) {
      const sample = await read()
      if (sample.low === null || sample.low === 'none' || skip(sample)) {
        return undefined
      }
      values.push(valueOf(sample))
      await page.waitForTimeout(READ_INTERVAL_MS)
    }
    return median(values)
  })
}

const medianLow = (page: Page) => medianOf(page, ({ low }) => Number(low))

/** 200 Hz 與 3000 Hz 的差距，越大越模糊。 */
const gapOf = ({ low, high }: Sample) => Number(low) - Number(high)

export async function dragBlurLevel(
  world: World,
  percent: number,
): Promise<void> {
  const page = videoPageOf(world)
  // 只有影片播放中且聲音已接入時量得到，給「比調整前更模糊／清楚」
  world.videoSoundGapBaseline = await medianOf(
    page,
    gapOf,
    ({ paused }) => paused,
  )
  await dragSliderTo(page, BLUR_SLIDER, percent)
}

export async function dragBlurLevelToEnd(
  world: World,
  direction: 'left' | 'right',
): Promise<void> {
  await dragSliderToEnd(videoPageOf(world), BLUR_SLIDER, direction)
}

/** 最近 10 次更新的差距中位數在 2 秒內比調整前大（或小）超過 5 分貝，期間都是模糊。 */
export async function assertBlurChanged(
  world: World,
  change: 'stronger' | 'weaker',
): Promise<void> {
  const before = world.videoSoundGapBaseline
  if (before === undefined) {
    throw new Error('調整模糊程度前量不到影片的聲音')
  }
  const sign = change === 'stronger' ? 1 : -1
  const page = videoPageOf(world)
  await withSampler(page, async (read) => {
    const deadline = Date.now() + CHANGE_TIMEOUT_MS
    const recent: Sample[] = []
    for (;;) {
      const sample = await read()
      expect(sample.kind, JSON.stringify(sample)).toBe('blurred')
      recent.push(sample)
      if (recent.length > MEDIAN_SAMPLES) {
        recent.shift()
      }
      if (
        recent.length === MEDIAN_SAMPLES &&
        (median(recent.map(gapOf)) - before) * sign > BLUR_CHANGE_DB &&
        recent.every(({ low }) => Number(low) > AUDIBLE_DB)
      ) {
        return
      }
      expect(
        Date.now(),
        `調整前差距 ${before}，讀到 ${JSON.stringify(sample)}`,
      ).toBeLessThan(deadline)
      await page.waitForTimeout(READ_INTERVAL_MS)
    }
  })
}

/** 調整 YouTube 音量前的影片聲音大小，給「影片的聲音變小」。 */
export async function saveVideoSoundBaseline(world: World): Promise<void> {
  world.videoSoundBaseline = await medianLow(videoPageOf(world))
}

export async function assertVideoQuieter(world: World): Promise<void> {
  const before = world.videoSoundBaseline
  if (before === undefined) {
    throw new Error('調整 YouTube 音量前量不到影片的聲音')
  }
  const page = videoPageOf(world)
  await expect
    .poll(
      async () => {
        const level = await medianLow(page)
        return (
          level !== undefined &&
          level <= before - QUIETER_DB &&
          level > AUDIBLE_DB
        )
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(true)
  const media = await page
    .locator('video.html5-main-video')
    .evaluate((video: HTMLVideoElement) => ({
      volume: video.volume,
      muted: video.muted,
    }))
  // 假頁面的響度標準化比例為 0.5
  expect(media).toEqual({
    volume: (world.youtubeVolume.volume / 100) * 0.5,
    muted: false,
  })
}

/**
 * 靜音之前呼叫：影片正在播放、沒有靜音且聲音已接入插件時，等到讀得到聲音。剛接入時量測端還沒有資料，
 * 回報的 -100 分貝會被當成已經靜音（dsl.md「把 YouTube 靜音」）。
 */
export async function waitForVideoSoundBeforeMute(page: Page): Promise<void> {
  const muted = await page.evaluate(() =>
    (
      document.getElementById('movie_player') as unknown as {
        isMuted(): boolean
      }
    ).isMuted(),
  )
  if (muted) {
    return
  }
  await withSampler(page, async (read) => {
    const { paused, low } = await read()
    if (paused || low === null || low === 'none') {
      return
    }
    await expect
      .poll(async () => Number((await read()).low), { timeout: UI_TIMEOUT_MS })
      .toBeGreaterThan(AUDIBLE_DB)
  })
}

function isSilent({ low, high }: Sample): boolean {
  return (
    low !== null &&
    low !== 'none' &&
    high !== null &&
    high !== 'none' &&
    Number(low) <= SILENT_DB &&
    Number(high) <= SILENT_DB
  )
}

export async function assertVideoInaudible(world: World): Promise<void> {
  const page = videoPageOf(world)
  await withSampler(page, async (read) => {
    await expect
      .poll(async () => isSilent(await read()), { timeout: UI_TIMEOUT_MS })
      .toBe(true)
    const until = Date.now() + OBSERVE_MS
    do {
      const sample = await read()
      expect(isSilent(sample), JSON.stringify(sample)).toBe(true)
      await page.waitForTimeout(READ_INTERVAL_MS)
    } while (Date.now() < until)
  })
  const state = await page.evaluate(() => {
    const player = document.getElementById('movie_player') as unknown as {
      isMuted(): boolean
    }
    const video = document.querySelector<HTMLVideoElement>(
      'video.html5-main-video',
    )
    return {
      playerMuted: player.isMuted(),
      mediaMuted: video?.muted,
      paused: video?.paused,
    }
  })
  expect(state).toEqual({
    playerMuted: true,
    mediaMuted: true,
    paused: false,
  })
}

async function controlVideoSound(
  world: World,
  action: 'fail' | 'restore',
): Promise<void> {
  const page = videoPageOf(world)
  await sendTestCommand(page, { target: 'videoSound', action })
  await settleFrames(page)
}

export function breakVideoBlur(world: World): Promise<void> {
  return controlVideoSound(world, 'fail')
}

export function restoreVideoBlur(world: World): Promise<void> {
  return controlVideoSound(world, 'restore')
}

export async function retryVideoBlur(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.getByTestId('ext-settings-blur-retry').click()
  await settleFrames(page)
}
