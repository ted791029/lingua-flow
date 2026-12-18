import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertOnlyOriginalCaption,
  assertPluginCaptionOnly,
  assertSubtitleContent,
  assertTranslationLanguage,
} from '../../../drivers/modules/字幕/SubtitleDriver'
import { test } from '../../fixtures'

const { Then } = createBdd(test)

Then('畫面只顯示 YouTube 原本的字幕', async ({ world }) => {
  await assertOnlyOriginalCaption(world)
})

Then('畫面不顯示 YouTube 原本的字幕', async ({ world }) => {
  await assertPluginCaptionOnly(world)
})

Then('插件字幕顯示下列內容：', async ({ world }, dataTable: DataTable) => {
  const [row] = dataTable.hashes()
  await assertSubtitleContent(world, row['原文'], row['翻譯'])
})

Then('插件字幕的翻譯語言為 {string}', async ({ world }, 語言: string) => {
  await assertTranslationLanguage(world, 語言)
})
