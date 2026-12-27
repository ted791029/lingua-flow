// 頁面內不受 `page.clock` 影響的畫面更新與時間（由假的發音的 init script 保留下來）。
import type { Page } from '@playwright/test'

interface TimingWindow {
  __realFrame: (callback: () => void) => number
}

/** 等頁面畫過兩個畫面更新，讓剛才的按鍵或點按處理完。 */
export async function twoFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const { __realFrame } = window as unknown as TimingWindow
        __realFrame(() => __realFrame(() => resolve()))
      }),
  )
}
