import { createBdd } from 'playwright-bdd'
import {
  clearDictionary,
  runImport,
} from '../../../drivers/modules/服務/DictionaryImportDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('辭典尚未匯入', async ({ world }) => {
  await clearDictionary(world)
})

Step('執行辭典匯入指令', async ({ world }) => {
  await runImport(world, false)
})

Step('以更新過的辭典檔執行辭典匯入指令', async ({ world }) => {
  await runImport(world, true)
})
