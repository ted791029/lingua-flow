import { createBdd } from 'playwright-bdd'
import {
  assertPanelSpeechFailed,
  assertPanelSpeechUnavailable,
  pressPanelSpeak,
} from '../../../drivers/modules/發音/SpeechDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('按下解釋面板的發音', async ({ world }) => {
  await pressPanelSpeak(world)
})

Then('解釋面板的發音不能按，並說明原因', async ({ world }) => {
  await assertPanelSpeechUnavailable(world)
})

Then(
  '解釋面板說明無法發音是因為 {string}，並且可以再按一次',
  async ({ world }, 原因: string) => {
    await assertPanelSpeechFailed(world, 原因)
  },
)
