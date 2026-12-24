import { createBdd } from 'playwright-bdd'
import {
  assertCardStripes,
  assertCardsWithoutLanguageName,
  assertFontsNotInstalled,
  assertSiteFonts,
  assertTotalsInCounter,
  disconnectInternet,
  setWebsiteWidth,
} from '../../../drivers/modules/網站導覽/AppearanceDriver'
import { assertNavAbove } from '../../../drivers/modules/網站導覽/SideNavDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('電腦沒有安裝字型 {string}', async ({}, 字型: string) => {
  assertFontsNotInstalled(字型)
})

Step('電腦沒有連上網路', async ({ world }) => {
  await disconnectInternet(world)
})

Step('網站的視窗寬 {int} 像素', async ({ world }, 寬度: number) => {
  await setWebsiteWidth(world, 寬度)
})

Then('側邊選單排在內容上方，內容沒有被遮住', async ({ world }) => {
  await assertNavAbove(world)
})

Then('首頁的總學習時數與總跟讀句數顯示在計數器窗裡', async ({ world }) => {
  await assertTotalsInCounter(world)
})

Then('首頁的學習時間與詞彙量卡片頂端都有標籤條紋', async ({ world }) => {
  await assertCardStripes(world)
})

Then('首頁的學習時間與詞彙量卡片沒有重複顯示語言名稱', async ({ world }) => {
  await assertCardsWithoutLanguageName(world)
})

Then(
  '網站的標題、標籤、按鈕與數字以打字機字顯示，內文以黑體顯示',
  async ({ world }) => {
    await assertSiteFonts(world)
  },
)
