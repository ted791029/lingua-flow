import { expect, type Page } from '@playwright/test'
import {
  reloadVideoPage,
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { focusByTab } from './focus'

/** 條件還在判讀時的原因，判讀完成後才比對。 */
const PENDING_REASONS = ['正在讀取字幕', '正在確認音軌的語言']

function shadowingSwitch(page: Page) {
  return page.getByTestId('ext-shadowing-switch')
}

/** 以滑鼠點一下按鈕中央；不能按（`aria-disabled`）時一樣送出點擊。 */
async function clickSwitch(page: Page): Promise<void> {
  const box = await shadowingSwitch(page).boundingBox()
  if (box === null) {
    throw new Error('畫面上沒有跟讀按鈕')
  }
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

async function expectChecked(page: Page, checked: boolean): Promise<void> {
  await expect(shadowingSwitch(page)).toHaveAttribute(
    'aria-checked',
    String(checked),
    { timeout: UI_TIMEOUT_MS },
  )
}

/** 等跟讀可以按：插件判讀完字幕與音軌之前，按了沒有作用。 */
async function waitForEnabled(page: Page): Promise<void> {
  await expect(shadowingSwitch(page)).not.toHaveAttribute(
    'aria-disabled',
    'true',
    { timeout: UI_TIMEOUT_MS },
  )
}

export async function openShadowing(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForEnabled(page)
  await clickSwitch(page)
  await expectChecked(page, true)
}

export async function closeShadowing(world: World): Promise<void> {
  const page = videoPageOf(world)
  await clickSwitch(page)
  await expectChecked(page, false)
}

export async function pressControlByKeyboard(
  world: World,
  feature: string,
): Promise<void> {
  expect(feature).toBe('跟讀')
  const page = videoPageOf(world)
  await waitForEnabled(page)
  await focusByTab(
    page,
    (focused) => focused.testId === 'ext-shadowing-switch',
    '跟讀按鈕',
  )
  await page.keyboard.press('Enter')
  await settleFrames(page)
}

/** 控制列上的功能目前的開關狀態，以及能不能按。 */
async function assertState(
  page: Page,
  feature: string,
  state: string,
  disabled: boolean,
): Promise<void> {
  expect(feature).toBe('跟讀')
  await expectChecked(page, state === '開啟')
  const button = shadowingSwitch(page)
  if (disabled) {
    await expect(button).toHaveAttribute('aria-disabled', 'true', {
      timeout: UI_TIMEOUT_MS,
    })
  } else {
    await expect(button).not.toHaveAttribute('aria-disabled', 'true', {
      timeout: UI_TIMEOUT_MS,
    })
  }
}

/** 等不能使用的原因不再是判讀中。 */
async function waitForConditions(page: Page): Promise<void> {
  await expect(shadowingSwitch(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect
    .poll(
      async () => {
        const reason = page.getByTestId('ext-shadowing-unavailable-reason')
        return (await reason.count()) === 0
          ? ''
          : ((await reason.textContent()) ?? '')
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .not.toMatch(new RegExp(`^(${PENDING_REASONS.join('|')})$`))
}

export async function assertAvailable(
  world: World,
  feature: string,
  state: string,
): Promise<void> {
  const page = videoPageOf(world)
  await assertState(page, feature, state, false)
  // 跨視角：重新整理後跟讀仍為關閉且可以按
  await reloadVideoPage(world)
  await waitForConditions(page)
  await assertState(page, feature, '關閉', false)
}

export async function assertUnavailable(
  world: World,
  feature: string,
  state: string,
): Promise<void> {
  const page = videoPageOf(world)
  await assertState(page, feature, state, true)
  await clickSwitch(page)
  await settleFrames(page)
  await expectChecked(page, state === '開啟')
  await reloadVideoPage(world)
  await waitForConditions(page)
  await assertState(page, feature, '關閉', true)
}

export async function assertCanTurnOff(
  world: World,
  feature: string,
  state: string,
): Promise<void> {
  expect(state).toBe('開啟')
  await assertState(videoPageOf(world), feature, state, false)
}

async function assertReasonShown(page: Page, reason: string): Promise<void> {
  await waitForConditions(page)
  await shadowingSwitch(page).hover()
  await expect(page.getByTestId('ext-shadowing-tooltip')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-shadowing-unavailable-reason')).toHaveText(
    reason,
    { timeout: UI_TIMEOUT_MS },
  )
}

export async function assertUnavailableReason(
  world: World,
  feature: string,
  reason: string,
): Promise<void> {
  expect(feature).toBe('跟讀')
  const page = videoPageOf(world)
  await assertReasonShown(page, reason)
  await reloadVideoPage(world)
  await assertReasonShown(page, reason)
}

export async function assertPausedReason(
  world: World,
  reason: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-shadowing-notice')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-shadowing-notice-title')).toHaveText(
    '跟讀暫停中',
  )
  await expect(page.getByTestId('ext-shadowing-paused-reason')).toHaveText(
    reason,
  )
}
