import { createBdd, type DataTable } from 'playwright-bdd'
import {
  addBulkEntries,
  assertCurrentTab,
  assertNoMatchWithClear,
  assertTabCounts,
  clearConditions,
  switchPage,
  switchTab,
} from '../../../drivers/modules/單字庫/VocabularyPageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step(
  '以 {string} 另外加入 {int} 個 {string} 單字',
  async ({ world }, 狀態: string, 數量: number, 語言: string) => {
    await addBulkEntries(world, 狀態, 數量, 語言, 'word')
  },
)

Step(
  '以 {string} 另外加入 {int} 個 {string} 片語',
  async ({ world }, 狀態: string, 數量: number, 語言: string) => {
    await addBulkEntries(world, 狀態, 數量, 語言, 'phrase')
  },
)

Step('切換到單字庫的 {string} 分頁', async ({ world }, 分頁: string) => {
  await switchTab(world, 分頁)
})

Step('切換到單字庫的第 {int} 頁', async ({ world }, 頁次: number) => {
  await switchPage(world, 頁次)
})

Step('清除單字庫的搜尋條件', async ({ world }) => {
  await clearConditions(world)
})

Then('單字庫目前的分頁為 {string}', async ({ world }, 分頁: string) => {
  await assertCurrentTab(world, 分頁)
})

Then(
  '單字庫的分頁標籤顯示下列筆數：',
  async ({ world }, dataTable: DataTable) => {
    await assertTabCounts(world, dataTable.hashes())
  },
)

Then(
  '單字庫顯示 {string} 與清除條件的操作',
  async ({ world }, 提示: string) => {
    await assertNoMatchWithClear(world, 提示)
  },
)
