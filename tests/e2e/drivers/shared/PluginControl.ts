import type { Page } from '@playwright/test'

/** 插件測試版的時鐘，在最近一次載入的頁面中重置為這個固定的時間（擬定，讓「今天」「本週」每次執行都相同）。 */
export const FIXED_NOW = new Date('2026-12-16T10:00:00+08:00').getTime()

/** 以頁面的 `linguaflow-test` 事件控制插件測試版內容腳本中的假模組（apps/extension/src/adapter/platform-test/testControl.ts）。 */
export async function sendTestCommand(
  page: Page,
  command: Record<string, unknown>,
): Promise<void> {
  await page.evaluate((detail) => {
    document.dispatchEvent(new CustomEvent('linguaflow-test', { detail }))
  }, JSON.stringify(command))
}

export function setPluginClock(page: Page, epochMs: number): Promise<void> {
  return sendTestCommand(page, { target: 'clock', action: 'set', epochMs })
}

export function advancePluginClock(page: Page, ms: number): Promise<void> {
  return sendTestCommand(page, { target: 'clock', action: 'advance', ms })
}

/** 插件測試版的翻譯器之後每次翻譯都失敗。 */
export function makeTranslatorUnavailable(page: Page): Promise<void> {
  return sendTestCommand(page, {
    target: 'translator',
    action: 'unavailable-all',
  })
}
