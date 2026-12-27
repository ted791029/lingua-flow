import { createBdd } from 'playwright-bdd'
import {
  cutWebsiteService,
  restoreWebsiteService,
} from '../../drivers/modules/複習/FailureDriver'
import { control } from '../../support/control'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('LinguaFlow 服務無法連線', async () => {
  await control.stopService()
})

Step('LinguaFlow 服務恢復連線', async () => {
  await control.startService()
})

Step('LinguaFlow 服務要 {float} 秒才回覆', async ({}, 秒數: number) => {
  await control.setServiceDelay(Math.round(秒數 * 1000))
})

Step('網站連不上 LinguaFlow 服務', async ({ world }) => {
  await cutWebsiteService(world)
})

Step('網站恢復連上 LinguaFlow 服務', async ({ world }) => {
  await restoreWebsiteService(world)
})
