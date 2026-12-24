import { expect, type Page } from '@playwright/test'
import {
  currentPosition,
  isPaused,
  sentenceRange,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 說完最後一個字後停下的時限（20261221-205519/SC-001）。 */
const STOP_WITHIN_MS = 300
/** 超過該句剩下的長度再等這麼久仍沒有到達時失敗（擬定）。 */
const EXTRA_WAIT_MS = 8_000
/** 停下位置相對於句子結束時間的容許範圍（秒，擬定）。 */
const EARLY_S = 0.1
const LATE_S = 1
/** 連續暫停這麼久才算提早停下，避開跳轉瞬間的暫停狀態。 */
const PAUSE_CONFIRM_MS = 500
const POLL_MS = 50

/** 不改變影片位置也不按播放，等影片自己播到這一句結束。 */
export async function playThroughSentence(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const end = (await sentenceRange(world, sentence)).endMs / 1000
  const startPosition = await currentPosition(page)
  const deadline =
    Date.now() + Math.max(0, end - startPosition) * 1000 + EXTRA_WAIT_MS
  let pausedSince: number | undefined
  for (;;) {
    const position = await currentPosition(page)
    const paused = await isPaused(page)
    if (position >= end) {
      break
    }
    if (paused) {
      if (position >= end - EARLY_S) {
        break
      }
      pausedSince ??= Date.now()
      if (Date.now() - pausedSince > PAUSE_CONFIRM_MS) {
        throw new Error(
          `影片在「${sentence}」說完（${end} 秒）之前就暫停在 ${position} 秒`,
        )
      }
    } else {
      pausedSince = undefined
    }
    if (Date.now() > deadline) {
      throw new Error(`影片沒有播到「${sentence}」的結束時間 ${end} 秒`)
    }
    await page.waitForTimeout(POLL_MS)
  }
  if (!(await isPaused(page))) {
    await page.waitForTimeout(STOP_WITHIN_MS)
  }
}

async function positionWhilePlaying(page: Page): Promise<number> {
  expect(await isPaused(page), '影片途中暫停了').toBe(false)
  return currentPosition(page)
}

export async function assertPlaysFromStart(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const range = await sentenceRange(world, sentence)
  await expect
    .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
    .toBe(false)
  const first = await currentPosition(page)
  expect(first).toBeGreaterThanOrEqual(range.previousEndMs / 1000 - 0.05)
  expect(first).toBeLessThanOrEqual(range.startMs / 1000 + LATE_S)
  await expect
    .poll(() => positionWhilePlaying(page), { timeout: UI_TIMEOUT_MS })
    .toBeGreaterThan(range.startMs / 1000 + 0.3)
}

export async function assertStoppedAt(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  const end = (await sentenceRange(world, sentence)).endMs / 1000
  await expect.poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS }).toBe(true)
  await expect(page.getByTestId('ext-shadowing')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const position = await currentPosition(page)
  expect(position).toBeGreaterThanOrEqual(end - EARLY_S)
  expect(position).toBeLessThanOrEqual(end + LATE_S)
  await page.waitForTimeout(500)
  expect(await currentPosition(page)).toBe(position)
}
