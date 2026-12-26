import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertInterferenceNote,
  assertInterferenceOptions,
  assertInterferenceSettings,
  selectInterference,
  selectInterferenceInOrder,
  writeLegacyNoiseSettings,
} from '../../../drivers/modules/聽力干擾/InterferenceDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step(
  '插件更新前的背景噪音設定如下：',
  async ({ world }, dataTable: DataTable) => {
    const [row] = dataTable.hashes()
    await writeLegacyNoiseSettings(world, {
      enabled: row['背景噪音'],
      type: row['種類'],
      volume: row['噪音音量'],
    })
  },
)

Step('把聽力干擾改為 {string}', async ({ world }, 選項: string) => {
  await selectInterference(world, 選項)
})

Step('依序把聽力干擾改為 {string}', async ({ world }, 選項列表: string) => {
  await selectInterferenceInOrder(world, 選項列表.split('、'))
})

Then(
  '插件設定顯示下列聽力干擾設定：',
  async ({ world }, dataTable: DataTable) => {
    const [row] = dataTable.hashes()
    await assertInterferenceSettings(world, {
      interference: row['聽力干擾'],
      blurLevel: row['模糊程度'],
      volume: row['噪音音量'],
    })
  },
)

Then('聽力干擾的選單依序提供 {string}', async ({ world }, 選項列表: string) => {
  await assertInterferenceOptions(world, 選項列表.split('、'))
})

Then('插件設定在聽力干擾下方說明 {string}', async ({ world }, 說明: string) => {
  await assertInterferenceNote(world, 說明)
})
