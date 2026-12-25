import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertHomeDate,
  assertNativeOptions,
  assertNavTexts,
  assertNavTextsFromFirstPaint,
  assertSettingsExplains,
  reloadWebsite,
} from '../../../drivers/modules/介面語言/WebsiteInterfaceDriver'
import {
  assertTotalText,
  assertVocabularyTexts,
} from '../../../drivers/modules/單字庫/VocabularyPageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('重新整理網站', async ({ world }) => {
  await reloadWebsite(world)
})

Then('側邊選單依序顯示 {string}', async ({ world }, 選單文字: string) => {
  await assertNavTexts(world, 選單文字)
})

Then(
  '側邊選單從第一次出現文字起就依序顯示 {string}',
  async ({ world }, 選單文字: string) => {
    await assertNavTextsFromFirstPaint(world, 選單文字)
  },
)

Then('設定頁說明 {string}', async ({ world }, 說明: string) => {
  await assertSettingsExplains(world, 說明)
})

Then(
  '母語的選單以下列名稱顯示語言：',
  async ({ world }, dataTable: DataTable) => {
    await assertNativeOptions(world, dataTable.hashes())
  },
)

Then('單字庫以下列文字顯示項目：', async ({ world }, dataTable: DataTable) => {
  await assertVocabularyTexts(world, dataTable.hashes())
})

Then(
  '單字庫的 {string} 分頁的筆數顯示為 {string}',
  async ({ world }, 分頁: string, 筆數文字: string) => {
    await assertTotalText(world, 分頁, 筆數文字)
  },
)

Then('首頁的日期顯示為 {string}', async ({ world }, 日期: string) => {
  await assertHomeDate(world, 日期)
})
