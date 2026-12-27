import { createBdd } from 'playwright-bdd'
import {
  assertEmpty,
  assertNoLearning,
  assertNothingToday,
  assertRemaining,
  assertResult,
} from '../../../drivers/modules/複習/ResultDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then(
  '複習結果為複習了 {int} 張、忘記過 {int} 張',
  async ({ world }, 複習: number, 忘記過: number) => {
    await assertResult(world, 複習, 忘記過)
  },
)

Then('複習結果顯示今天還有 {int} 張', async ({ world }, 張數: number) => {
  await assertRemaining(world, 張數)
})

Then('複習顯示 {string}', async ({ world }, 說明: string) => {
  await assertNothingToday(world, 說明)
})

Then('複習顯示 {string} 與前往設定的操作', async ({ world }, 提示: string) => {
  await assertNoLearning(world, 提示)
})

Then('複習說明可以從影片字幕加入單字', async ({ world }) => {
  await assertEmpty(world)
})
