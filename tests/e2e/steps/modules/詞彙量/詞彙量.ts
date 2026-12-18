import { createBdd, type DataTable } from 'playwright-bdd'
import { assertCounts } from '../../../drivers/modules/詞彙量/StatsCountsDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then('統計頁顯示下列詞彙量：', async ({ world }, dataTable: DataTable) => {
  await assertCounts(world, dataTable.hashes())
})
