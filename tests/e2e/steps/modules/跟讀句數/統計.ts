import { createBdd } from 'playwright-bdd'
import {
  assertCurrentPeriodSentences,
  assertPeriodSentences,
  assertTotalSentences,
} from '../../../drivers/modules/跟讀句數/ShadowingStatsDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then(
  '首頁的 {string} 顯示今天的跟讀句數 {string}',
  async ({ world }, 統計期間: string, 句數: string) => {
    await assertCurrentPeriodSentences(world, 統計期間, '今天：', 句數)
  },
)

Then(
  '首頁的 {string} 顯示本週的跟讀句數 {string}',
  async ({ world }, 統計期間: string, 句數: string) => {
    await assertCurrentPeriodSentences(world, 統計期間, '本週：', 句數)
  },
)

Then('首頁的跟讀句數為 {string}', async ({ world }, 句數: string) => {
  await assertPeriodSentences(world, 句數)
})

Then('首頁的總跟讀句數為 {string}', async ({ world }, 句數: string) => {
  await assertTotalSentences(world, 句數)
})
