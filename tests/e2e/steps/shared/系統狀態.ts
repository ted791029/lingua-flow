import { createBdd } from 'playwright-bdd'
import { setUpState } from '../../drivers/shared/SystemStateDriver'
import { test } from '../fixtures'

const { Given } = createBdd(test)

Given('系統處於 {string}', async ({ world }, 前置狀態: string) => {
  await setUpState(world, 前置狀態)
})
