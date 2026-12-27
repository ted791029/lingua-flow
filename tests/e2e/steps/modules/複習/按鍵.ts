import { createBdd } from 'playwright-bdd'
import {
  pressReviewKey,
  pressReviewKeyWith,
} from '../../../drivers/modules/複習/KeyDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('在複習按下 {string} 的按鍵', async ({ world }, 功能: string) => {
  await pressReviewKey(world, 功能)
})

Step(
  '在複習按住 {string} 再按下 {string} 的按鍵',
  async ({ world }, 修飾鍵: string, 功能: string) => {
    await pressReviewKeyWith(world, 修飾鍵, 功能)
  },
)
