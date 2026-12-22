import type { Page } from '@playwright/test'

/** 目前取得焦點的元素（進到插件的 Shadow DOM 內）。 */
export interface Focused {
  readonly testId: string | null
  /** 看得到的文字，不含按鍵標示。 */
  readonly label: string
  readonly inShadowingActions: boolean
}

function focusedElement(page: Page): Promise<Focused> {
  return page.evaluate(() => {
    let element = document.activeElement
    while (element?.shadowRoot?.activeElement) {
      element = element.shadowRoot.activeElement
    }
    const key = element?.querySelector('kbd')?.textContent ?? ''
    return {
      testId: element?.getAttribute('data-testid') ?? null,
      label: (element?.textContent ?? '').replace(key, '').trim(),
      inShadowingActions:
        element?.closest('[data-testid="ext-shadowing-actions"]') != null,
    }
  })
}

const MAX_TABS = 40

/** 只用鍵盤把焦點移到目標：先按 Tab 往後找，找不到再以 Shift+Tab 往回找。 */
export async function focusByTab(
  page: Page,
  matches: (focused: Focused) => boolean,
  name: string,
): Promise<void> {
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let count = 0; count < MAX_TABS; count += 1) {
      await page.keyboard.press(key)
      if (matches(await focusedElement(page))) {
        return
      }
    }
  }
  throw new Error(`只用鍵盤無法把焦點移到${name}`)
}
