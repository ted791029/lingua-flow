import { createBdd } from 'playwright-bdd'
import {
  assertStatsNoLearning,
  assertVocabularyNoLearning,
  goToSettingsFromPrompt,
} from '../../../drivers/modules/設定/NoLearningLanguageDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('從 {string} 的提示前往設定', async ({ world }, 提示: string) => {
  await goToSettingsFromPrompt(world, 提示)
})

Then(
  '單字庫顯示 {string} 與前往設定的操作',
  async ({ world }, 提示: string) => {
    await assertVocabularyNoLearning(world, 提示)
  },
)

Then(
  '統計頁的學習時間與詞彙量都顯示 {string} 與前往設定的操作',
  async ({ world }, 提示: string) => {
    await assertStatsNoLearning(world, 提示)
  },
)
