import { createBdd } from 'playwright-bdd'
import { passDays } from '../../drivers/shared/TimeTravelDriver'
import { advanceClockForMinutes } from '../../drivers/shared/VideoDriver'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('等待 {int} 分鐘', async ({ world }, 分鐘: number) => {
  await advanceClockForMinutes(world, 分鐘)
})

Step('過了 {int} 天', async ({ world }, 天數: number) => {
  await passDays(world, 天數)
})
