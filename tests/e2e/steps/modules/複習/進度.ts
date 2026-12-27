import { createBdd } from 'playwright-bdd'
import {
  answerElsewhere,
  assertCounts,
  seedStreak,
} from '../../../drivers/modules/複習/ProgressDriver'
import { stayMinutes } from '../../../drivers/shared/TimeTravelDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step(
  '{string} 已連續記得 {int} 次，今天到期',
  async ({ world }, 文字: string, 次數: number) => {
    await seedStreak(world, 文字, 次數, 0)
  },
)

Step(
  '{string} 已連續記得 {int} 次，{int} 天前到期',
  async ({ world }, 文字: string, 次數: number, 天數: number) => {
    await seedStreak(world, 文字, 次數, -天數)
  },
)

Step(
  '{string} 已連續記得 {int} 次，{int} 天後到期',
  async ({ world }, 文字: string, 次數: number, 天數: number) => {
    await seedStreak(world, 文字, 次數, 天數)
  },
)

Step(
  '在另一個瀏覽器對 {string} 選擇 {string}',
  async ({ world }, 文字: string, 選擇: string) => {
    await answerElsewhere(world, 文字, 選擇)
  },
)

Then(
  '複習顯示到期 {int} 張、新卡 {int} 張',
  async ({ world }, 到期: number, 新卡: number) => {
    await assertCounts(world, 到期, 新卡)
  },
)

Step('停在複習 {int} 分鐘', async ({ world }, 分鐘: number) => {
  await stayMinutes(world, 分鐘)
})
