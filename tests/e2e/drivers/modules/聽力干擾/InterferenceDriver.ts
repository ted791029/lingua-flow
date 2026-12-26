import { expect, type Page } from '@playwright/test'
import { extensionWorker } from '../../shared/ExtensionWorker'
import { expectSliderPercent } from '../../shared/SliderDriver'
import {
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { openSettings } from '../字幕/PluginSettingsDriver'

/**
 * 插件儲存空間中聽力干擾選項的鍵（擬定）：apps/extension/src/adapter/storage/displaySettingsStore.ts
 * 要用同一個鍵（20261225-154448/R-03 沒有寫出鍵名）。
 */
export const INTERFERENCE_STORAGE_KEY = 'listeningInterference'

/** 舊版插件的背景噪音設定在插件儲存空間中的鍵。 */
const LEGACY_ENABLED_KEY = 'noiseEnabled'
const LEGACY_TYPE_KEY = 'noiseType'
const LEGACY_VOLUME_KEY = 'noiseVolume'

/** 舊版選單中的種類名稱與儲存的值（20261223-190509/UI-01「種類」）。 */
const LEGACY_NOISE_TYPES: ReadonlyMap<string, string> = new Map([
  ['白噪音', 'white'],
  ['咖啡廳人聲', 'cafe'],
  ['街道', 'street'],
  ['雨聲', 'rain'],
])

/** 模糊程度與噪音音量「不顯示」。 */
const HIDDEN = '不顯示'

export interface LegacyNoiseSettings {
  readonly enabled: string
  readonly type: string
  readonly volume: string
}

export interface InterferenceSettings {
  readonly interference: string
  readonly blurLevel: string
  readonly volume: string
}

interface StorageArea {
  set(items: Record<string, unknown>): Promise<void>
  get(keys: string[]): Promise<Record<string, unknown>>
  remove(keys: string): Promise<void>
}

export async function writeLegacyNoiseSettings(
  world: World,
  settings: LegacyNoiseSettings,
): Promise<void> {
  const type = LEGACY_NOISE_TYPES.get(settings.type)
  if (type === undefined) {
    throw new Error(`不認識的噪音種類：${settings.type}`)
  }
  if (settings.enabled !== '開啟' && settings.enabled !== '關閉') {
    throw new Error(`不認識的開關狀態：${settings.enabled}`)
  }
  const values = {
    [LEGACY_ENABLED_KEY]: settings.enabled === '開啟',
    [LEGACY_TYPE_KEY]: type,
    [LEGACY_VOLUME_KEY]: Number(settings.volume.replace('%', '')),
  }
  const worker = await extensionWorker(world.browser.context)
  const stored = await worker.evaluate(
    async ([cleared, items]) => {
      const { chrome } = globalThis as unknown as {
        chrome: { storage: { local: StorageArea } }
      }
      await chrome.storage.local.remove(cleared)
      await chrome.storage.local.set(items)
      return chrome.storage.local.get([cleared, ...Object.keys(items)])
    },
    [INTERFERENCE_STORAGE_KEY, values] as const,
  )
  expect(stored).toEqual(values)
}

function interferenceSelect(page: Page) {
  return page.getByTestId('ext-settings-interference')
}

async function expectSelected(page: Page, option: string): Promise<void> {
  await expect(interferenceSelect(page).locator('option:checked')).toHaveText(
    option,
    { timeout: UI_TIMEOUT_MS },
  )
}

export async function selectInterference(
  world: World,
  option: string,
): Promise<void> {
  const page = videoPageOf(world)
  await interferenceSelect(page).selectOption({ label: option })
  await expectSelected(page, option)
  await settleFrames(page)
}

/** 依序選擇，每次之間不等聲音改變。 */
export async function selectInterferenceInOrder(
  world: World,
  options: readonly string[],
): Promise<void> {
  const page = videoPageOf(world)
  for (const option of options) {
    await interferenceSelect(page).selectOption({ label: option })
  }
  await expectSelected(page, options[options.length - 1])
}

/** 在同一個瀏覽器情境另開一個分頁開啟同一部影片與設定面板，查證後關閉。 */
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

async function expectSettings(
  page: Page,
  expected: InterferenceSettings,
): Promise<void> {
  await expectSelected(page, expected.interference)
  await expectSlider(page, 'ext-settings-blur-level', expected.blurLevel)
  await expectSlider(page, 'ext-settings-noise-volume', expected.volume)
}

/** 百分比文字與滑桿的值都是 `expected`，「不顯示」時兩者都不存在。 */
async function expectSlider(
  page: Page,
  testId: string,
  expected: string,
): Promise<void> {
  const options = { timeout: UI_TIMEOUT_MS }
  const text = page.getByTestId(testId)
  const slider = page.getByTestId(`${testId}-slider`)
  if (expected === HIDDEN) {
    await expect(text).toHaveCount(0, options)
    await expect(slider).toHaveCount(0, options)
    return
  }
  await expectSliderPercent(page, testId, Number(expected.replace('%', '')))
}

export async function assertInterferenceSettings(
  world: World,
  expected: InterferenceSettings,
): Promise<void> {
  await openSettings(world)
  await expectSettings(videoPageOf(world), expected)
  await withSettingsInNewTab(world, (tab) => expectSettings(tab, expected))
}

async function expectOptions(
  page: Page,
  names: readonly string[],
): Promise<void> {
  const select = interferenceSelect(page)
  await expect(select.locator('option')).toHaveText([...names], {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(select).toHaveJSProperty('multiple', false)
}

export async function assertInterferenceOptions(
  world: World,
  names: readonly string[],
): Promise<void> {
  await expectOptions(videoPageOf(world), names)
  await withSettingsInNewTab(world, (tab) => expectOptions(tab, names))
}

export async function assertInterferenceNote(
  world: World,
  text: string,
): Promise<void> {
  await openSettings(world)
  const page = videoPageOf(world)
  const note = page.getByTestId('ext-settings-interference-note')
  await expect(note).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(note).toHaveText(text)
  const select = interferenceSelect(page)
  await expect(select).toBeEnabled()
  const selectBox = await select.boundingBox()
  const noteBox = await note.boundingBox()
  if (selectBox === null || noteBox === null) {
    throw new Error('找不到聽力干擾的選單或說明')
  }
  expect(noteBox.y, '在選單的下方').toBeGreaterThanOrEqual(
    selectBox.y + selectBox.height - 1,
  )
}
