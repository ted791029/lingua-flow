import { expect, type Page } from '@playwright/test'
import {
  isPaused,
  tickSeconds,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 滑鼠移動後等插件處理完的畫面更新次數（擬定，依 dsl.md）。 */
const SETTLE_FRAMES = 2

/** 滑鼠移開時停的位置：播放器中央偏上的比例（擬定，不在字幕、面板、開關與提示之上）。 */
const AWAY_X_RATIO = 0.5
const AWAY_Y_RATIO = 0.2

async function nextFrames(page: Page): Promise<void> {
  for (let frame = 0; frame < SETTLE_FRAMES; frame += 1) {
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
    )
  }
}

export async function moveOntoSubtitle(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.getByTestId('ext-subtitle').boundingBox()
  if (box === null) {
    throw new Error('畫面上沒有插件字幕')
  }
  const wasPlaying = !(await isPaused(page))
  const target = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const last = world.mouse
  if (last !== undefined && last.x === target.x && last.y === target.y) {
    // 滑鼠已在該處：先在字幕框內移動 1 像素，確保座標改變（只有座標改變才算移入）
    await page.mouse.move(target.x + 1, target.y)
  }
  await page.mouse.move(target.x, target.y)
  world.mouse = target
  if (wasPlaying) {
    await expect
      .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
      .toBe(true)
  } else {
    await nextFrames(page)
  }
}

export async function moveAwayFromSubtitle(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.locator('#movie_player').boundingBox()
  if (box === null) {
    throw new Error('假頁面沒有播放器')
  }
  const target = {
    x: box.x + box.width * AWAY_X_RATIO,
    y: box.y + box.height * AWAY_Y_RATIO,
  }
  await page.mouse.move(target.x, target.y)
  world.mouse = target
  await nextFrames(page)
}

/** 滑鼠停在字幕上不再移動，以插件測試版的時鐘每次推進 1 秒、共推進該分鐘數（影片已因移入而暫停）。 */
export async function hoverOnSubtitleForMinutes(
  world: World,
  minutes: number,
): Promise<void> {
  await moveOntoSubtitle(world)
  const page = videoPageOf(world)
  await tickSeconds(page, minutes * 60)
}
