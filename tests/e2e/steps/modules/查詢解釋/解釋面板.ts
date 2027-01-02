import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertMachineTranslationKept,
  assertNoDictionary,
  assertPanelClosed,
  assertPanelClosedAtOnce,
  assertPanelStaysClosed,
  assertPanelStillTargets,
  assertPanelContent,
  assertPanelNotice,
  assertPanelStillOpen,
  clickWord,
  clickWordWithoutWaiting,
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

Step('點選單字 {string}，不等解釋面板改變', async ({ world }, 文字: string) => {
  await clickWordWithoutWaiting(world, 文字)
})

Then('解釋面板仍以 {string} 為對象', async ({ world }, 文字: string) => {
  await assertPanelStillTargets(world, 文字)
})

Then('解釋面板立刻關閉', async ({ world }) => {
  await assertPanelClosedAtOnce(world)
})

Then(
  '等待 {float} 秒，AI 解釋回來後，解釋面板還是關著，沒有再打開',
  async ({ world }, 秒數: number) => {
    await assertPanelStaysClosed(world, 秒數)
  },
)
