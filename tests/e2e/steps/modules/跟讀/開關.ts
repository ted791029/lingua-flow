import { createBdd } from 'playwright-bdd'
import {
  assertAvailable,
  assertCanTurnOff,
  assertPausedReason,
  assertUnavailable,
  assertUnavailableReason,
  closeShadowing,
  openShadowing,
  pressControlByKeyboard,
} from '../../../drivers/modules/跟讀/ShadowingSwitchDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('打開跟讀', async ({ world }) => {
  await openShadowing(world)
})

Step('關閉跟讀', async ({ world }) => {
  await closeShadowing(world)
})

Step('只用鍵盤按下控制列的 {string}', async ({ world }, 功能: string) => {
  await pressControlByKeyboard(world, 功能)
})

Then(
  '{string} 為 {string} 且可以按',
  async ({ world }, 功能: string, 狀態: string) => {
    await assertAvailable(world, 功能, 狀態)
  },
)

Then(
  '{string} 為 {string} 且不能按',
  async ({ world }, 功能: string, 狀態: string) => {
    await assertUnavailable(world, 功能, 狀態)
  },
)

Then(
  '{string} 為 {string} 且可以關閉',
  async ({ world }, 功能: string, 狀態: string) => {
    await assertCanTurnOff(world, 功能, 狀態)
  },
)

Then(
  '{string} 說明不能使用的原因是 {string}',
  async ({ world }, 功能: string, 原因: string) => {
    await assertUnavailableReason(world, 功能, 原因)
  },
)

Then(
  '畫面說明跟讀暫停作用的原因是 {string}',
  async ({ world }, 原因: string) => {
    await assertPausedReason(world, 原因)
  },
)
