import {
  openSettings,
  setSetting,
} from '../drivers/modules/字幕/PluginSettingsDriver'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-003：播放、暫停與各項調整後，噪音在 200 毫秒內跟著改變
const LIMIT_MS = 200
/** 測試版讀值的更新間隔，量到的時間扣除它。 */
const REPORT_INTERVAL_MS = 50
const ROUNDS = 15

type Change =
  'play' | 'pause' | 'switch' | 'type' | 'noiseVolume' | 'youtubeVolume'

const CHANGES: readonly Change[] = [
  'pause',
  'play',
  'switch',
  'type',
  'noiseVolume',
  'youtubeVolume',
]

test('噪音跟著影片與設定改變的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await setSetting(world, '背景噪音', true)
  await installDeepQuery(page)
  await expect(page.getByTestId('ext-noise-output')).toHaveAttribute(
    'data-noise-type',
    'white',
  )

  const results: Record<string, number | string> = {
    limit: LIMIT_MS,
    rounds: ROUNDS,
  }
  const failures: string[] = []
  for (const change of CHANGES) {
    const times: number[] = []
    // 開關每一輪各量打開與關閉，最後停在打開
    const rounds = change === 'switch' ? ROUNDS + 1 : ROUNDS
    for (let round = 0; round < rounds; round += 1) {
      // 影片很長，留在前面的位置避免播到結束
      await page.evaluate(() => {
        const media = document.querySelector<HTMLVideoElement>(
          'video.html5-main-video',
        )!
        if (media.currentTime > 30) media.currentTime = 1
      })
      if (change === 'play' || change === 'pause') {
        await page.evaluate((target) => {
          const media = document.querySelector<HTMLVideoElement>(
            'video.html5-main-video',
          )!
          return target === 'play' ? media.pause() : media.play()
        }, change)
      }
      await page.waitForTimeout(150)
      times.push(
        await page.evaluate(
          ([kind, index]) =>
            new Promise<number>((resolve, reject) => {
              const deep = (
                window as unknown as {
                  __lfDeep(selector: string): HTMLElement | null
                }
              ).__lfDeep
              const media = document.querySelector<HTMLVideoElement>(
                'video.html5-main-video',
              )!
              const player = document.getElementById(
                'movie_player',
              ) as unknown as {
                setVolume(v: number): void
                getVolume(): number
              }
              const output = () => deep('[data-testid="ext-noise-output"]')!
              const setValue = (
                element: HTMLElement,
                proto: object,
                value: string,
                type: string,
              ) => {
                Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(
                  element,
                  value,
                )
                element.dispatchEvent(new Event(type, { bubbles: true }))
              }
              const gain = () => Number(output().dataset.noiseGain)
              const near = (value: number) => Math.abs(gain() - value) < 0.005
              let done: () => boolean
              let act: () => void
              const even = (index as number) % 2 === 0
              const slider = deep(
                '[data-testid="ext-settings-noise-volume-slider"]',
              ) as HTMLInputElement | null
              if (kind === 'play') {
                act = () => void media.play()
                done = () => output().dataset.noiseType !== 'none'
              } else if (kind === 'pause') {
                act = () => media.pause()
                done = () => output().dataset.noiseType === 'none'
              } else if (kind === 'switch') {
                const toggle = deep('[data-testid="ext-settings-noise"]')!
                const on = toggle.getAttribute('aria-checked') !== 'true'
                act = () => toggle.click()
                done = () => (output().dataset.noiseType !== 'none') === on
              } else if (kind === 'type') {
                const next = even ? 'rain' : 'white'
                const select = deep(
                  '[data-testid="ext-settings-noise-type"]',
                ) as HTMLSelectElement
                const option = [...select.options].find((o) =>
                  even ? o.text === '雨聲' : o.text === '白噪音',
                )!
                act = () =>
                  setValue(
                    select,
                    HTMLSelectElement.prototype,
                    option.value,
                    'change',
                  )
                done = () => output().dataset.noiseType === next
              } else if (kind === 'noiseVolume') {
                const percent = even ? 80 : 40
                const expected = (player.getVolume() / 100) * (percent / 100)
                act = () =>
                  setValue(
                    slider!,
                    HTMLInputElement.prototype,
                    String(percent),
                    'input',
                  )
                done = () => near(expected)
              } else {
                const percent = even ? 60 : 100
                const expected = (percent / 100) * (Number(slider!.value) / 100)
                act = () => player.setVolume(percent)
                done = () => near(expected)
              }
              const startedAt = performance.now()
              act()
              const check = () => {
                const elapsed = performance.now() - startedAt
                if (done()) {
                  resolve(elapsed)
                } else if (elapsed > 5000) {
                  reject(new Error(`${kind} 後噪音沒有改變`))
                } else {
                  requestAnimationFrame(check)
                }
              }
              check()
            }),
          [change, round] as const,
        ),
      )
    }
    const p95 = Math.round(
      Math.max(0, percentile(times, 0.95) - REPORT_INTERVAL_MS),
    )
    results[change] = p95
    if (p95 > LIMIT_MS) failures.push(`${change} ${p95} 毫秒`)
  }
  report('SC-003 噪音反應時間 p95 扣除量測間隔 (ms)', results)
  expect(failures).toEqual([])
})
