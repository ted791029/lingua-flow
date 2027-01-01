import { expect, type Page } from '@playwright/test'
import { microphoneState } from '../../shared/PluginControl'
import {
  currentPosition,
  RESPONSE_MS,
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { focusByTab } from './focus'

/** 「影片播放到第 N 秒」之後，畫面要在這個秒數以內就沒有原文與翻譯（秒）。 */
const SECOND_TOLERANCE_S = 1.5

/** 一個跟讀按鈕在畫面上的樣子。 */
export interface ActionRow {
  readonly 按鈕: string
  readonly 按鍵: string
  readonly 狀態: string
}

function actionButtons(page: Page) {
  return page.getByTestId('ext-shadowing-actions').locator('button')
}

/** 由左到右讀出按鈕：看得到的文字、按鍵標示與能不能按。 */
function readButtons(page: Page) {
  return actionButtons(page).evaluateAll((buttons) =>
    buttons
      .map((button) => {
        const key =
          button.querySelector('[data-testid="ext-shadowing-key"]')
            ?.textContent ?? ''
        const style = getComputedStyle(button)
        return {
          x: button.getBoundingClientRect().x,
          按鈕: (button.textContent ?? '').replace(key, '').trim(),
          按鍵: key,
          狀態:
            button.getAttribute('aria-disabled') === 'true'
              ? '不能按'
              : '可以按',
          borderStyle: style.borderTopStyle,
          opacity: Number(style.opacity),
          name: button.getAttribute('aria-label') ?? '',
        }
      })
      .sort((a, b) => a.x - b.x),
  )
}

async function buttonOf(page: Page, label: string) {
  await expect
    .poll(async () => (await readButtons(page)).map((button) => button.按鈕), {
      timeout: UI_TIMEOUT_MS,
    })
    .toContain(label)
  return actionButtons(page).filter({
    hasText: new RegExp(`^(?:Space|[A-Z])${label}$`),
  })
}

/** 跟讀紀錄沒有進行中的寫入與送出。 */
async function waitForFlushed(page: Page): Promise<void> {
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-linguaflow-flushing',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
}

async function waitForResult(page: Page, label: string): Promise<void> {
  const timeout = UI_TIMEOUT_MS
  switch (label) {
    case '重播':
    case '合併下一句':
    case '跳過這句':
    case '下一句':
      await expect(page.getByTestId('ext-shadowing')).toHaveCount(0, {
        timeout,
      })
      return
    case '開始錄音':
    case '重新錄音':
      await expect
        .poll(
          async () =>
            (await page.getByTestId('ext-recording').count()) > 0 ||
            (await microphoneState(page)).pendingRequests > 0,
          { timeout },
        )
        .toBe(true)
      return
    case '停止錄音':
      await expect(page.getByTestId('ext-recording')).toHaveCount(0, {
        timeout,
      })
      return
    case '對答案':
      await expect(page.getByTestId('ext-shadowing-result')).toBeVisible({
        timeout,
      })
      await expect(page.getByTestId('ext-shadowing-heard-loading')).toHaveCount(
        0,
        { timeout },
      )
      await settleFrames(page)
      await waitForFlushed(page)
      return
    default:
      throw new Error(`尚未支援的跟讀按鈕：${label}`)
  }
}

export async function pressAction(world: World, label: string): Promise<void> {
  const page = videoPageOf(world)
  const button = await buttonOf(page, label)
  await expect(button).not.toHaveAttribute('aria-disabled', 'true', {
    timeout: UI_TIMEOUT_MS,
  })
  await button.click()
  await waitForResult(page, label)
}

export async function pressActions(
  world: World,
  labels: string,
): Promise<void> {
  for (const label of labels.split('、')) {
    await pressAction(world, label)
  }
}

export async function pressActionByKeyboard(
  world: World,
  label: string,
): Promise<void> {
  const page = videoPageOf(world)
  await buttonOf(page, label)
  await focusByTab(
    page,
    (focused) => focused.inShadowingActions && focused.label === label,
    `「${label}」`,
  )
  await page.keyboard.press('Enter')
  await settleFrames(page)
}

/** 按一次鍵盤按鍵，送到目前取得焦點的元素；字母不同時按 Shift。 */
export async function pressKey(world: World, key: string): Promise<void> {
  const page = videoPageOf(world)
  await page.keyboard.press(key.length === 1 ? key.toLowerCase() : key)
  await page.waitForTimeout(RESPONSE_MS)
  await settleFrames(page)
}

export async function assertPrompt(
  world: World,
  prompt: string,
): Promise<void> {
  const page = videoPageOf(world)
  const text = page.getByTestId('ext-shadowing-prompt')
  await expect(text).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(text).toHaveText(prompt)
  await expect(page.getByTestId('ext-shadowing-result')).toHaveCount(0)
  await expect(page.getByTestId('ext-subtitle')).toHaveCount(0)
  const [player, box, controls] = await Promise.all([
    page.locator('#movie_player').boundingBox(),
    page.getByTestId('ext-shadowing').boundingBox(),
    page.locator('.ytp-chrome-bottom').boundingBox(),
  ])
  if (player === null || box === null || controls === null) {
    throw new Error('找不到播放器、跟讀框或控制列')
  }
  expect(
    Math.abs(box.x + box.width / 2 - (player.x + player.width / 2)),
  ).toBeLessThan(2)
  expect(box.y + box.height).toBeLessThanOrEqual(controls.y + 1)
}

export async function assertActions(
  world: World,
  rows: readonly ActionRow[],
): Promise<void> {
  const page = videoPageOf(world)
  await expect
    .poll(
      async () =>
        (await readButtons(page)).map(({ 按鈕, 按鍵, 狀態 }) => ({
          按鈕,
          按鍵,
          狀態,
        })),
      { timeout: UI_TIMEOUT_MS },
    )
    .toEqual(rows.map(({ 按鈕, 按鍵, 狀態 }) => ({ 按鈕, 按鍵, 狀態 })))
}

export async function assertDisabledLook(
  world: World,
  labels: string,
): Promise<void> {
  const page = videoPageOf(world)
  const expected = labels.split('、')
  await expect
    .poll(
      async () =>
        (await readButtons(page))
          .filter((button) => button.狀態 === '不能按')
          .map((button) => button.按鈕),
      { timeout: UI_TIMEOUT_MS },
    )
    .toEqual(expected)
  for (const button of await readButtons(page)) {
    if (expected.includes(button.按鈕)) {
      expect(button.borderStyle).toBe('dashed')
      expect(button.opacity).toBeLessThan(1)
    } else {
      expect(button.borderStyle).toBe('solid')
      expect(button.opacity).toBe(1)
    }
  }
}

export async function assertAccessibleNames(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(actionButtons(page)).toHaveCount(rows.length, {
    timeout: UI_TIMEOUT_MS,
  })
  for (const [index, row] of rows.entries()) {
    const button = actionButtons(page).nth(index)
    await expect(button).toHaveAccessibleName(row['讀出的文字'] ?? '')
    expect((await readButtons(page))[index]?.按鈕).toBe(row['按鈕'])
  }
}

export async function assertAnnouncement(
  world: World,
  announcement: string,
): Promise<void> {
  const page = videoPageOf(world)
  const region = page.getByTestId('ext-shadowing-announcement')
  await expect(region).toHaveAttribute('aria-live', 'polite')
  await expect(region).toHaveText(announcement, { timeout: UI_TIMEOUT_MS })
}

export async function assertNoOriginalAndTranslation(
  world: World,
): Promise<void> {
  const page = videoPageOf(world)
  const check = async () => {
    await expect(page.getByTestId('ext-subtitle')).toHaveCount(0)
    await expect(page.getByTestId('ext-shadowing-result')).toHaveCount(0)
    await expect(
      page.locator('.ytp-caption-window-container'),
    ).not.toBeVisible()
  }
  // 剛播放到指定秒數時：要在那個時間附近就不顯示，不是播到字幕本身結束才消失
  if (world.playedToSecond !== undefined) {
    await check()
    expect(
      await currentPosition(page),
      '在指定的秒數附近就沒有顯示原文與翻譯',
    ).toBeLessThan(world.playedToSecond + SECOND_TOLERANCE_S)
  }
  // 播放中持續觀察 0.5 秒，期間都沒有出現
  for (let round = 0; round < 5; round += 1) {
    await check()
    await page.waitForTimeout(100)
  }
}

export async function assertNoShadowingBox(world: World): Promise<void> {
  const page = videoPageOf(world)
  for (const testId of [
    'ext-shadowing',
    'ext-shadowing-prompt',
    'ext-shadowing-actions',
    'ext-shadowing-result',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
}
