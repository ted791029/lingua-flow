import { loadVideoByTitle } from '../support/fakeYoutube'
import { openVideo, videoPageOf } from '../drivers/shared/VideoDriver'
import { writeSwitch } from '../drivers/modules/字幕/SwitchDriver'
import {
  expect,
  installDeepQuery,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-001：連續播放有每個字時間的字幕時，95% 以上的顯示句出現的時間與它第一個字說出的時間差在 200 毫秒內
// （SC-002 同一字幕句的各條顯示句翻譯列不變，由驗收 feature 雙語字幕「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」驗證）
const SC001_LIMIT_MS = 200
const SC001_SHARE = 0.95
const PLAY_SECONDS = 7
const ROUNDS = 5

interface Appearance {
  /** 顯示句出現當下的影片位置（毫秒）。 */
  readonly atMs: number
  readonly original: string
  readonly translation: string
}

test('顯示句出現的時間與第一個字說出的時間差', async ({ world }) => {
  await startFrom(world, '設定完成')
  const video = loadVideoByTitle('Daily English')
  await writeSwitch(world, true)
  await openVideo(world, 'Daily English')
  const page = videoPageOf(world)
  await installDeepQuery(page)
  const event = (video.captions['en'] ?? [])[0]
  const words = event.words ?? []
  expect(words.length).toBeGreaterThan(5)

  // 在頁面內以真實時間推進影片位置（等同連續播放），每個畫面更新記錄一次畫面上的顯示句
  const appearances: Appearance[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    appearances.push(
      ...(await page.evaluate(async (seconds) => {
        const media = document.querySelector<HTMLVideoElement>(
          'video.html5-main-video',
        )!
        const deep = (
          window as unknown as { __lfDeep(selector: string): Element | null }
        ).__lfDeep
        const found: Array<{
          atMs: number
          original: string
          translation: string
        }> = []
        media.pause()
        media.currentTime = 0
        await new Promise((resolve) => setTimeout(resolve, 300))
        const started = performance.now()
        let last = ''
        await new Promise<void>((resolve) => {
          const step = () => {
            const elapsed = performance.now() - started
            media.currentTime = elapsed / 1000
            const original =
              deep('[data-testid="ext-subtitle-original"]')?.textContent ?? ''
            const translation =
              deep('[data-testid="ext-subtitle-translation"]')?.textContent ??
              ''
            if (original !== last && original !== '') {
              found.push({ atMs: elapsed, original, translation })
            }
            last = original
            if (elapsed > (seconds as number) * 1000) {
              resolve()
            } else {
              requestAnimationFrame(step)
            }
          }
          requestAnimationFrame(step)
        })
        return found
      }, PLAY_SECONDS)),
    )
  }
  // 顯示句的第一個字說出的時間：依顯示句的第一個詞在事件的字中對應（每一輪從頭播放，所以每一輪各自對應）
  const wordStarts = words.map((word) => ({
    text: word.text.trim(),
    atMs: event.startMs + word.offsetMs,
  }))
  const gaps: number[] = []
  let cursor = 0
  let previousAt = -1
  for (const shown of appearances) {
    if (shown.atMs < previousAt) {
      cursor = 0
    }
    previousAt = shown.atMs
    const first = shown.original.split(/\s+/)[0]
    const index = wordStarts.findIndex(
      (word, position) => position >= cursor && word.text === first,
    )
    if (index < 0) {
      continue
    }
    cursor = index
    gaps.push(Math.abs(shown.atMs - wordStarts[index].atMs))
  }
  expect(gaps.length, '至少要量到 10 條顯示句').toBeGreaterThanOrEqual(10)
  const within =
    gaps.filter((gap) => gap <= SC001_LIMIT_MS).length / gaps.length
  report('SC-001 顯示句出現與第一個字說出的時間差', {
    sentences: gaps.length,
    withinLimitShare: Number(within.toFixed(2)),
    p95: Math.round(percentile(gaps, 0.95)),
    limit: SC001_LIMIT_MS,
  })
  expect(within).toBeGreaterThanOrEqual(SC001_SHARE)
})
