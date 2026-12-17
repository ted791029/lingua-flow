import { createBdd } from 'playwright-bdd'
import { editTranslation } from '../../../drivers/modules/單字庫/VocabularyPageDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step(
  '把 {string} 的翻譯改為 {string}',
  async ({ world }, 文字: string, 翻譯: string) => {
    await editTranslation(world, 文字, 翻譯)
  },
)
