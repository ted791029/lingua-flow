import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertPluginSettingsFit,
  assertPluginSettingsTexts,
  assertSubtitleBeforeTexts,
} from '../../../drivers/modules/介面語言/PluginInterfaceDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then('插件設定顯示下列文字：', async ({ world }, dataTable: DataTable) => {
  await assertPluginSettingsTexts(world, dataTable.hashes())
})

Then('插件設定的文字以 {string} 完整顯示', async ({ world }, 語言: string) => {
  await assertPluginSettingsFit(world, 語言)
})

Then(
  '插件字幕在介面文字取得之前就顯示下列內容：',
  async ({ world }, dataTable: DataTable) => {
    const [row] = dataTable.hashes()
    await assertSubtitleBeforeTexts(
      world,
      row?.['原文'] ?? '',
      row?.['翻譯'] ?? '',
    )
  },
)
