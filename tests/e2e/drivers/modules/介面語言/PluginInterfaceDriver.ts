import { expect, type Page } from '@playwright/test'
import { control } from '../../../support/control'
import { builtInTranslation } from '../../shared/interfaceTranslations'
import { languageTag } from '../../shared/languages'
import {
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { closeSettings, openSettings } from '../字幕/PluginSettingsDriver'

/** 表格的「項目」→ 設定面板中的定位。 */
const TEXT_TEST_IDS: ReadonlyMap<string, string> = new Map([
  ['標題', 'ext-settings-title'],
  ['顯示字幕翻譯', 'ext-settings-show-translation-label'],
  ['快速切換', 'ext-settings-quick-switch-label'],
])

/** 介面文字延遲回覆後，等服務回覆的上限（毫秒）。 */
const REPLY_TIMEOUT_MS = 10_000

/** 在同一個瀏覽器情境另開分頁開啟同一部影片，檢查後關閉。 */
async function inAnotherVideoTab(
  world: World,
  check: () => Promise<void>,
): Promise<void> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const previous = world.videoPage
  const tab = await world.browser.context.newPage()
  world.videoPage = tab
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await check()
  } finally {
    world.videoPage = previous
    await tab.close()
  }
}

/** 設定面板的文字；關閉再開啟後仍相同，面板的名稱等於標題。 */
export async function assertPluginSettingsTexts(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = videoPageOf(world)
  const check = async () => {
    for (const row of rows) {
      const testId = TEXT_TEST_IDS.get(row['項目'] ?? '')
      if (testId === undefined) {
        throw new Error(`尚未支援的插件設定項目：${row['項目']}`)
      }
      await expect(page.getByTestId(testId)).toHaveText(row['文字'] ?? '', {
        timeout: UI_TIMEOUT_MS,
      })
    }
  }
  await check()
  await closeSettings(world)
  await openSettings(world)
  await check()
  const title = rows.find((row) => row['項目'] === '標題')?.['文字']
  if (title !== undefined) {
    await expect(page.getByTestId('ext-settings-panel')).toHaveAttribute(
      'aria-label',
      title,
    )
  }
}

/** 設定面板中放不下的元素：捲動寬度大於可見寬度、左右超出面板，或以省略號截斷。 */
function clippedElements(page: Page): Promise<string[]> {
  return page.getByTestId('ext-settings-panel').evaluate((panel) => {
    /** 捨入誤差（像素）。 */
    const tolerance = 1
    const area = panel.getBoundingClientRect()
    const describe = (element: Element) =>
      `${element.getAttribute('data-testid') ?? element.tagName}「${element.textContent}」`
    const hasOwnText = (element: Element) =>
      [...element.childNodes].some(
        (node) =>
          node.nodeType === Node.TEXT_NODE &&
          (node.textContent ?? '').trim() !== '',
      )
    const blockOf = (element: Element): Element =>
      element.clientWidth === 0 && element.parentElement !== null
        ? blockOf(element.parentElement)
        : element
    const content = panel.querySelector('[data-testid="ext-settings-content"]')
    const targets = [
      panel,
      ...(content === null ? [] : [content]),
      ...[...panel.querySelectorAll('*')].filter(
        (element) => element.tagName !== 'OPTION' && hasOwnText(element),
      ),
    ]
    return targets
      .filter((element) => {
        const block = blockOf(element)
        const box = element.getBoundingClientRect()
        return (
          block.scrollWidth > block.clientWidth + tolerance ||
          box.left < area.left - tolerance ||
          box.right > area.right + tolerance ||
          getComputedStyle(block).textOverflow === 'ellipsis'
        )
      })
      .map(describe)
  })
}

/** 設定面板以這種介面語言顯示，而且每段文字都完整。 */
export async function assertPluginSettingsFit(
  world: World,
  language: string,
): Promise<void> {
  const title =
    builtInTranslation(languageTag(language))['extension.settings.title'] ?? ''
  const check = async () => {
    const page = videoPageOf(world)
    await expect(page.getByTestId('ext-settings-title')).toHaveText(title, {
      timeout: UI_TIMEOUT_MS,
    })
    expect(await clippedElements(page)).toEqual([])
  }
  await check()
  await inAnotherVideoTab(world, async () => {
    await openSettings(world)
    await check()
  })
}

/** 這次載入後，字幕在服務第一次回覆介面文字之前就有這些內容。 */
export async function assertSubtitleBeforeTexts(
  world: World,
  original: string,
  translation: string,
): Promise<void> {
  const check = async () => {
    const page = videoPageOf(world)
    const read = () => page.evaluate(() => window.linguaflowFirstSubtitle)
    await expect
      .poll(async () => (await read())?.shown?.original, {
        timeout: UI_TIMEOUT_MS,
      })
      .toBe(original)
    const record = await read()
    if (record?.shown === undefined) {
      throw new Error('沒有這次載入的字幕紀錄')
    }
    expect(record.shown.translation).toBe(translation)
    const firstReply = async () =>
      (await control.interfaceTextsReplies()).find((at) => at > record.loadedAt)
    await expect
      .poll(firstReply, {
        timeout: REPLY_TIMEOUT_MS,
        message: '服務沒有回覆介面文字，不能判斷字幕有沒有等它',
      })
      .toBeDefined()
    expect(record.shown.at).toBeLessThan((await firstReply()) ?? 0)
  }
  await check()
  await inAnotherVideoTab(world, check)
}
