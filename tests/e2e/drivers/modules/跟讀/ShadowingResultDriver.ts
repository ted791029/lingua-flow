import { expect, type Page } from '@playwright/test'
import {
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 翻譯還沒準備好時的提示標題。 */
const PREPARING_TITLE = '翻譯準備中'
const FAILED_TITLE = '翻譯失敗'

function result(page: Page) {
  return page.getByTestId('ext-shadowing-result')
}

async function waitForComparison(page: Page): Promise<void> {
  await expect(result(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-shadowing-heard-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function moveMouseOffResult(world: World): Promise<void> {
  const page = videoPageOf(world)
  const [player, box] = await Promise.all([
    page.locator('#movie_player').boundingBox(),
    page.getByTestId('ext-shadowing').boundingBox(),
  ])
  if (player === null) {
    throw new Error('假頁面沒有播放器')
  }
  const x = player.x + player.width / 2
  const y = Math.min(
    player.y + player.height * 0.2,
    (box?.y ?? player.y + player.height) - 8,
  )
  await page.mouse.move(x, y)
  world.mouse = { x, y }
  await settleFrames(page)
}

export interface ResultRow {
  readonly 原文: string
  readonly 翻譯: string
}

export async function assertResult(
  world: World,
  rows: readonly ResultRow[],
): Promise<void> {
  const page = videoPageOf(world)
  await expect(result(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(
    result(page).getByTestId('ext-shadowing-result-original'),
  ).toHaveText(
    rows.map((row) => row.原文),
    { timeout: UI_TIMEOUT_MS },
  )
  const status = result(page).getByTestId('ext-shadowing-result-status')
  await expect(status.filter({ hasText: PREPARING_TITLE })).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  const translations = result(page).getByTestId(
    'ext-shadowing-result-translation',
  )
  if (rows.some((row) => row.翻譯 === FAILED_TITLE)) {
    await expect(status).toHaveText(FAILED_TITLE)
    await expect(translations).toHaveCount(0)
    return
  }
  // 所屬字幕句相同的相鄰列只顯示一次翻譯
  const expected = rows
    .map((row) => row.翻譯)
    .filter((text, index, all) => index === 0 || all[index - 1] !== text)
  await expect(translations).toHaveText(expected, { timeout: UI_TIMEOUT_MS })
}

export async function assertOnlyOriginal(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(
    result(page).getByTestId('ext-shadowing-result-original'),
  ).toHaveText([sentence], { timeout: UI_TIMEOUT_MS })
  // 插件測試版的翻譯器立刻回覆；留時間讓畫面更新
  await page.waitForTimeout(300)
  await settleFrames(page)
  for (const testId of [
    'ext-shadowing-result-translation',
    'ext-shadowing-result-status',
    'ext-shadowing-result-status-detail',
  ]) {
    await expect(result(page).getByTestId(testId)).toHaveCount(0)
  }
}

export async function assertMissed(
  world: World,
  words: string,
  label: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForComparison(page)
  const missed = result(page).locator(
    '[data-testid="ext-shadowing-word"][data-missed="true"]',
  )
  await expect(missed).toHaveText(words.split('、'), {
    timeout: UI_TIMEOUT_MS,
  })
  for (const word of await missed.all()) {
    await expect(word).toHaveAttribute('title', label)
    expect(
      await word.evaluate(
        (element) => getComputedStyle(element).textDecorationLine,
      ),
    ).toContain('underline')
  }
}

export async function assertNothingMissed(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForComparison(page)
  await expect(
    result(page).getByTestId('ext-shadowing-word').first(),
  ).toBeVisible()
  await expect(result(page).locator('[data-missed="true"]')).toHaveCount(0)
}

export async function assertHeard(world: World, text: string): Promise<void> {
  const page = videoPageOf(world)
  await waitForComparison(page)
  await expect(
    result(page).getByTestId('ext-shadowing-heard-label'),
  ).toBeVisible()
  await expect(result(page).getByTestId('ext-shadowing-heard')).toHaveText(
    text,
    { timeout: UI_TIMEOUT_MS },
  )
}
