import { expect, type Worker } from '@playwright/test'
import { BACKEND_URL } from '../../../support/env'
import { control } from '../../../support/control'
import { INTERFACE_TEXTS_ERROR } from '../../../support/serviceRelay'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 網站與插件取得介面文字時都得到服務錯誤，其他 API 照常；網站的攔截隨瀏覽器情境結束，插件的在下一個起點還原。 */
export async function breakInterfaceTexts(world: World): Promise<void> {
  await world.browser.context.route(
    `${BACKEND_URL}/api/interface-texts`,
    (route) => route.fulfill({ status: 500, json: INTERFACE_TEXTS_ERROR }),
  )
  await control.setInterfaceTextsFault({ kind: 'fail' })
}

/** 一次載入影片頁的紀錄：開始載入與字幕第一次同時有原文與翻譯的真實時間（毫秒）。 */
export interface FirstSubtitle {
  readonly loadedAt: number
  shown?: {
    readonly at: number
    readonly original: string
    readonly translation: string
  }
}

declare global {
  interface Window {
    linguaflowFirstSubtitle?: FirstSubtitle
  }
}

/** 從文件開始就在每個畫面更新讀取插件的字幕，記下第一次有原文與翻譯的時間。 */
function recordFirstSubtitle(): void {
  if (window !== window.top) {
    return
  }
  const record: FirstSubtitle = { loadedAt: Date.now() }
  window.linguaflowFirstSubtitle = record
  const read = () => {
    const shadow = document.querySelector('linguaflow-root')?.shadowRoot
    const textOf = (testId: string) =>
      shadow?.querySelector(`[data-testid="${testId}"]`)?.textContent ?? ''
    const original = textOf('ext-subtitle-original')
    const translation = textOf('ext-subtitle-translation')
    if (original !== '' && translation !== '') {
      record.shown = { at: Date.now(), original, translation }
    } else {
      requestAnimationFrame(read)
    }
  }
  requestAnimationFrame(read)
}

/** 插件取得介面文字的回覆延遲這麼久（真實時間），其他 API 立刻回覆；同時記錄之後每次載入時字幕第一次出現的時間。 */
export async function delayInterfaceTexts(
  world: World,
  seconds: number,
): Promise<void> {
  await world.browser.context.addInitScript(recordFirstSubtitle)
  await control.setInterfaceTextsFault({ kind: 'delay', ms: seconds * 1_000 })
}

/** 背景服務中的插件儲存空間；測試不引用 Chrome 的型別套件，只宣告用到的部分。 */
declare const chrome: {
  readonly storage: {
    readonly local: {
      get(key: string): Promise<Record<string, unknown>>
      remove(key: string): Promise<void>
    }
  }
}

/** 插件保留介面文字的項目。 */
const STORED_TEXTS_KEY = 'interface-texts'

async function backgroundOf(world: World): Promise<Worker> {
  const { context } = world.browser
  return (
    context.serviceWorkers().at(0) ??
    (await context.waitForEvent('serviceworker', { timeout: UI_TIMEOUT_MS }))
  )
}

/** 刪除插件保留的介面文字並重新啟動瀏覽器，背景服務的記憶體中也不留下；其他保留的內容不變。 */
export async function forgetInterfaceTexts(world: World): Promise<void> {
  await (
    await backgroundOf(world)
  ).evaluate((key) => chrome.storage.local.remove(key), STORED_TEXTS_KEY)
  await world.relaunch()
  const stored = await (
    await backgroundOf(world)
  ).evaluate(
    async (key) => Object.keys(await chrome.storage.local.get(key)),
    STORED_TEXTS_KEY,
  )
  expect(stored).toEqual([])
}
