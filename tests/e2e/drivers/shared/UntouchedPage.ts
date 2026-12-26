import { expect, type Page } from '@playwright/test'
import { UI_TIMEOUT_MS } from './VideoDriver'

const MAIN_VIDEO = 'video.html5-main-video'
const HAS_SWITCH = `(function find(root) {
  if (root.querySelector('[data-testid="ext-switch"]')) return true
  return [...root.querySelectorAll('*')].some((el) => el.shadowRoot && find(el.shadowRoot))
})(document)`

export type Evaluate = <T>(expression: string) => Promise<T>

/**
 * 以 CDP 的 `Runtime.evaluate` 帶 `userGesture: false` 在頁面內執行，
 * 讓瀏覽器不會因為等待與讀值而認為使用者操作過頁面。
 */
export async function withUntouchedPage<T>(
  page: Page,
  action: (evaluate: Evaluate) => Promise<T>,
): Promise<T> {
  const session = await page.context().newCDPSession(page)
  const evaluate: Evaluate = async <R>(expression: string): Promise<R> => {
    const { result, exceptionDetails } = await session.send(
      'Runtime.evaluate',
      {
        expression,
        returnByValue: true,
        awaitPromise: true,
        userGesture: false,
      },
    )
    if (exceptionDetails !== undefined) {
      throw new Error(exceptionDetails.text)
    }
    return result.value as R
  }
  try {
    return await action(evaluate)
  } finally {
    await session.detach()
  }
}

/** 等插件開關出現、影片可播放後開始播放，直到播放中。 */
export async function playUntouched(evaluate: Evaluate): Promise<void> {
  await expect
    .poll(() => evaluate<boolean>(HAS_SWITCH), { timeout: UI_TIMEOUT_MS })
    .toBe(true)
  const video = `document.querySelector('${MAIN_VIDEO}')`
  await expect
    .poll(() => evaluate<number>(`${video}?.readyState ?? 0`), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBeGreaterThanOrEqual(3)
  await evaluate(`${video}.play()`)
  await expect
    .poll(() => evaluate<boolean>(`${video}.paused`), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(false)
}
