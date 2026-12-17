import { createBdd } from 'playwright-bdd'
import {
  assertAiBySentence,
  assertDictionary,
  assertNoAiShown,
  assertNoExplanationShown,
  requestAiBySentence,
  viewExplanation,
} from '../../../drivers/modules/查詢解釋/VocabularyExplainDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('在單字庫查看 {string} 的解釋', async ({ world }, 文字: string) => {
  await viewExplanation(world, 文字)
})

Step('在單字庫依例句 {string} 請 AI 解釋', async ({ world }, 例句: string) => {
  await requestAiBySentence(world, 例句)
})

Then('單字庫顯示辭典解釋 {string}', async ({ world }, 解釋: string) => {
  await assertDictionary(world, 解釋)
})

Then(
  '單字庫顯示原形 {string} 的辭典解釋 {string}',
  async ({ world }, 原形: string, 解釋: string) => {
    await assertDictionary(world, 解釋, 原形)
  },
)

Then('單字庫沒有顯示 {string} 的解釋', async ({ world }, 文字: string) => {
  await assertNoExplanationShown(world, 文字)
})

Then('單字庫沒有 AI 解釋', async ({ world }) => {
  await assertNoAiShown(world)
})

Then(
  '單字庫顯示 AI 依例句寫的 {string} 解釋',
  async ({ world }, 語言: string) => {
    await assertAiBySentence(world, 語言)
  },
)
