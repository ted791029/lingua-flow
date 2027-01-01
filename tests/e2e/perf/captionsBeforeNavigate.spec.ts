import type { Page } from '@playwright/test'
import { writeSwitch } from '../drivers/modules/字幕/SwitchDriver'
import {
  openVideo,
  reloadVideoPage,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../drivers/shared/VideoDriver'
import type { World } from '../drivers/shared/World'
import { loadVideoByTitle } from '../support/fakeYoutube'
import { expect, startFrom, test } from './support'

// 字幕以影片區分：YouTube 的字幕回應有時比 yt-navigate-finish 早到，也可能在換影片後才晚到
const ORIGINAL = 'ext-subtitle-original'
/** 各影片固定位置（秒）上的那一句。 */
const TALK = { atSecond: 5, text: 'Apple pie is great.' }
const TALK_START = { atSecond: 1, text: 'I ate an apple this morning.' }
const HABITS = { atSecond: 1, text: 'She learns day by day.' }
/** 延遲的字幕請求多久後回應（毫秒）：要比換影片所需的時間長。 */
const LATE_CAPTION_MS = 5_000

/** 暫停在影片的固定位置。 */
async function pauseAt(page: Page, seconds: number): Promise<void> {
  // 換影片後媒體重新載入，載入完成前設定播放位置不會生效
  await page.waitForFunction(
    () =>
      (document.querySelector<HTMLVideoElement>('video.html5-main-video')
        ?.readyState ?? 0) >= 3,
  )
  await page.evaluate((at) => {
    const media = document.querySelector<HTMLVideoElement>(
      'video.html5-main-video',
    )!
    media.pause()
    media.currentTime = at
  }, seconds)
}

async function expectSentence(
  page: Page,
  sentence: { atSecond: number; text: string },
): Promise<void> {
  await pauseAt(page, sentence.atSecond)
  await expect(page.getByTestId(ORIGINAL)).toHaveText(sentence.text, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 等假頁面發出第 `count` 次換頁通知。 */
async function waitForNavigation(page: Page, count: number): Promise<void> {
  await page.waitForFunction(
    (expected) =>
      (
        window as unknown as {
          __fakeYoutube: { state: { navigationsFinished: number } }
        }
      ).__fakeYoutube.state.navigationsFinished >= expected,
    count,
  )
}

async function setUp(world: World): Promise<void> {
  await startFrom(world, '設定完成')
  await writeSwitch(world, true)
}

test('直接開啟影片，字幕比換頁通知早到', async ({ world }) => {
  await setUp(world)
  world.youtube.options.captionsBeforeNavigate = true
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  await waitForNavigation(page, 1)
  await expectSentence(page, TALK)
})

test('重新整理影片頁，字幕比換頁通知早到', async ({ world }) => {
  await setUp(world)
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  await expectSentence(page, TALK)
  world.youtube.options.captionsBeforeNavigate = true
  await reloadVideoPage(world)
  await waitForNavigation(page, 1)
  await expectSentence(page, TALK)
})

test('站內換影片，新影片的字幕比換頁通知早到', async ({ world }) => {
  await setUp(world)
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  await expectSentence(page, TALK)
  world.youtube.options.captionsBeforeNavigate = true
  await openVideo(world, 'Daily Habits')
  await waitForNavigation(page, 1)
  await expectSentence(page, HABITS)
})

test('換影片後，上一部影片晚到的字幕不顯示', async ({ world }) => {
  await setUp(world)
  world.youtube.options.captionDelayMs = LATE_CAPTION_MS
  const requested = world.browser.context.waitForEvent('request', (request) =>
    request.url().includes('/api/timedtext?v=morning-talk&'),
  )
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  const late = await requested
  // 晚到的字幕交給內容腳本時留下記號
  await page.evaluate((firstText) => {
    window.addEventListener('message', (event) => {
      if (event.data?.data?.segments?.[0]?.text === firstText) {
        document.documentElement.dataset.lateCaptions = ''
      }
    })
  }, loadVideoByTitle('Morning Talk').captions['en'][0].text)
  world.youtube.options.captionDelayMs = 0
  await openVideo(world, 'Daily Habits')
  await expectSentence(page, HABITS)
  expect(await late.response()).not.toBeNull()
  await expect(page.locator('html[data-late-captions]')).toHaveCount(1)
  // 換一個位置再回來，讓畫面以目前手上的字幕重畫
  await pauseAt(page, 10)
  await page.waitForTimeout(500)
  await expectSentence(page, HABITS)
})

test('新影片的字幕還沒到之前，不顯示上一部影片的字幕', async ({ world }) => {
  await setUp(world)
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  await expectSentence(page, TALK_START)
  world.youtube.options.captionDelayMs = LATE_CAPTION_MS
  let arrived = false
  // 換影片要等字幕回應才結束，先不等它
  const navigated = world.youtube
    .navigate(page, loadVideoByTitle('Daily Habits'))
    .then(() => {
      arrived = true
    })
  await waitForNavigation(page, 1)
  await pauseAt(page, HABITS.atSecond)
  await expect(page.getByTestId(ORIGINAL)).toHaveCount(0)
  // 停一段時間再看一次，上一部影片的字幕沒有再出現
  await page.waitForTimeout(1_000)
  await expect(page.getByTestId(ORIGINAL)).toHaveCount(0)
  expect(arrived).toBe(false)
  await navigated
  await expectSentence(page, HABITS)
})
