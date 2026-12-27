import { createBdd } from 'playwright-bdd'
import {
  assertAsked,
  assertMasterFailure,
  assertNotAsked,
  retryMaster,
} from '../../../drivers/modules/複習/MasterDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('重試改成已熟練', async ({ world }) => {
  await retryMaster(world)
})

Then(
  '複習詢問 {string}，並提供 {string} 與 {string}',
  async ({ world }, 問題: string, 改: string, 繼續: string) => {
    await assertAsked(world, 問題, 改, 繼續)
  },
)

Then(
  '複習沒有詢問要不要改成已熟練，直接換到 {string}',
  async ({ world }, 原文: string) => {
    await assertNotAsked(world, 原文)
  },
)

Then(
  '複習顯示更新失敗的原因與重試的操作，{string} 仍是 {string}',
  async ({ world }, 文字: string, 狀態: string) => {
    await assertMasterFailure(world, 文字, 狀態)
  },
)
