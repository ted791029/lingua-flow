import { createBdd } from 'playwright-bdd'
import {
  assertContinuesTo,
  assertHintShownBriefly,
  assertNoHint,
  assertNoTranslationBefore,
  assertNothingElseBefore,
  assertNotSwitched,
  holdSwitchKey,
  pressSwitchKey,
  pressSwitchKeyWithCapsLock,
  pressSwitchKeyWithModifier,
  waitForSentenceEnd,
} from '../../../drivers/modules/字幕/QuickSwitchDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('按下 {string} 的按鍵', async ({ world }, 切換功能: string) => {
  await pressSwitchKey(world, 切換功能)
})

Step('按住 {string} 的按鍵不放', async ({ world }, 切換功能: string) => {
  await holdSwitchKey(world, 切換功能)
})

Step(
  '在大寫鎖定開啟時按下 {string} 的按鍵',
  async ({ world }, 切換功能: string) => {
    await pressSwitchKeyWithCapsLock(world, 切換功能)
  },
)

Step(
  '按住 {string} 再按下 {string} 的按鍵',
  async ({ world }, 修飾鍵: string, 切換功能: string) => {
    await pressSwitchKeyWithModifier(world, 修飾鍵, 切換功能)
  },
)

Step('等待這一句播完', async ({ world }) => {
  await waitForSentenceEnd(world)
})

Then('影片沒有切換句子', async ({ world }) => {
  await assertNotSwitched(world)
})

Then('影片接著播放句子 {string}', async ({ world }, 句子: string) => {
  await assertContinuesTo(world, 句子)
})

Then(
  '插件字幕在句子 {string} 出現之前沒有顯示翻譯 {string}',
  async ({ world }, 句子: string, 翻譯: string) => {
    await assertNoTranslationBefore(world, 句子, 翻譯)
  },
)

Then(
  '插件字幕在句子 {string} 出現之前沒有顯示其他句子',
  async ({ world }, 句子: string) => {
    await assertNothingElseBefore(world, 句子)
  },
)

Then('畫面短暫顯示提示 {string}', async ({ world }, 提示: string) => {
  await assertHintShownBriefly(world, 提示)
})

Then('畫面沒有顯示快速切換的提示', async ({ world }) => {
  await assertNoHint(world)
})
