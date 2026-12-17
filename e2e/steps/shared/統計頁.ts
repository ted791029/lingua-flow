import { createBdd } from 'playwright-bdd'
import {
  assertTimeEmpty,
  openStatsPage,
} from '../../drivers/modules/學習時間/StatsPageDriver'
import { test } from '../fixtures'

const { Step, Then } = createBdd(test)

Step('開啟網站的統計頁', async ({ world }) => {
  await openStatsPage(world)
})

Then('統計頁顯示 {string}', async ({ world }, 提示: string) => {
  await assertTimeEmpty(world, 提示)
})
