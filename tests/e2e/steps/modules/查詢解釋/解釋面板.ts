import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertMachineTranslationKept,
  assertNoDictionary,
  assertPanelClosed,
  assertPanelContent,
  assertPanelNotice,
  assertPanelStillOpen,
  clickWord,
  closePanel,
  dragPhrase,
  makeMachineTranslationFail,
  makeMachineTranslationUnavailable,
} from '../../../drivers/modules/查詢解釋/PanelDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('點選單字 {string}', async ({ world }, 文字: string) => {
  await clickWord(world, 文字)
})

Step('選取片語 {string}', async ({ world }, 文字: string) => {
  await dragPhrase(world, 文字)
})

Step('關閉解釋面板', async ({ world }) => {
  await closePanel(world)
})

Step('機器翻譯暫時無法使用', async ({ world }) => {
  await makeMachineTranslationUnavailable(world)
})

Step('機器翻譯無法翻譯 {string}', async ({ world }, 句子: string) => {
  await makeMachineTranslationFail(world, 句子)
})

Then('解釋面板顯示下列內容：', async ({ world }, dataTable: DataTable) => {
  await assertPanelContent(world, dataTable.hashes())
})

Then('解釋面板沒有辭典解釋', async ({ world }) => {
  await assertNoDictionary(world)
})

Then('解釋面板維持開啟', async ({ world }) => {
  await assertPanelStillOpen(world)
})

Then('解釋面板提示 {string}', async ({ world }, 提示: string) => {
  await assertPanelNotice(world, 提示)
})

Then('解釋面板仍顯示機器翻譯 {string}', async ({ world }, 機器翻譯: string) => {
  await assertMachineTranslationKept(world, 機器翻譯)
})

Then('解釋面板已關閉', async ({ world }) => {
  await assertPanelClosed(world)
})
