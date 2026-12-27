// 移動測試時刻：「過了幾天」與「停在複習幾分鐘」。
import { BACKEND_URL } from '../../support/env'
import { advancePluginClock, setPluginClock } from './PluginControl'
import { advanceBackgroundClock, setBackgroundClock } from './testClock'
import type { World } from './World'

function websiteOf(world: World) {
  return world.browser.context
    .pages()
    .find((page) => page.url().startsWith(BACKEND_URL))
}

function youtubePage(world: World) {
  const page = world.videoPage
  return page !== undefined &&
    !page.isClosed() &&
    page.url().startsWith('https://www.youtube.com/')
    ? page
    : undefined
}

/** 把測試時刻往後移，當地時間不變；不操作畫面，也不重新載入任何分頁。 */
export async function passDays(world: World, days: number): Promise<void> {
  const date = new Date(world.testNow)
  date.setDate(date.getDate() + days)
  world.testNow = date.getTime()
  if (websiteOf(world) !== undefined) {
    await world.browser.context.clock.setFixedTime(world.testNow)
  }
  const video = youtubePage(world)
  if (video !== undefined) {
    await setPluginClock(video, world.testNow)
  }
  await setBackgroundClock(world.browser.context, world.testNow)
}

/** 不操作網站分頁停一段時間：頁面已排定的計時器都到期，不實際等待。 */
export async function stayMinutes(
  world: World,
  minutes: number,
): Promise<void> {
  const ms = minutes * 60_000
  world.testNow += ms
  const video = youtubePage(world)
  if (video !== undefined) {
    // 先離開影片頁，避免計入看影片的時間
    await advancePluginClock(video, 0)
    await video.goto('about:blank')
  }
  const website = websiteOf(world)
  if (website !== undefined) {
    await website.clock.setFixedTime(world.testNow)
    await website.clock.runFor(ms)
  }
  await advanceBackgroundClock(world.browser.context, ms)
}
