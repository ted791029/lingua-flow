import { createBdd } from 'playwright-bdd'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('重新開啟瀏覽器', async ({ world }) => {
  await world.relaunch()
})
