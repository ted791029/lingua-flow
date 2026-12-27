import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertBack,
  assertFlippedWithin,
  assertFrontOnly,
  assertOnlyAction,
  assertOperable,
  assertReading,
  assertStillFront,
  assertSwappedWithin,
  choose,
  chooseOnCard,
  flipCard,
} from '../../../drivers/modules/複習/CardDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('點一下 {string} 的卡片，翻到背面', async ({ world }, 文字: string) => {
  await flipCard(world, 文字)
})

Step(
  '對 {string} 選擇 {string}',
  async ({ world }, 文字: string, 選擇: string) => {
    await chooseOnCard(world, 文字, 選擇)
  },
)

Step('選擇 {string}', async ({ world }, 選擇: string) => {
  await choose(world, 選擇)
})

Then('卡片正面只顯示 {string}', async ({ world }, 原文: string) => {
  await assertFrontOnly(world, 原文)
})

Then('卡片仍停在 {string} 的正面', async ({ world }, 原文: string) => {
  await assertStillFront(world, 原文)
})

Then('卡片背面顯示下列內容：', async ({ world }, dataTable: DataTable) => {
  await assertBack(world, dataTable.hashes())
})

Then('卡片下方的操作只有 {string}', async ({ world }, 操作: string) => {
  await assertOnlyAction(world, 操作)
})

Then(
  '{string} 的背面顯示讀音 {string}',
  async ({ world }, 原文: string, 讀音: string) => {
    await assertReading(world, 原文, 讀音)
  },
)

Then('{string} 的背面沒有顯示讀音', async ({ world }, 原文: string) => {
  await assertReading(world, 原文, null)
})

Then('卡片在 {int} 毫秒內翻到背面', async ({ world }, 毫秒: number) => {
  assertFlippedWithin(world, 毫秒)
})

Then(
  '卡片在 {int} 秒內換到 {string}',
  async ({ world }, 秒數: number, 原文: string) => {
    await assertSwappedWithin(world, 秒數, 原文)
  },
)

Then('複習的操作都可以按，而且沒有被遮住', async ({ world }) => {
  await assertOperable(world)
})
