import { expect } from '@playwright/test'
import {
  UI_TIMEOUT_MS,
  videoPageOf,
  waitForSwitch,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/**
 * 插件儲存空間中開關的鍵（擬定）：開關存在 `chrome.storage.local`（20261125-220826/R-08）。
 * apps/extension/src/adapter/storage/switchStore.ts 要用同一個鍵與布林值。
 */
export const SWITCH_STORAGE_KEY = 'switch'

/** 等背景服務啟動的上限（毫秒）。 */
const SERVICE_WORKER_TIMEOUT_MS = 10_000

/** 在插件儲存空間寫入開關。 */
export async function writeSwitch(world: World, on: boolean): Promise<void> {
  const context = world.browser.context
  const worker =
    context.serviceWorkers()[0] ??
    (await context.waitForEvent('serviceworker', {
      timeout: SERVICE_WORKER_TIMEOUT_MS,
    }))
  await worker.evaluate(
    ([key, value]) => {
      const { chrome } = globalThis as unknown as {
        chrome: {
          storage: {
            local: { set(items: Record<string, unknown>): Promise<void> }
          }
        }
      }
      return chrome.storage.local.set({ [key as string]: value })
    },
    [SWITCH_STORAGE_KEY, on] as const,
  )
}

async function toggle(world: World, expected: boolean): Promise<void> {
  const page = videoPageOf(world)
  const toggleSwitch = page.getByTestId('ext-switch')
  await toggleSwitch.click()
  await expect(toggleSwitch).toHaveAttribute('aria-checked', String(expected), {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function turnOn(world: World): Promise<void> {
  await toggle(world, true)
}

export async function turnOff(world: World): Promise<void> {
  await toggle(world, false)
  await expect(videoPageOf(world).getByTestId('ext-subtitle')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function assertSwitch(
  world: World,
  expected: boolean,
): Promise<void> {
  await expect(videoPageOf(world).getByTestId('ext-switch')).toHaveAttribute(
    'aria-checked',
    String(expected),
    {
      timeout: UI_TIMEOUT_MS,
    },
  )
}

/** 跨視角：在同一個瀏覽器情境另開一個分頁開啟同一部影片，開關由所有分頁共用。 */
export async function assertSwitchInNewTab(
  world: World,
  expected: boolean,
): Promise<void> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const tab = await world.browser.context.newPage()
  try {
    await world.youtube.open(tab, video)
    await waitForSwitch(tab)
    await expect(tab.getByTestId('ext-switch')).toHaveAttribute(
      'aria-checked',
      String(expected),
      {
        timeout: UI_TIMEOUT_MS,
      },
    )
  } finally {
    await tab.close()
  }
}
