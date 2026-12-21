import { createBdd } from 'playwright-bdd'
import { advanceClockForMinutes } from '../../drivers/shared/VideoDriver'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('等待 {int} 分鐘', async ({ world }, 分鐘: number) => {
  await advanceClockForMinutes(world, 分鐘)
})
