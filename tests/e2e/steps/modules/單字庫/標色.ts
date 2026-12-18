import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertHighlights,
  assertNoHighlight,
} from '../../../drivers/modules/單字庫/HighlightDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then('插件字幕標示下列內容：', async ({ world }, dataTable: DataTable) => {
  await assertHighlights(world, dataTable.hashes())
})

Then('插件字幕沒有標示 {string}', async ({ world }, 文字: string) => {
  await assertNoHighlight(world, 文字)
})
