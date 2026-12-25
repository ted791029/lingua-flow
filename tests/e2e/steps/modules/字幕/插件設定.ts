import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertControlBar,
  assertKeyHelp,
  assertNoTranslationHints,
  assertOriginalOnly,
  assertSetting,
  assertSettingsPanelClosed,
  assertSettingsPanelOpen,
  assertShadowingKeyHelp,
  clickOutsideSettings,
  openSettings,
  pressEscape,
  setSetting,
} from '../../../drivers/modules/字幕/PluginSettingsDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Then(
  '播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關、跟讀與設定按鈕，且是同一組',
  async ({ world }) => {
    await assertControlBar(world)
  },
)

Step('開啟插件的設定', async ({ world }) => {
  await openSettings(world)
})

Step('關閉插件設定的 {string}', async ({ world }, 設定項目: string) => {
  await setSetting(world, 設定項目, false)
})

Step('打開插件設定的 {string}', async ({ world }, 設定項目: string) => {
  await setSetting(world, 設定項目, true)
})

Step('關閉插件的設定', async ({ world }) => {
  await pressEscape(world)
})

Then('插件的設定面板維持開啟', async ({ world }) => {
  await assertSettingsPanelOpen(world)
})

Then('插件設定列出下列按鍵說明：', async ({ world }, dataTable: DataTable) => {
  await assertKeyHelp(
    world,
    dataTable.hashes().map((row) => ({ key: row['按鍵'], name: row['功能'] })),
  )
})

Then('插件設定顯示跟讀的按鍵說明 {string}', async ({ world }, 說明: string) => {
  await assertShadowingKeyHelp(world, 說明)
})

Step('點設定面板以外的地方', async ({ world }) => {
  await clickOutsideSettings(world)
})

Then(
  '插件設定的 {string} 為 {string}',
  async ({ world }, 設定項目: string, 開關狀態: string) => {
    await assertSetting(world, 設定項目, 開關狀態)
  },
)

Then('插件的設定面板已關閉', async ({ world }) => {
  await assertSettingsPanelClosed(world)
})

Then('插件字幕只顯示原文 {string}', async ({ world }, 句子: string) => {
  await assertOriginalOnly(world, 句子)
})

Then('插件字幕沒有翻譯相關的提示', async ({ world }) => {
  await assertNoTranslationHints(world)
})
