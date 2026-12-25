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
  ['快速切換', 'ext-settings-quick-switch'],
  ['背景噪音', 'ext-settings-noise'],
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

/** 插件開關、跟讀與設定按鈕在控制列右側的同一個外框內，由左到右，在 YouTube 自己的按鈕左邊。 */
async function assertControlBarGroup(page: Page): Promise<void> {
  const group = page.getByTestId('ext-plugin-group')
  await expect(group).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const testIds = ['ext-switch', 'ext-shadowing-switch', 'ext-settings-button']
  expect(
    await group
      .locator('button')
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getAttribute('data-testid')),
      ),
  ).toEqual(testIds)
  const border = await group.evaluate((element) => {
    const style = getComputedStyle(element)
    return { style: style.borderTopStyle, width: style.borderTopWidth }
  })
  expect(border.style, '外框沒有邊框').not.toBe('none')
  expect(parseFloat(border.width)).toBeGreaterThan(0)
  const [bar, groupBox, youtubeBox, ...buttons] = await Promise.all([
    page.locator('.ytp-right-controls').boundingBox(),
    group.boundingBox(),
    page.locator('.ytp-right-controls > .ytp-button').first().boundingBox(),
    ...testIds.map((testId) => page.getByTestId(testId).boundingBox()),
  ])
  if (bar === null || groupBox === null || youtubeBox === null) {
    throw new Error('找不到控制列、插件的外框或 YouTube 自己的按鈕')
  }
  expect(groupBox.x).toBeGreaterThanOrEqual(bar.x - 1)
  expect(groupBox.x + groupBox.width).toBeLessThanOrEqual(youtubeBox.x + 1)
  for (const [index, box] of buttons.entries()) {
    if (box === null) {
      throw new Error(`找不到按鈕 ${testIds[index]}`)
    }
    expect(box.x).toBeGreaterThanOrEqual(groupBox.x - 1)
    expect(box.x + box.width).toBeLessThanOrEqual(
      groupBox.x + groupBox.width + 1,
    )
    expect(Math.abs(box.height - (buttons[0]?.height ?? 0))).toBeLessThan(1)
    const next = buttons[index + 1]
    if (next !== undefined && next !== null) {
      expect(box.x + box.width).toBeLessThanOrEqual(next.x + 1)
    }
  }
  const shadowing = page.getByTestId('ext-shadowing-switch')
  expect((await shadowing.innerText()).trim()).toBe('')
  await expect(shadowing.locator('svg')).toBeVisible()
}

export async function assertControlBar(world: World): Promise<void> {
  await assertControlBarGroup(videoPageOf(world))
  // 跨視角：重新整理影片分頁並把滑鼠移到播放器上後，三個按鈕仍在同一個外框內、順序相同
  await reloadVideoPage(world)
  await moveMouseToPlayer(world)
  await assertControlBarGroup(videoPageOf(world))
}

/** 設定面板已經開啟時不點（再點一次會關閉面板）。 */
export async function openSettings(world: World): Promise<void> {
  const page = videoPageOf(world)
  if ((await page.getByTestId('ext-settings-panel').count()) === 0) {
    await openPanel(world, page)
  }
  await assertSettingsPanelOpen(world)
}

/** 再按一次設定按鈕，關閉設定面板。 */
export async function closeSettings(world: World): Promise<void> {
  const page = videoPageOf(world)
  await ensureControlsVisible(world)
  await page.getByTestId('ext-settings-button').click()
  await expect(page.getByTestId('ext-settings-panel')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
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

export async function assertSettingsPanelOpen(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-settings-panel')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-settings-button')).toHaveAttribute(
    'aria-expanded',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
}

interface KeyHelp {
  readonly key: string
  readonly name: string
}

async function assertKeyItems(
  page: Page,
  rows: readonly KeyHelp[],
): Promise<void> {
  const items = page
    .getByTestId('ext-settings-keys')
    .getByTestId('ext-settings-key-item')
  await expect(items).toHaveCount(rows.length, { timeout: UI_TIMEOUT_MS })
  await expect(items.getByTestId('ext-settings-key')).toHaveText(
    rows.map((row) => row.key),
  )
  await expect(items.getByTestId('ext-settings-key-name')).toHaveText(
    rows.map((row) => row.name),
  )
}

export async function assertKeyHelp(
  world: World,
  rows: readonly KeyHelp[],
): Promise<void> {
  const page = videoPageOf(world)
  if ((await page.getByTestId('ext-settings-panel').count()) === 0) {
    await openPanel(world, page)
  }
  await assertKeyItems(page, rows)
  // 跨視角：另開一個分頁開啟同一部影片，列出相同的按鍵說明
  await withSettingsInNewTab(world, (tab) => assertKeyItems(tab, rows))
}

async function withSettingsInNewTab(
  world: World,
  check: (tab: Page) => Promise<void>,
): Promise<void> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await tab.getByTestId('ext-settings-button').click()
    await check(tab)
  } finally {
    await tab.close()
  }
}

async function assertShadowingKeysNote(page: Page, text: string) {
  const note = page
    .getByTestId('ext-settings-content')
    .getByText(text, { exact: true })
  await expect(note).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const keys = await page.getByTestId('ext-settings-keys').boundingBox()
  const box = await note.boundingBox()
  if (keys === null || box === null) {
    throw new Error('找不到按鍵說明')
  }
  expect(box.y, '在按鍵說明的下方').toBeGreaterThanOrEqual(
    keys.y + keys.height - 1,
  )
}

/** 按鍵說明下方寫出跟讀時的按鍵功能；另開一個分頁也一樣。 */
export async function assertShadowingKeyHelp(
  world: World,
  text: string,
): Promise<void> {
  await assertShadowingKeysNote(videoPageOf(world), text)
  await withSettingsInNewTab(world, (tab) => assertShadowingKeysNote(tab, text))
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
