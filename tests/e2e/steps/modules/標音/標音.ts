import { createBdd } from 'playwright-bdd'
import {
  assertCardFrontWithoutReading,
  assertCardReading,
  assertEntryReading,
  assertPanelReading,
  assertPanelWithoutReading,
  assertTranscriptionStaysLocal,
  failTranscription,
} from '../../../drivers/modules/標音/TranscriptionDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('標音無法取得', async ({ world }) => {
  await failTranscription(world)
})

Then(
  '解釋面板在 {string} 旁顯示標音 {string}',
  async ({ world }, 文字: string, 標音: string) => {
    await assertPanelReading(world, 文字, 標音)
  },
)

Then('解釋面板沒有標音', async ({ world }) => {
  await assertPanelWithoutReading(world)
})

Then(
  '卡片正面在 {string} 旁顯示標音 {string}',
  async ({ world }, 原文: string, 標音: string) => {
    await assertCardReading(world, 'front', 原文, 標音)
  },
)

Then('卡片正面在 {string} 旁沒有標音', async ({ world }, 原文: string) => {
  await assertCardFrontWithoutReading(world, 原文)
})

Then(
  '卡片背面在 {string} 旁顯示標音 {string}',
  async ({ world }, 原文: string, 標音: string) => {
    await assertCardReading(world, 'back', 原文, 標音)
  },
)

Then(
  '單字庫在 {string} 的解釋顯示標音 {string}',
  async ({ world }, 文字: string, 標音: string) => {
    await assertEntryReading(world, 文字, 標音)
  },
)

Then(
  '取得標音的期間沒有把 {string} 傳送給外部服務',
  async ({ world }, 文字: string) => {
    await assertTranscriptionStaysLocal(world, 文字)
  },
)
