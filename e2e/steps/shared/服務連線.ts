import { createBdd } from 'playwright-bdd'
import { control } from '../../support/control'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('LinguaFlow 服務無法連線', async () => {
  await control.stopService()
})

Step('LinguaFlow 服務恢復連線', async () => {
  await control.startService()
})
