import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertHeard,
  assertMissed,
  assertNothingMissed,
  assertOnlyOriginal,
  assertResult,
  moveMouseOffResult,
  type ResultRow,
} from '../../../drivers/modules/跟讀/ShadowingResultDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('滑鼠移開跟讀結果', async ({ world }) => {
  await moveMouseOffResult(world)
})

Then('跟讀結果顯示下列內容：', async ({ world }, dataTable: DataTable) => {
  const rows: ResultRow[] = dataTable.hashes().map((row) => ({
    原文: row['原文'] ?? '',
    翻譯: row['翻譯'] ?? '',
  }))
  await assertResult(world, rows)
})

Then('跟讀結果只顯示原文 {string}', async ({ world }, 句子: string) => {
  await assertOnlyOriginal(world, 句子)
})

Then(
  '跟讀結果把 {string} 以底線標為 {string}',
  async ({ world }, 文字: string, 標示: string) => {
    await assertMissed(world, 文字, 標示)
  },
)

Then('跟讀結果沒有標示沒辨識到的字', async ({ world }) => {
  await assertNothingMissed(world)
})

Then('跟讀結果顯示它聽到的內容 {string}', async ({ world }, 內容: string) => {
  await assertHeard(world, 內容)
})
