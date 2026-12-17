import { createBdd } from 'playwright-bdd'
import {
  assertCannotClearLearningLanguage,
  assertLearningLanguageStillEmpty,
  assertSettingsShows,
  chooseLearningLanguage,
} from '../../../drivers/modules/設定/LearningLanguageDriver'
import { changeNativeLanguage } from '../../../drivers/modules/設定/SettingsPageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('在網站把母語改為 {string}', async ({ world }, 語言: string) => {
  await changeNativeLanguage(world, 語言)
})

Step('在網站選擇當前學習語言 {string}', async ({ world }, 語言: string) => {
  await chooseLearningLanguage(world, 語言)
})

Then('設定頁顯示 {string}', async ({ world }, 提示: string) => {
  await assertSettingsShows(world, 提示)
})

Then('設定頁仍未選擇當前學習語言', async ({ world }) => {
  await assertLearningLanguageStillEmpty(world)
})

Then('設定頁不能把當前學習語言改回沒有學習語言', async ({ world }) => {
  await assertCannotClearLearningLanguage(world)
})
