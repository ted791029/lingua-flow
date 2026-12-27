import { expect } from '@playwright/test'
import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertNavCurrent,
  assertNavOrder,
  assertSiteShows,
  chooseNavByKeyboard,
  clickNav,
  clickNavInOrder,
} from '../../../drivers/modules/網站導覽/SideNavDriver'
import { assertNavCount } from '../../../drivers/modules/複習/ProgressDriver'
import { textOf } from '../../../drivers/modules/複習/ReviewPage'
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

Then('側邊選單由上而下是 {string}', async ({ world }, 頁面列表: string) => {
  await assertNavOrder(world, 頁面列表.split('、'))
})

Then(
  '側邊選單的 {string} 旁顯示 {int}',
  async ({ world }, 頁面: string, 張數: number) => {
    expect(頁面).toBe(textOf('website.nav.review'))
    await assertNavCount(world, 張數)
  },
)

Then('側邊選單的 {string} 旁沒有顯示張數', async ({ world }, 頁面: string) => {
  expect(頁面).toBe(textOf('website.nav.review'))
  await assertNavCount(world, null)
})
