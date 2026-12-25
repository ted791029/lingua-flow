import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { CAPTURE_IDLE_TIMEOUT_MS } from './timeouts'

/**
 * 最後一個 Then 通過時，網站分頁停在原型某個狀態的 Example → 量測檔名（`<原型頁名>@<狀態>`）。
 * 對應 ui-contract.md 狀態表的「原型」與「驗收 AC」；鍵是 Feature 名稱與 Example 名稱。
 */
const STATES: Readonly<Record<string, string>> = {
  '學習時間／看英文原音影片 70 分鐘後打開網站': 'home@default',
  '學習時間／今天看英文原音影片 70 分鐘後查看前一天': 'home@empty-period',
  '網站導覽／當前學習語言是英文時打開網站': 'home@empty-time',
  '跟讀句數／今天跟讀英文後把當前學習語言切換為日文': 'home@no-shadowing',
  '網站導覽／從首頁的提示前往設定並選擇英文後回到首頁': 'home@empty',
  '網站導覽／尚未選擇學習語言時打開網站中不存在的網址': 'home@no-learning',
  '網站導覽／從單字庫點選側邊選單的設定': 'settings@default',
  '網站導覽／尚未選擇學習語言時從首頁的提示前往設定': 'settings@empty-learning',
  '管理單字庫／單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫':
    'vocabulary@default',
  '管理單字庫／單字庫有 2 個英文單字與 1 個英文片語時切換到片語分頁':
    'vocabulary@phrases',
  '管理單字庫／在片語分頁篩選記憶中後切換回單字分頁':
    'vocabulary@filter-memorizing',
  '管理單字庫／在單字分頁搜尋 day': 'vocabulary@no-match',
  '管理單字庫／在片語分頁搜尋 apple': 'vocabulary@no-match-phrases',
  '管理單字庫／搜尋 day 後在片語分頁刪除 call it a day 並清除搜尋條件':
    'vocabulary@phrases-empty',
  '匯入辭典／辭典尚未匯入時以記憶中加入 apple，執行辭典匯入指令後在單字庫查看 apple 的解釋':
    'vocabulary@explain-no-translation',
  '網站介面語言／介面是日文時把母語改為當前學習語言英文':
    'settings@ja-native-conflict',
  '網站介面語言／把母語改為還沒有介面翻譯的法文後從設定點選側邊選單的 Vocabulary':
    'vocabulary@en-list',
  '匯入介面翻譯／匯入過缺少「單字庫」的法文翻譯檔後匯入完整的法文翻譯檔，再重新整理網站':
    'settings@en-current',
  '匯入介面翻譯／母語是日文時匯入少了語言名稱位置的日文翻譯檔，再重新整理網站':
    'settings@ja-current',
}

/** 這個測試停住的原型狀態；`titlePath` 是 Playwright 的標題路徑（檔案、Feature、Rule、Example）。 */
export function capturedStateOf(
  titlePath: readonly string[],
): string | undefined {
  const example = titlePath.at(-1) ?? ''
  return titlePath
    .map((feature) => STATES[`${feature}／${example}`])
    .find((state) => state !== undefined)
}

/** 量測頁面上每個定位元素的 computed style 並存成 `<file>.json`；沒有設定量測目錄時略過。 */
export async function captureUi(page: Page, file: string): Promise<void> {
  const directory = process.env.SDD_UI_CAPTURE_DIR
  const script = process.env.SDD_UI_CAPTURE_JS
  if (directory === undefined || script === undefined) {
    return
  }
  await page.waitForLoadState('networkidle', {
    timeout: CAPTURE_IDLE_TIMEOUT_MS,
  })
  // 原型量的是沒有操作時的樣子：移開滑鼠、解除聚焦，並等樣式的轉場結束
  await page.mouse.move(0, 0)
  await page.evaluate(async () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    await document.fonts.ready
    await Promise.allSettled(
      document.getAnimations().map((animation) => animation.finished),
    )
  })
  const result: unknown = await page.evaluate(readFileSync(script, 'utf8'))
  writeFileSync(join(directory, `${file}.json`), JSON.stringify(result))
}
