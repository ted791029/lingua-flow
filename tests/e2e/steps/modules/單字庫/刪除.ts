import { createBdd } from 'playwright-bdd'
import {
  cancelDelete,
  confirmDelete,
  startDelete,
} from '../../../drivers/modules/單字庫/VocabularyDeleteDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('刪除單字庫項目 {string}', async ({ world }, 文字: string) => {
  await startDelete(world, 文字)
})

Step('確認刪除', async ({ world }) => {
  await confirmDelete(world)
})

Step('取消刪除', async ({ world }) => {
  await cancelDelete(world)
})
