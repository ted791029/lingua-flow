import { createBdd } from 'playwright-bdd'
import {
  assertAiExplanation,
  assertCannotRequestAi,
  assertNoAiExplanation,
  makeAiAvailable,
  makeAiUnavailable,
  requestAi,
  retryAi,
} from '../../../drivers/modules/查詢解釋/AiExplanationDriver'
import { assertAiReceivedNoSpeakerMarks } from '../../../drivers/modules/查詢解釋/SpeakerMarkDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Then('AI 收到的內容沒有換人說話的符號', async ({ world }) => {
  await assertAiReceivedNoSpeakerMarks(world)
})

Step('AI 解釋暫時無法使用', async () => {
  await makeAiUnavailable()
})

Step('AI 解釋恢復可用', async () => {
  await makeAiAvailable()
})

Step('請 AI 解釋', async ({ world }) => {
  await requestAi(world)
})

Step('重試 AI 解釋', async ({ world }) => {
  await retryAi(world)
})

Then('解釋面板沒有 AI 解釋', async ({ world }) => {
  await assertNoAiExplanation(world)
})

Then(
  '解釋面板顯示 AI 依原句寫的 {string} 解釋',
  async ({ world }, 語言: string) => {
    await assertAiExplanation(world, 語言)
  },
)

Then('解釋面板不能請 AI 解釋', async ({ world }) => {
  await assertCannotRequestAi(world)
})
