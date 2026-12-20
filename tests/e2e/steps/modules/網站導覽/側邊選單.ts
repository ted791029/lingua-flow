import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertNavCurrent,
  assertSiteShows,
  chooseNavByKeyboard,
  clickNav,
  clickNavInOrder,
} from '../../../drivers/modules/網站導覽/SideNavDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('點選側邊選單的 {string}', async ({ world }, 頁面: string) => {
  await clickNav(world, 頁面)
})

Step(
  '依序點選側邊選單的下列頁面：',
  async ({ world }, dataTable: DataTable) => {
    await clickNavInOrder(
      world,
      dataTable.hashes().map((row) => row['頁面'] ?? ''),
    )
  },
)

Step('只用鍵盤選擇側邊選單的 {string}', async ({ world }, 頁面: string) => {
  await chooseNavByKeyboard(world, 頁面)
})

Then('網站顯示 {string}', async ({ world }, 頁面: string) => {
  await assertSiteShows(world, 頁面)
})

Then('側邊選單標示目前頁為 {string}', async ({ world }, 頁面: string) => {
  await assertNavCurrent(world, 頁面)
})
