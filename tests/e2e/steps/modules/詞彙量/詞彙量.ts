import { createBdd, type DataTable } from 'playwright-bdd'
import { assertHomeCounts } from '../../../drivers/modules/網站導覽/HomeDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then('首頁顯示下列詞彙量：', async ({ world }, dataTable: DataTable) => {
  await assertHomeCounts(world, dataTable.hashes())
})
