import type { Page } from '@playwright/test'
import { openSettings } from '../drivers/modules/字幕/PluginSettingsDriver'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import type { World } from '../drivers/shared/World'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// 20261225-154448 的 SC-001（生效時間）、SC-002（更換時影片不受影響）、SC-007（不連外部網站）
/** SC-001：95% 以上在這個時間內聽到新的結果。 */
const LIMIT_MS = 200
/** 測試版讀值的更新間隔，量到的時間扣除它。 */
const REPORT_INTERVAL_MS = 50
const ROUNDS = 15
/** SC-002 的更換次數。 */
const CHANGES = 100
/** 每次更換後至少觀察影片這麼久（毫秒）。 */
const OBSERVE_MS = 300
/** 播放位置前進的量與經過的時間最多相差幾秒；超過視為停住或被改變。 */
const POSITION_TOLERANCE_S = 0.15
/** 大於它才算量得到影片的聲音（分貝），與驗收情境相同。 */
const AUDIBLE_DB = -60
/** 3000 Hz 比 200 Hz 低這麼多以上是模糊（分貝，R-05）。 */
const BLUR_GAP_DB = 20
/** 模糊程度交替的兩個值；3000 Hz 在兩者之間約差 38 分貝，能明確分辨已生效的是哪一個。 */
const BLUR_LEVELS = [20, 60] as const
/** 兩個程度的差距（200 Hz 減 3000 Hz）至少要差這麼多（分貝）。 */
const LEVEL_GAP_DB = 20
/** 差距和該程度穩定後的值相差在這以內才算生效（分貝）。 */
const LEVEL_TOLERANCE_DB = 6
/** 調整模糊程度後等聲音穩定，量兩個程度的差距（毫秒）。 */
const SETTLE_MS = 500
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', 'www.youtube.com']

type Option = 'off' | 'blur' | 'noise'

const NAMES: Readonly<Record<Option, string>> = {
  off: '關閉',
  blur: '高斯模糊',
  noise: '噪音',
}

/** 從「關閉」起依序選這 6 個，六種更換各發生一次並回到「關閉」。 */
const CYCLE: readonly Option[] = [
  'blur',
  'noise',
  'off',
  'noise',
  'blur',
  'off',
]

/** 模糊程度與它穩定後的差距（分貝）。 */
interface LevelTarget {
  readonly level: number
  readonly gap: number
}

/** 一次調整：更換選項，或在「高斯模糊」下改模糊程度。 */
type Change = Option | LevelTarget

interface Probe {
  select(option: Option): void
  matches(option: Option): boolean
  setLevel(level: number): void
  /** 200 Hz 減 3000 Hz（分貝），越大越模糊。 */
  gap(): number
  apply(change: Change): void
  reached(change: Change): boolean
  readouts(): string
}

type ProbeWindow = Window & { __lfInterference: Probe }

/** 在頁面定義 `window.__lfInterference`：更換選項、改模糊程度，以及讀兩個測試版讀值。 */
async function installProbe(page: Page): Promise<void> {
  await installDeepQuery(page)
  await page.evaluate(
    ({ audible, gap, levelTolerance }) => {
      const scope = window as unknown as ProbeWindow & {
        __lfDeep(selector: string): HTMLElement | null
      }
      const data = (testId: string) =>
        scope.__lfDeep(`[data-testid="${testId}"]`)?.dataset ?? {}
      scope.__lfInterference = {
        select(option) {
          const select = scope.__lfDeep(
            '[data-testid="ext-settings-interference"]',
          ) as HTMLSelectElement
          Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            'value',
          )!.set!.call(select, option)
          select.dispatchEvent(new Event('change', { bubbles: true }))
        },
        matches(option) {
          const video = data('ext-video-sound-output')
          const noise = data('ext-noise-output')
          const low = Number(video.videoSoundLow)
          const high = Number(video.videoSoundHigh)
          // 還沒接入影片聲音時兩個音量都是 `none`，就是原聲
          const sound =
            option === 'blur'
              ? video.videoSound === 'blurred' &&
                low > audible &&
                high <= low - gap
              : video.videoSound === 'original' &&
                (video.videoSoundLow === 'none' ||
                  (low > audible && Math.abs(low - high) < gap))
          const noisy =
            option === 'noise'
              ? noise.noiseType === 'cafe' && Number(noise.noiseLevel) > 0
              : noise.noiseType === 'none'
          return sound && noisy
        },
        setLevel(level) {
          const slider = scope.__lfDeep(
            '[data-testid="ext-settings-blur-level-slider"]',
          ) as HTMLInputElement
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )!.set!.call(slider, String(level))
          slider.dispatchEvent(new Event('input', { bubbles: true }))
        },
        gap() {
          const video = data('ext-video-sound-output')
          return Number(video.videoSoundLow) - Number(video.videoSoundHigh)
        },
        apply(change) {
          if (typeof change === 'string') {
            this.select(change)
          } else {
            this.setLevel(change.level)
          }
        },
        reached(change) {
          if (typeof change === 'string') {
            return this.matches(change)
          }
          const video = data('ext-video-sound-output')
          return (
            video.videoSound === 'blurred' &&
            Number(video.videoSoundLow) > audible &&
            Math.abs(this.gap() - change.gap) <= levelTolerance
          )
        },
        readouts() {
          return JSON.stringify({
            video: { ...data('ext-video-sound-output') },
            noise: { ...data('ext-noise-output') },
          })
        },
      }
    },
    {
      audible: AUDIBLE_DB,
      gap: BLUR_GAP_DB,
      levelTolerance: LEVEL_TOLERANCE_DB,
    },
  )
}

/** 播放英文影片、開啟設定面板，並開始記錄 WebSocket 連線（其他請求由 World 記錄）。 */
async function prepare(world: World): Promise<string[]> {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  const sockets: string[] = []
  page.on('websocket', (socket) => sockets.push(socket.url()))
  await openSettings(world)
  await installProbe(page)
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as unknown as ProbeWindow).__lfInterference.matches('off'),
      ),
    )
    .toBe(true)
  return sockets
}

/** SC-007：沒有連到本機、插件與假 YouTube 頁面以外的主機。 */
function expectNoExternalConnection(
  world: World,
  sockets: readonly string[],
): void {
  const connections = [...world.requests, ...sockets]
  const external = connections.filter((address) => {
    const url = new URL(address)
    return (
      ['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol) &&
      !LOCAL_HOSTS.includes(url.hostname)
    )
  })
  report('SC-007 外部連線', {
    external: external.length,
    total: connections.length,
  })
  expect(external, '連到外部主機').toEqual([])
}

/**
 * 做一次調整並看著影片直到新的結果生效、而且至少 `OBSERVE_MS`。`ms` 是第一次讀到新結果的時間，
 * `problems` 是期間影片受到的影響（SC-002）。`connecting` 代表這次調整才接入影片聲音。
 */
function changeAndWatch(
  page: Page,
  change: Change,
  connecting: boolean,
): Promise<{ ms: number | null; problems: string[] }> {
  return page.evaluate(
    ({ change, connecting, observeMs, tolerance, audible }) =>
      new Promise<{ ms: number | null; problems: string[] }>((resolve) => {
        const probe = (window as unknown as ProbeWindow).__lfInterference
        const media = document.querySelector<HTMLVideoElement>(
          'video.html5-main-video',
        )!
        const found = new Set<string>()
        const events = ['pause', 'seeking', 'waiting', 'emptied']
        const record = (event: Event) => found.add(`影片發出 ${event.type}`)
        for (const type of events) media.addEventListener(type, record)
        // 第一次模糊時才接入影片聲音，接入後量測端有資料前的讀值不採計
        let heard = !connecting
        let ms: number | null = null
        const startedAt = performance.now()
        const startedPosition = media.currentTime
        let position = startedPosition
        probe.apply(change)
        const check = () => {
          const elapsed = performance.now() - startedAt
          if (media.paused) found.add('影片暫停')
          if (media.muted || media.volume === 0) found.add('影片被靜音')
          if (media.currentTime < position) found.add('播放位置倒退')
          position = media.currentTime
          const output = (
            window as unknown as {
              __lfDeep(selector: string): HTMLElement | null
            }
          ).__lfDeep('[data-testid="ext-video-sound-output"]')!
          const low = output.dataset.videoSoundLow
          if (low !== 'none' && Number(low) > audible) {
            heard = true
          } else if (heard) {
            found.add(`量不到影片的聲音（${low}）`)
          }
          const reached = probe.reached(change)
          if (reached) ms ??= elapsed
          if ((elapsed >= observeMs && reached) || elapsed > 5000) {
            for (const type of events) media.removeEventListener(type, record)
            const advanced = position - startedPosition
            if (Math.abs(advanced - elapsed / 1000) > tolerance) {
              found.add(
                `${(elapsed / 1000).toFixed(2)} 秒內播放位置前進 ${advanced.toFixed(2)} 秒`,
              )
            }
            if (!heard) found.add('接入後一直量不到影片的聲音')
            if (!reached) found.add(`讀值沒有改變：${probe.readouts()}`)
            resolve({ ms, problems: [...found] })
            return
          }
          requestAnimationFrame(check)
        }
        check()
      }),
    {
      change,
      connecting,
      observeMs: OBSERVE_MS,
      tolerance: POSITION_TOLERANCE_S,
      audible: AUDIBLE_DB,
    },
  )
}

test('六種更換的生效時間', async ({ world }) => {
  const sockets = await prepare(world)
  const page = videoPageOf(world)
  const times = new Map<string, number[]>()

  let from: Option = 'off'
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const to of CYCLE) {
      const label = `${NAMES[from]}→${NAMES[to]}`
      // 讓量測用的聲音取樣只剩目前的聲音；長度不固定，避免和讀值的更新週期對齊
      await page.waitForTimeout(200 + Math.random() * REPORT_INTERVAL_MS)
      const result = await page.evaluate(
        (option) =>
          new Promise<{ ms: number | null; readouts: string }>((resolve) => {
            const probe = (window as unknown as ProbeWindow).__lfInterference
            const startedAt = performance.now()
            probe.select(option)
            const check = () => {
              const elapsed = performance.now() - startedAt
              if (probe.matches(option)) {
                resolve({ ms: elapsed, readouts: probe.readouts() })
              } else if (elapsed > 5000) {
                resolve({ ms: null, readouts: probe.readouts() })
              } else {
                requestAnimationFrame(check)
              }
            }
            check()
          }),
        to,
      )
      expect(
        result.ms,
        `第 ${round + 1} 輪 ${label} 5 秒內讀值沒有改變：${result.readouts}`,
      ).not.toBeNull()
      times.set(label, [...(times.get(label) ?? []), result.ms!])
      from = to
    }
  }

  const results: Record<string, number | string> = {
    limit: LIMIT_MS,
    rounds: ROUNDS,
  }
  const failures: string[] = []
  for (const [label, measured] of times) {
    const subtracted = (value: number) =>
      Math.round(Math.max(0, value - REPORT_INTERVAL_MS))
    const p95 = subtracted(percentile(measured, 0.95))
    const within = measured.filter((ms) => subtracted(ms) <= LIMIT_MS).length
    results[label] = p95
    if (within / measured.length < 0.95) {
      failures.push(
        `${label} p95 ${p95} 毫秒，${within}/${measured.length} 次在 ${LIMIT_MS} 毫秒內，各次：${measured.map(subtracted).join('、')}`,
      )
    }
  }
  report('SC-001 更換的生效時間 p95 扣除量測間隔 (ms)', results)
  expect(failures).toEqual([])
  expectNoExternalConnection(world, sockets)
})

test('調整模糊程度的生效時間', async ({ world }) => {
  const sockets = await prepare(world)
  const page = videoPageOf(world)
  await page.evaluate(() =>
    (window as unknown as ProbeWindow).__lfInterference.select('blur'),
  )
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as unknown as ProbeWindow).__lfInterference.matches('blur'),
      ),
    )
    .toBe(true)

  // 先量兩個程度穩定後的差距，作為「已生效」的依據
  const targets: LevelTarget[] = []
  for (const level of BLUR_LEVELS) {
    await page.evaluate(
      (value) =>
        (window as unknown as ProbeWindow).__lfInterference.setLevel(value),
      level,
    )
    await page.waitForTimeout(SETTLE_MS)
    const gap = await page.evaluate(() =>
      (window as unknown as ProbeWindow).__lfInterference.gap(),
    )
    targets.push({ level, gap })
  }
  const [weak, strong] = targets
  report('SC-001 兩個模糊程度的差距 (dB)', {
    [`${weak.level}%`]: Number(weak.gap.toFixed(1)),
    [`${strong.level}%`]: Number(strong.gap.toFixed(1)),
  })
  expect(strong.gap - weak.gap).toBeGreaterThanOrEqual(LEVEL_GAP_DB)

  const measured: number[] = []
  const failures: string[] = []
  // 量完停在較高的程度，第一次調回較低的程度
  for (let index = 0; index < ROUNDS; index += 1) {
    const target = index % 2 === 0 ? weak : strong
    // 長度不固定，避免和讀值的更新週期對齊
    await page.waitForTimeout(200 + Math.random() * REPORT_INTERVAL_MS)
    const { ms, problems } = await changeAndWatch(page, target, false)
    expect(ms, `第 ${index + 1} 次：${problems.join('、')}`).not.toBeNull()
    measured.push(Math.round(Math.max(0, ms! - REPORT_INTERVAL_MS)))
    if (problems.length > 0) {
      failures.push(
        `第 ${index + 1} 次調到 ${target.level}%：${problems.join('、')}`,
      )
    }
  }

  const p95 = percentile(measured, 0.95)
  const within = measured.filter((ms) => ms <= LIMIT_MS).length
  report('SC-001 模糊程度的生效時間 扣除量測間隔 (ms)', {
    limit: LIMIT_MS,
    rounds: ROUNDS,
    p95,
    max: Math.max(...measured),
    within,
    all: measured.join('、'),
    affected: failures.length,
  })
  expect(failures).toEqual([])
  expect(
    within / measured.length,
    `各次：${measured.join('、')}`,
  ).toBeGreaterThanOrEqual(0.95)
  expectNoExternalConnection(world, sockets)
})

test('連續更換 100 次影片不受影響', async ({ world }) => {
  const sockets = await prepare(world)
  const page = videoPageOf(world)
  const failures: string[] = []

  let from: Option = 'off'
  for (let index = 0; index < CHANGES; index += 1) {
    const to = CYCLE[index % CYCLE.length]
    const { problems } = await changeAndWatch(page, to, index === 0)
    if (problems.length > 0) {
      failures.push(
        `第 ${index + 1} 次 ${NAMES[from]}→${NAMES[to]}：${problems.join('、')}`,
      )
    }
    from = to
  }

  report('SC-002 連續更換', { changes: CHANGES, failed: failures.length })
  expect(failures).toEqual([])
  expectNoExternalConnection(world, sockets)
})
