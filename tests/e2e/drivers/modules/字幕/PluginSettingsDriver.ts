import { expect, type Page } from '@playwright/test'
import {
  controlsHidden,
  moveMouseToPlayer,
  playToSentence,
  reloadVideoPage,
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
  captionState,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 設定面板中的項目名稱與定位（20261218-234241/UI-01）。 */
const SETTING_ITEMS: ReadonlyMap<string, string> = new Map([
  ['顯示字幕翻譯', 'ext-settings-show-translation'],
])

const TRANSLATION_HINTS = [
  'ext-subtitle-translation',
  'ext-subtitle-status',
  'ext-subtitle-status-detail',
] as const

function itemTestId(item: string): string {
  const testId = SETTING_ITEMS.get(item)
  if (testId === undefined) {
    throw new Error(`尚未支援的插件設定項目：${item}`)
  }
  return testId
}

function expectedChecked(state: string): boolean {
  if (state !== '開啟' && state !== '關閉') {
    throw new Error(`不認識的開關狀態：${state}`)
  }
  return state === '開啟'
}

/** 等插件處理完一次操作：兩個畫面更新（dsl.md 的擬定）。 */
async function settleFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
}

/** 控制列被 YouTube 自動隱藏時，先像使用者一樣把滑鼠移回播放器上。 */
async function ensureControlsVisible(world: World): Promise<void> {
  if (await controlsHidden(videoPageOf(world))) {
    await moveMouseToPlayer(world)
  }
}

async function openPanel(world: World, page: Page): Promise<void> {
  await ensureControlsVisible(world)
  await page.getByTestId('ext-settings-button').click()
  await expect(page.getByTestId('ext-settings-panel')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-settings-button')).toHaveAttribute(
    'aria-expanded',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
}

/** 開關與設定按鈕的位置：都在控制列右側，開關在左、設定按鈕在中、YouTube 自己的按鈕在右。 */
async function assertControlBarOrder(page: Page): Promise<void> {
  const pluginSwitch = page.getByTestId('ext-switch')
  const settings = page.getByTestId('ext-settings-button')
  await expect(pluginSwitch).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(settings).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const [bar, switchBox, settingsBox, youtubeBox] = await Promise.all([
    page.locator('.ytp-right-controls').boundingBox(),
    pluginSwitch.boundingBox(),
    settings.boundingBox(),
    page.locator('.ytp-right-controls > .ytp-button').first().boundingBox(),
  ])
  if (
    bar === null ||
    switchBox === null ||
    settingsBox === null ||
    youtubeBox === null
  ) {
    throw new Error('找不到控制列、插件的按鈕或 YouTube 自己的按鈕')
  }
  const within = (box: { x: number; width: number }) =>
    box.x >= bar.x - 1 && box.x + box.width <= bar.x + bar.width + 1
  expect(within(switchBox), '開關在控制列右側的範圍內').toBe(true)
  expect(within(settingsBox), '設定按鈕在控制列右側的範圍內').toBe(true)
  expect(
    switchBox.x + switchBox.width,
    '開關在設定按鈕的左邊',
  ).toBeLessThanOrEqual(settingsBox.x + 1)
  expect(
    settingsBox.x + settingsBox.width,
    '設定按鈕在 YouTube 自己的按鈕的左邊',
  ).toBeLessThanOrEqual(youtubeBox.x + 1)
}

export async function assertControlBar(world: World): Promise<void> {
  await assertControlBarOrder(videoPageOf(world))
  // 跨視角：重新整理影片分頁並把滑鼠移到播放器上後，兩個按鈕仍可見且順序相同
  await reloadVideoPage(world)
  await moveMouseToPlayer(world)
  await assertControlBarOrder(videoPageOf(world))
}

export async function openSettings(world: World): Promise<void> {
  await openPanel(world, videoPageOf(world))
}

export async function setSetting(
  world: World,
  item: string,
  checked: boolean,
): Promise<void> {
  const page = videoPageOf(world)
  const toggle = page.getByTestId(itemTestId(item))
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', String(checked), {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function pressEscape(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.keyboard.press('Escape')
  await settleFrames(page)
}

/** 點播放器以外、設定面板與設定按鈕都不涵蓋的頁面空白處（頁面左上角的邊界）。 */
export async function clickOutsideSettings(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.mouse.click(2, 2)
  await settleFrames(page)
}

async function readSetting(page: Page, item: string): Promise<string | null> {
  return page.getByTestId(itemTestId(item)).getAttribute('aria-checked')
}

export async function assertSetting(
  world: World,
  item: string,
  state: string,
): Promise<void> {
  const expected = String(expectedChecked(state))
  const page = videoPageOf(world)
  // 設定面板已關閉時先重新開啟再讀，不算進這次操作
  if ((await page.getByTestId('ext-settings-panel').count()) === 0) {
    await openPanel(world, page)
  }
  await expect(page.getByTestId(itemTestId(item))).toHaveAttribute(
    'aria-checked',
    expected,
    { timeout: UI_TIMEOUT_MS },
  )
  // 跨視角：在同一個瀏覽器情境另開一個分頁開啟同一部影片，設定由所有分頁共用
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await tab.getByTestId('ext-settings-button').click()
    await expect(tab.getByTestId(itemTestId(item))).toHaveAttribute(
      'aria-checked',
      expected,
      { timeout: UI_TIMEOUT_MS },
    )
    expect(await readSetting(tab, item)).toBe(expected)
  } finally {
    await tab.close()
  }
}

export async function assertSettingsPanelClosed(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-settings-panel')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-settings-button')).toHaveAttribute(
    'aria-expanded',
    'false',
    { timeout: UI_TIMEOUT_MS },
  )
}

async function assertNoTranslationElements(page: Page): Promise<void> {
  for (const testId of TRANSLATION_HINTS) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
}

/** 翻譯結束（成功或失敗）後才可能出現的提示，給翻譯器一點時間（真實時間）再確認沒有出現。 */
const TRANSLATION_SETTLE_MS = 1_000

export async function assertOriginalOnly(
  world: World,
  sentence: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-subtitle-original')).toHaveText(sentence, {
    timeout: UI_TIMEOUT_MS,
  })
  await page.waitForTimeout(TRANSLATION_SETTLE_MS)
  await assertNoTranslationElements(page)
  // 跨視角：在同一個瀏覽器情境另開一個分頁開啟同一部影片並播放到該句，只顯示原文
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const { language } = await captionState(page)
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await world.youtube.setCaptions(tab, true, language)
    const previous = world.videoPage
    world.videoPage = tab
    try {
      await playToSentence(world, sentence)
    } finally {
      world.videoPage = previous
    }
    await expect(tab.getByTestId('ext-subtitle-original')).toHaveText(
      sentence,
      {
        timeout: UI_TIMEOUT_MS,
      },
    )
    await tab.waitForTimeout(TRANSLATION_SETTLE_MS)
    await assertNoTranslationElements(tab)
  } finally {
    await tab.close()
  }
}

export async function assertNoTranslationHints(world: World): Promise<void> {
  const page = videoPageOf(world)
  const original = page.getByTestId('ext-subtitle-original')
  await expect(original).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const sentence = (await original.textContent()) ?? ''
  await page.waitForTimeout(TRANSLATION_SETTLE_MS)
  await assertNoTranslationElements(page)
  // 跨視角：重新整理影片分頁並播放到同一句，仍然沒有翻譯相關的提示
  await reloadVideoPage(world)
  await playToSentence(world, sentence)
  const reloaded = videoPageOf(world)
  await expect(reloaded.getByTestId('ext-subtitle-original')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await reloaded.waitForTimeout(TRANSLATION_SETTLE_MS)
  await assertNoTranslationElements(reloaded)
}
