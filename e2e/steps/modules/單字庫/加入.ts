import { createBdd } from 'playwright-bdd'
import {
  addToVocabulary,
  assertCannotAdd,
  assertSaveTranslation,
  assertSaveTranslationNotEditable,
  assertVocabularyStatus,
  readdToVocabulary,
  toggleStatus,
} from '../../../drivers/modules/單字庫/VocabularyPanelDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('以 {string} 加入單字庫', async ({ world }, 狀態: string) => {
  await addToVocabulary(world, 狀態)
})

Step('切換狀態為 {string}', async ({ world }, 狀態: string) => {
  await toggleStatus(world, 狀態)
})

Step('以 {string} 再次加入', async ({ world }, 狀態: string) => {
  await readdToVocabulary(world, 狀態)
})

Then('解釋面板顯示單字庫中的狀態 {string}', async ({ world }, 狀態: string) => {
  await assertVocabularyStatus(world, 狀態)
})

Then(
  '解釋面板不能加入單字庫，並說明 {string}',
  async ({ world }, 原因: string) => {
    await assertCannotAdd(world, 原因)
  },
)

Then(
  '解釋面板在加入的操作旁顯示將存的翻譯 {string}',
  async ({ world }, 翻譯: string) => {
    await assertSaveTranslation(world, 翻譯)
  },
)

Then('解釋面板不能修改將存的翻譯', async ({ world }) => {
  await assertSaveTranslationNotEditable(world)
})
