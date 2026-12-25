import {
  openSettings,
  pressEscape,
  setSetting,
} from '../drivers/modules/字幕/PluginSettingsDriver'
import { advancePluginClock } from '../drivers/shared/PluginControl'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-001（按鍵到開始播放）、SC-002（開始播放的位置）、SC-010（提示出現與消失）、SC-008（開關生效）
const ROUNDS = 15
const PLAY_LIMIT_MS = 300
const MAX_EARLY_S = 0.2
const HINT_APPEAR_MS = 200
const HINT_MIN_MS = 800
const HINT_MAX_MS = 1200
const TOGGLE_LIMIT_MS = 200

/** Morning Talk 前兩句的第一個字說出的時間（秒）。 */
const FIRST = 0
const SECOND = 4

/** 按哪個鍵、按下前的影片位置、目標句第一個字的時間。 */
const CASES = [
  { key: 'a', from: 5, target: FIRST },
  { key: 's', from: 5.5, target: SECOND },
  { key: 'd', from: 1, target: SECOND },
] as const

interface Switched {
  playMs: number
  position: number
  hintShownMs: number
}

test('快速切換的反應時間與提示', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await setSetting(world, '快速切換', true)
  await pressEscape(world)
  await installDeepQuery(page)

  const play: number[] = []
  const early: number[] = []
  const shown: number[] = []
  const hint = page.getByTestId('ext-quick-switch-hint')
  for (const { key, from, target } of CASES) {
    for (let round = 0; round < ROUNDS; round += 1) {
      const result = await page.evaluate(
        ([pressed, start]) =>
          new Promise<Switched>((resolve, reject) => {
            const media = document.querySelector<HTMLVideoElement>(
              'video.html5-main-video',
            )!
            const deep = (
              window as unknown as {
                __lfDeep(selector: string): Element | null
              }
            ).__lfDeep
            const hint = () => deep('[data-testid="ext-quick-switch-hint"]')
            media.addEventListener(
              'seeked',
              () => {
                void media.play()
                // 等前一次的提示消失、插件讀到起點後按鍵
                setTimeout(press, 1500)
              },
              { once: true },
            )
            const press = () => {
              let playMs: number | null = null
              let position: number | null = null
              let shownAt: number | null = null
              media.addEventListener(
                'seeking',
                () => {
                  position = media.currentTime
                },
                { once: true },
              )
              const startedAt = performance.now()
              const init = {
                key: pressed as string,
                code: `Key${(pressed as string).toUpperCase()}`,
                bubbles: true,
                cancelable: true,
              }
              document.body.dispatchEvent(new KeyboardEvent('keydown', init))
              document.body.dispatchEvent(new KeyboardEvent('keyup', init))
              const check = () => {
                const now = performance.now()
                if (
                  playMs === null &&
                  position !== null &&
                  !media.paused &&
                  media.currentTime > position
                ) {
                  playMs = now - startedAt
                }
                if (shownAt === null && hint() !== null) {
                  shownAt = now
                }
                if (playMs !== null && shownAt !== null) {
                  resolve({
                    playMs,
                    position: position!,
                    hintShownMs: shownAt - startedAt,
                  })
                  return
                }
                if (now - startedAt > 5000) {
                  reject(new Error(`按 ${pressed} 後逾時`))
                  return
                }
                requestAnimationFrame(check)
              }
              check()
            }
            media.currentTime = start as number
          }),
        [key, from] as const,
      )
      // 提示的消失由插件的時鐘決定：推進到 800 毫秒前仍在，推進到 1200 毫秒時已消失
      await advancePluginClock(page, HINT_MIN_MS - 50)
      await expect(hint).toBeVisible()
      await advancePluginClock(page, HINT_MAX_MS - HINT_MIN_MS + 50)
      await expect(hint).toHaveCount(0)
      // 目標是第一句時跳轉位置為 0，不需提早
      play.push(result.playMs)
      early.push(target - result.position)
      shown.push(result.hintShownMs)
    }
  }

  const summary = {
    playP95: Math.round(percentile(play, 0.95)),
    earlyMin: Number(Math.min(...early).toFixed(3)),
    earlyMax: Number(Math.max(...early).toFixed(3)),
    hintShownMax: Math.round(Math.max(...shown)),
    rounds: play.length,
  }
  report('SC-001/002/010 快速切換', summary)
  expect(summary.playP95).toBeLessThanOrEqual(PLAY_LIMIT_MS)
  expect(summary.earlyMin).toBeGreaterThanOrEqual(0)
  expect(summary.earlyMax).toBeLessThanOrEqual(MAX_EARLY_S)
  expect(summary.hintShownMax).toBeLessThanOrEqual(HINT_APPEAR_MS)
})

test('切換「快速切換」的開關到生效的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await installDeepQuery(page)
  const times: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    times.push(
      await page.evaluate(
        () =>
          new Promise<number>((resolve, reject) => {
            const deep = (
              window as unknown as {
                __lfDeep(selector: string): HTMLElement | null
              }
            ).__lfDeep
            const toggle = deep('[data-testid="ext-settings-quick-switch"]')!
            const turningOn = toggle.getAttribute('aria-checked') !== 'true'
            const startedAt = performance.now()
            toggle.click()
            const probe = () => {
              const init = {
                key: 's',
                code: 'KeyS',
                bubbles: true,
                cancelable: true,
              }
              // 快速切換處理這個按鍵時會取消它的預設行為
              const handled = !document.body.dispatchEvent(
                new KeyboardEvent('keydown', init),
              )
              document.body.dispatchEvent(new KeyboardEvent('keyup', init))
              const elapsed = performance.now() - startedAt
              if (handled === turningOn) {
                resolve(elapsed)
                return
              }
              if (elapsed > 5000) {
                reject(new Error('開關沒有生效'))
                return
              }
              requestAnimationFrame(probe)
            }
            probe()
          }),
      ),
    )
  }
  const max = Math.round(Math.max(...times))
  report('SC-008 開關生效 (ms)', {
    max,
    limit: TOGGLE_LIMIT_MS,
    rounds: ROUNDS,
  })
  expect(max).toBeLessThanOrEqual(TOGGLE_LIMIT_MS)
})
