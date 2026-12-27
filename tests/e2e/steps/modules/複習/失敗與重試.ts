import { expect } from '@playwright/test'
import { createBdd } from 'playwright-bdd'
import {
  assertChoicesDisabled,
  assertLoadFailure,
  assertSaveFailure,
  retryLoad,
  retrySave,
} from '../../../drivers/modules/複習/FailureDriver'
import { textOf } from '../../../drivers/modules/複習/ReviewPage'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('重試保存複習結果', async ({ world }) => {
  await retrySave(world)
})

Step('重試載入複習', async ({ world }) => {
  await retryLoad(world)
})

Then('複習顯示保存失敗的原因與重試的操作', async ({ world }) => {
  await assertSaveFailure(world)
})

Then(
  '複習的 {string} 與 {string} 不能按',
  async ({ world }, 忘記: string, 記得: string) => {
    expect([忘記, 記得]).toEqual([
      textOf('website.review.forgot'),
      textOf('website.review.remembered'),
    ])
    await assertChoicesDisabled(world)
  },
)

Then('複習顯示無法載入的原因與重試的操作', async ({ world }) => {
  await assertLoadFailure(world)
})
