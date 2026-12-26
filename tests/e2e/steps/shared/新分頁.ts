import { createBdd } from 'playwright-bdd'
import { openVideoByLinkInNewTab } from '../../drivers/shared/NewTabDriver'
import { test } from '../fixtures'

const { When } = createBdd(test)

When('點連結，在新分頁開啟影片 {string}', async ({ world }, 影片: string) => {
  await openVideoByLinkInNewTab(world, 影片)
})
