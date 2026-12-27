import { expect } from '@playwright/test'
import { createBdd } from 'playwright-bdd'
import {
  assertDeleteExplains,
  cancelDelete,
  confirmDelete,
  startDelete,
} from '../../../drivers/modules/單字庫/VocabularyDeleteDriver'
import { api } from '../../../drivers/shared/ApiClient'
import { entryOf } from '../../../drivers/shared/entries'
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

Step('在另一個瀏覽器刪除 {string}', async ({}, 文字: string) => {
  const { id } = await entryOf(文字)
  const result = await api.delete(`/api/vocabulary/${id}`)
  expect(result.status).toBe(204)
})

Step(
  '刪除的確認說明複習進度會一併刪除，{string} 還在單字庫中',
  async ({ world }, 文字: string) => {
    await assertDeleteExplains(world, 文字)
  },
)
