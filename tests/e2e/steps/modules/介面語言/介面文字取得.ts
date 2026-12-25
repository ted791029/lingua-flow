import { createBdd } from 'playwright-bdd'
import {
  breakInterfaceTexts,
  delayInterfaceTexts,
  forgetInterfaceTexts,
} from '../../../drivers/modules/介面語言/InterfaceTextsFaultDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('只有介面文字無法取得', async ({ world }) => {
  await breakInterfaceTexts(world)
})

Step('介面文字要 {float} 秒才回覆', async ({ world }, 秒數: number) => {
  await delayInterfaceTexts(world, 秒數)
})

Step('插件從未取得過介面文字', async ({ world }) => {
  await forgetInterfaceTexts(world)
})
