import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertHomeEmpty,
  assertHomeTimeThisWeek,
  assertHomeTimeToday,
  assertHomeTotal,
  submitStudyRecords,
  switchPeriod,
  viewPreviousPeriod,
} from '../../../drivers/modules/學習時間/StatsPageDriver'
import { languageTag } from '../../../drivers/shared/languages'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('把統計期間切換為 {string}', async ({ world }, 統計期間: string) => {
  await switchPeriod(world, 統計期間)
})

Step('查看前一個期間', async ({ world }) => {
  await viewPreviousPeriod(world)
})

Step('已有下列學習時間紀錄：', async ({}, dataTable: DataTable) => {
  await submitStudyRecords(dataTable.hashes(), languageTag)
})

Then(
  '首頁的 {string} 顯示今天的學習時間 {string}',
  async ({ world }, 統計期間: string, 時間: string) => {
    await assertHomeTimeToday(world, 統計期間, 時間)
  },
)

Then(
  '首頁的 {string} 顯示本週的學習時間 {string}',
  async ({ world }, 統計期間: string, 時間: string) => {
    await assertHomeTimeThisWeek(world, 統計期間, 時間)
  },
)

Then('首頁的總學習時數為 {string}', async ({ world }, 時間: string) => {
  await assertHomeTotal(world, 時間)
})

Then('首頁顯示 {string}', async ({ world }, 提示: string) => {
  await assertHomeEmpty(world, 提示)
})
