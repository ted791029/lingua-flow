import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertItem,
  assertStoredExample,
  assertNotice,
  assertTab,
  assertTabCount,
  assertVocabularyList,
  filterByStatus,
  openVocabularyPage,
  searchFor,
  toggleItemStatus,
} from '../../../drivers/modules/單字庫/VocabularyPageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('開啟網站的單字庫', async ({ world }) => {
  await openVocabularyPage(world)
})

Step('篩選狀態 {string}', async ({ world }, 狀態: string) => {
  await filterByStatus(world, 狀態)
})

Step('搜尋 {string}', async ({ world }, 文字: string) => {
  await searchFor(world, 文字)
})

Step(
  '在單字庫把 {string} 切換為 {string}',
  async ({ world }, 文字: string, 狀態: string) => {
    await toggleItemStatus(world, 文字, 狀態)
  },
)

Then(
  '單字庫中 {string} 存的例句是 {string}',
  async ({ world }, 文字: string, 例句: string) => {
    await assertStoredExample(world, 文字, 例句)
  },
)

Then('單字庫列出下列項目：', async ({ world }, dataTable: DataTable) => {
  await assertVocabularyList(world, dataTable.hashes())
})

Then(
  '單字庫的 {string} 分頁列出下列項目：',
  async ({ world }, 分頁: string, dataTable: DataTable) => {
    await assertTab(world, 分頁, dataTable.hashes())
  },
)

Then(
  '單字庫的 {string} 分頁顯示共 {int} 筆、第 {int} 頁',
  async ({ world }, 分頁: string, 筆數: number, 頁次: number) => {
    await assertTabCount(world, 分頁, 筆數, 頁次)
  },
)

Then(
  '單字庫項目 {string} 顯示下列內容：',
  async ({ world }, 文字: string, dataTable: DataTable) => {
    await assertItem(world, 文字, dataTable.hashes())
  },
)

Then('單字庫顯示 {string}', async ({ world }, 提示: string) => {
  await assertNotice(world, 提示)
})
