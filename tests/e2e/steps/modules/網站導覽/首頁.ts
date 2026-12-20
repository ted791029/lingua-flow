import { createBdd } from 'playwright-bdd'
import {
  assertHeaderLanguage,
  openUnknownWebsitePath,
  openWebsite,
} from '../../../drivers/modules/網站導覽/HomeDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('打開網站', async ({ world }) => {
  await openWebsite(world)
})

Step('打開網站中不存在的網址', async ({ world }) => {
  await openUnknownWebsitePath(world)
})

Then('頁首顯示 {string}', async ({ world }, 文案: string) => {
  await assertHeaderLanguage(world, 文案)
})
