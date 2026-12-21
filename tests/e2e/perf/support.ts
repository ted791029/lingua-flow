import { test as base } from '@playwright/test'
import { setUpState } from '../drivers/shared/SystemStateDriver'
import { World } from '../drivers/shared/World'

/** 每個量測一個 World（與驗收情境相同的起點與瀏覽器），結束時關閉瀏覽器。 */
export const test = base.extend<{ world: World }>({
  world: async ({}, provide) => {
    const world = new World()
    try {
      await provide(world)
    } finally {
      await world.dispose()
    }
  },
})

export { expect } from '@playwright/test'

export async function startFrom(world: World, state: string): Promise<void> {
  await setUpState(world, state)
}

/** 第 p 百分位（0 到 1），以最近順位法。 */
export function percentile(values: readonly number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)]
}

/** 量測結果印在輸出中，彙整到 README.md。 */
export function report(
  name: string,
  detail: Record<string, number | string>,
): void {
  console.log(`PERF ${name} ${JSON.stringify(detail)}`)
}

const MAIN_VIDEO = 'video.html5-main-video'

/** 插件的畫面在 shadow root 內：在頁面定義 `window.__lfDeep(selector)` 與 `__lfDeepAll(selector)`，可穿過 shadow root 查詢。 */
export async function installDeepQuery(
  page: import('@playwright/test').Page,
): Promise<void> {
  await page.evaluate(() => {
    const collect = (
      root: ParentNode,
      selector: string,
      found: Element[],
    ): Element[] => {
      found.push(...root.querySelectorAll(selector))
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot !== null) {
          collect(element.shadowRoot, selector, found)
        }
      }
      return found
    }
    const w = window as unknown as Record<string, unknown>
    w.__lfDeepAll = (selector: string) => collect(document, selector, [])
    w.__lfDeep = (selector: string) =>
      collect(document, selector, [])[0] ?? null
  })
}

/**
 * 在頁面內把影片跳到指定秒數，量到「原文出現」與「翻譯出現」各花了多少毫秒（以每個畫面更新檢查一次）。
 * 逾時（預設 5 秒）回傳 null。
 */
export async function measureSubtitleAfterSeek(
  page: import('@playwright/test').Page,
  seconds: number,
  original: string,
): Promise<{ originalMs: number; translationMs: number } | null> {
  return page.evaluate(
    ([selector, target, text]) =>
      new Promise<{ originalMs: number; translationMs: number } | null>(
        (resolve) => {
          const media = document.querySelector<HTMLVideoElement>(
            selector as string,
          )
          if (media === null) {
            resolve(null)
            return
          }
          const started = performance.now()
          let originalMs: number | null = null
          const check = () => {
            const now = performance.now()
            const deep = (
              window as unknown as {
                __lfDeep(selector: string): Element | null
              }
            ).__lfDeep
            const originalNode = deep('[data-testid="ext-subtitle-original"]')
            const translationNode = deep(
              '[data-testid="ext-subtitle-translation"]',
            )
            if (
              originalMs === null &&
              (originalNode?.textContent ?? '').includes(text as string)
            ) {
              originalMs = now - started
            }
            if (
              originalMs !== null &&
              (translationNode?.textContent ?? '').trim() !== ''
            ) {
              resolve({ originalMs, translationMs: now - started })
              return
            }
            if (now - started > 5000) {
              resolve(null)
              return
            }
            requestAnimationFrame(check)
          }
          media.currentTime = target as number
          requestAnimationFrame(check)
        },
      ),
    [MAIN_VIDEO, seconds, original] as const,
  )
}
