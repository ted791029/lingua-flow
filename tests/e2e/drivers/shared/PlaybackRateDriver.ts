import { expect } from '@playwright/test'
import {
  currentPosition,
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from './VideoDriver'
import type { World } from './World'

const MAIN_VIDEO = 'video.html5-main-video'

/** 模擬使用者在 YouTube 的設定選擇播放速度。 */
export async function setPlaybackRate(
  world: World,
  rate: number,
): Promise<void> {
  const page = videoPageOf(world)
  const video = page.locator(MAIN_VIDEO)
  await video.evaluate((media: HTMLVideoElement, value) => {
    media.playbackRate = value
  }, rate)
  await expect
    .poll(() => video.evaluate((media: HTMLVideoElement) => media.playbackRate))
    .toBe(rate)
  const before = await currentPosition(page)
  await expect
    .poll(() => currentPosition(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(before)
  await settleFrames(page)
}
