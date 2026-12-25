import { createBdd } from 'playwright-bdd'
import {
  importCompleteTranslation,
  importMalformedTranslation,
  importTranslationWithout,
  importTranslationWithoutLanguageName,
} from '../../../drivers/modules/介面語言/TranslationImportDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('匯入 {string} 的介面翻譯檔', async ({}, 語言: string) => {
  await importCompleteTranslation(語言)
})

Step(
  '匯入缺少選單文字 {string} 的 {string} 介面翻譯檔',
  async ({}, 選單文字: string, 語言: string) => {
    await importTranslationWithout(選單文字, 語言)
  },
)

Step('匯入格式錯誤的 {string} 介面翻譯檔', async ({}, 語言: string) => {
  await importMalformedTranslation(語言)
})

Step(
  '匯入 {string} 少了語言名稱位置的 {string} 介面翻譯檔',
  async ({}, 段落: string, 語言: string) => {
    await importTranslationWithoutLanguageName(段落, 語言)
  },
)
