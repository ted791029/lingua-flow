import { loadVideoByTitle } from '../support/fakeYoutube'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import {
  expect,
  installDeepQuery,
  measureSubtitleAfterSeek,
  percentile,
  report,
  startFrom,
  test,
} from './support'

// SC-001：連續播放時翻譯與原文出現的時間差，95% 在 200 毫秒內
// SC-002：跳轉後翻譯在 1 秒內出現
const SC001_LIMIT_MS = 200
const SC002_LIMIT_MS = 1000
const ROUNDS = 20

test('字幕翻譯與原文的時間差、跳轉後翻譯出現的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  const video = loadVideoByTitle('Morning Talk')
  const sentences = (video.captions['en'] ?? []).filter(
    (event) => event.text.length > 0,
  )
  expect(sentences.length).toBeGreaterThan(1)
  await installDeepQuery(page)

  const gaps: number[] = []
  const afterSeek: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    const sentence = sentences[round % sentences.length]
    const result = await measureSubtitleAfterSeek(
      page,
      sentence.startMs / 1000,
      sentence.text,
    )
    expect(
      result,
      `跳到「${sentence.text}」後 5 秒內沒有看到原文與翻譯`,
    ).not.toBeNull()
    gaps.push(result!.translationMs - result!.originalMs)
    afterSeek.push(result!.translationMs)
    // 回到前一句以外的位置，讓下一輪都是新的跳轉
    await page.waitForTimeout(150)
  }
  const gapP95 = percentile(gaps, 0.95)
  const seekMax = Math.max(...afterSeek)
  report('SC-001 翻譯與原文的時間差 p95 (ms)', {
    p95: Math.round(gapP95),
    limit: SC001_LIMIT_MS,
    rounds: ROUNDS,
  })
  report('SC-002 跳轉後翻譯出現 最長 (ms)', {
    max: Math.round(seekMax),
    limit: SC002_LIMIT_MS,
    rounds: ROUNDS,
  })
  expect(gapP95).toBeLessThanOrEqual(SC001_LIMIT_MS)
  expect(seekMax).toBeLessThanOrEqual(SC002_LIMIT_MS)
})
