import { createBdd } from 'playwright-bdd'
import {
  askAi,
  assertAiExplanation,
  assertDictionary,
  assertNoTranslation,
  assertStillTyping,
  assertTranslationFailure,
  assertTranslationHint,
  closeExplanation,
  openExplanation,
  retryTranslation,
  saveTranslation,
  typeTranslation,
} from '../../../drivers/modules/複習/TranslationDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('在卡片背面輸入翻譯 {string} 並儲存', async ({ world }, 翻譯: string) => {
  await saveTranslation(world, 翻譯)
})

Step(
  '在卡片背面輸入翻譯 {string} 但不儲存',
  async ({ world }, 翻譯: string) => {
    await typeTranslation(world, 翻譯)
  },
)

Step('重試儲存卡片的翻譯', async ({ world }) => {
  await retryTranslation(world)
})

Step('在卡片背面查看解釋', async ({ world }) => {
  await openExplanation(world)
})

Step(
  '在卡片背面依例句 {string} 請 AI 解釋',
  async ({ world }, 例句: string) => {
    await askAi(world, 例句)
  },
)

Step('關閉解釋', async ({ world }) => {
  await closeExplanation(world)
})

Then(
  '卡片背面顯示 AI 依例句寫的 {string} 解釋',
  async ({ world }, 語言: string) => {
    await assertAiExplanation(world, 語言)
  },
)

Then('卡片背面顯示 {string} 與填寫的操作', async ({ world }, 說明: string) => {
  await assertNoTranslation(world, 說明)
})

Then('卡片背面提示 {string}', async ({ world }, 提示: string) => {
  await assertTranslationHint(world, 提示)
})

Then(
  '卡片背面顯示儲存失敗的原因與重試的操作，並保留輸入的 {string}',
  async ({ world }, 翻譯: string) => {
    await assertTranslationFailure(world, 翻譯)
  },
)

Then('卡片背面仍在填寫翻譯 {string}', async ({ world }, 翻譯: string) => {
  await assertStillTyping(world, 翻譯)
})

Then(
  '顯示 {string} 的辭典解釋 {string}',
  async ({ world }, 文字: string, 解釋: string) => {
    await assertDictionary(world, 文字, 解釋)
  },
)
