import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertTimeThisWeek,
  assertTimeToday,
  switchPeriod,
} from '../../../drivers/modules/學習時間/StatsPageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('把統計期間切換為 {string}', async ({ world }, 統計期間: string) => {
  await switchPeriod(world, 統計期間)
})

Then(
  '統計頁的 {string} 顯示今天的學習時間：',
  async ({ world }, 統計期間: string, dataTable: DataTable) => {
    await assertTimeToday(world, 統計期間, dataTable.hashes())
  },
)

Then(
  '統計頁的 {string} 顯示本週的學習時間：',
  async ({ world }, 統計期間: string, dataTable: DataTable) => {
    await assertTimeThisWeek(world, 統計期間, dataTable.hashes())
  },
)
