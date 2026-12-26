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

/**
 * 字幕框內沒有詞的位置（翻譯列的中心，或字幕框的內距；擬定）：停在詞上會依 20261218-234241/FR-063 開啟解釋面板，
 * 所以只取上層元素是字幕、又不在任何 ext-subtitle-word 之上的位置。
 */
async function pointOnSubtitle(
  page: Page,
  box: { x: number; y: number; width: number; height: number },
): Promise<{ x: number; y: number }> {
  const candidates: Array<{ x: number; y: number }> = []
  const translation = page.getByTestId('ext-subtitle-translation')
  if ((await translation.count()) > 0) {
    const translationBox = await translation.boundingBox()
    if (translationBox !== null) {
      candidates.push({
        x: translationBox.x + translationBox.width / 2,
        y: translationBox.y + translationBox.height / 2,
      })
    }
  }
  candidates.push(
    { x: box.x + 3, y: box.y + box.height - 3 },
    { x: box.x + 3, y: box.y + 3 },
    { x: box.x + box.width - 3, y: box.y + box.height - 3 },
  )
  const wordBoxes = (
    await Promise.all(
      (await page.getByTestId('ext-subtitle-word').all()).map((word) =>
        word.boundingBox(),
      ),
    )
  ).filter((wordBox) => wordBox !== null)
  for (const point of candidates) {
    const onWord = wordBoxes.some(
      (wordBox) =>
        point.x >= wordBox.x &&
        point.x <= wordBox.x + wordBox.width &&
        point.y >= wordBox.y &&
        point.y <= wordBox.y + wordBox.height,
    )
    if (onWord) {
      continue
    }
    const onSubtitle = await page.evaluate(
      ([px, py]) => {
        const host = document.querySelector('linguaflow-root')
        const element = host?.shadowRoot?.elementFromPoint(px, py)
        return element?.closest('[data-testid="ext-subtitle"]') != null
      },
      [point.x, point.y] as const,
    )
    if (onSubtitle) {
      return point
    }
  }
  throw new Error('字幕框內找不到沒有詞的位置')
}

export async function moveOntoSubtitle(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.getByTestId('ext-subtitle').boundingBox()
  if (box === null) {
    throw new Error('畫面上沒有插件字幕')
  }
  const wasPlaying = !(await isPaused(page))
  const target = await pointOnSubtitle(page, box)
  const last = world.mouse
  if (last !== undefined && last.x === target.x && last.y === target.y) {
    // 滑鼠已在該處：先在字幕框內移動 1 像素，確保座標改變（只有座標改變才算移入）
    await page.mouse.move(target.x, target.y + 1)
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

/** 移開時依序嘗試的位置（播放器寬高的比例）：解釋面板在字幕框上方、依選取內容置中，取第一個不在字幕與面板上的位置。 */
const AWAY_CANDIDATES = [
  [AWAY_X_RATIO, AWAY_Y_RATIO],
  [0.08, 0.2],
  [0.92, 0.2],
  [0.08, 0.5],
  [0.92, 0.5],
] as const

export async function moveAwayFromSubtitle(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.locator('#movie_player').boundingBox()
  if (box === null) {
    throw new Error('假頁面沒有播放器')
  }
  const [subtitle, panel] = await Promise.all(
    ['ext-subtitle', 'ext-panel'].map(async (testId) => {
      const target = page.getByTestId(testId)
      return (await target.count()) === 0 ? null : target.boundingBox()
    }),
  )
  // 面板的底邊固定在字幕框上方，查詢結果回來時往上長：量到的上緣之上到播放器頂端都當作面板
  const covered = [
    subtitle,
    panel && {
      ...panel,
      y: box.y,
      height: panel.y + panel.height - box.y,
    },
  ]
  const candidates = AWAY_CANDIDATES.map(([rx, ry]) => ({
    x: box.x + box.width * rx,
    y: box.y + box.height * ry,
  }))
  const target =
    candidates.find((point) =>
      covered.every(
        (area) =>
          area === null ||
          point.x < area.x - 4 ||
          point.x > area.x + area.width + 4 ||
          point.y < area.y - 4 ||
          point.y > area.y + area.height + 4,
      ),
    ) ?? candidates[0]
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
