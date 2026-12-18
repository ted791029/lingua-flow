import { createBdd } from 'playwright-bdd'
import { assertNotice } from '../../../drivers/modules/字幕/SubtitleDriver'
import {
  assertSwitch,
  assertSwitchInNewTab,
  turnOff,
  turnOn,
} from '../../../drivers/modules/字幕/SwitchDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('打開插件開關', async ({ world }) => {
  await turnOn(world)
})

Step('關閉插件開關', async ({ world }) => {
  await turnOff(world)
})

Then('插件開關為 {string}', async ({ world }, 開關狀態: string) => {
  if (開關狀態 !== '開啟' && 開關狀態 !== '關閉') {
    throw new Error(`不認識的開關狀態：${開關狀態}`)
  }
  const expected = 開關狀態 === '開啟'
  await assertSwitch(world, expected)
  await assertSwitchInNewTab(world, expected)
})

Then('畫面提示 {string}', async ({ world }, 提示: string) => {
  await assertNotice(world, 提示)
})
