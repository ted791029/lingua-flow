import { expect } from '@playwright/test'
import { createBdd, type DataTable } from 'playwright-bdd'
import {
  addFromAnotherBrowser,
  addToVocabulary,
  assertAddAreaButtons,
  assertCannotAdd,
  assertCurrentStatusButton,
  assertDailyPace,
  assertNoDailyPace,
  assertSaveTranslation,
  assertSaveTranslationNotEditable,
  assertVocabularyStatus,
  pressStatusButton,
  toggleStatus,
} from '../../../drivers/modules/單字庫/VocabularyPanelDriver'
import { api } from '../../../drivers/shared/ApiClient'
import { addEntries, entryOf } from '../../../drivers/shared/entries'
import { languageTag } from '../../../drivers/shared/languages'
import { localDateTime } from '../../../drivers/shared/testClock'
import { withoutSpeakerMarks } from '../../../drivers/shared/speakerMarks'
import { statusValue } from '../../../drivers/modules/單字庫/VocabularyPanelDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('以 {string} 加入單字庫', async ({ world }, 狀態: string) => {
  await addToVocabulary(world, 狀態)
})

Step('切換狀態為 {string}', async ({ world }, 狀態: string) => {
  await toggleStatus(world, 狀態)
})

Step('在解釋面板按下 {string}', async ({ world }, 狀態: string) => {
  await pressStatusButton(world, 狀態)
})

Step(
  '在另一個瀏覽器以 {string} 把 {string} 加入單字庫',
  async ({ world }, 狀態: string, 文字: string) => {
    await addFromAnotherBrowser(world, 狀態, 文字)
  },
)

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

Then(
  '解釋面板的加入區只有 {string} 兩個按鈕',
  async ({ world }, 按鈕: string) => {
    await assertAddAreaButtons(world, 按鈕)
  },
)

Then(
  '解釋面板的 {string} 標示為目前的狀態且不能按',
  async ({ world }, 狀態: string) => {
    await assertCurrentStatusButton(world, 狀態)
  },
)

Step('單字庫另有下列項目：', async ({ world }, dataTable: DataTable) => {
  const rows: Array<Parameters<typeof addEntries>[0][number]> = []
  for (const row of dataTable.hashes()) {
    const last = rows.at(-1)
    if ((row['原文'] ?? '') === '' && last !== undefined) {
      last.examples.push(row['例句'] ?? '')
      continue
    }
    rows.push({
      language: languageTag(row['語言'] ?? ''),
      text: row['原文'] ?? '',
      translation: row['翻譯'] ?? '',
      status: statusValue(row['狀態'] ?? ''),
      examples: [row['例句'] ?? ''],
    })
  }
  for (const { text, examples } of rows) {
    if (examples.some((e) => withoutSpeakerMarks(e) !== e)) {
      world.storedWithSpeakerMarks.add(text)
    }
  }
  await addEntries(rows, localDateTime(world.testNow))
})

Step(
  '在另一個瀏覽器把 {string} 改成 {string}',
  async ({}, 文字: string, 狀態: string) => {
    const { id } = await entryOf(文字)
    const result = await api.put(`/api/vocabulary/${id}/status`, {
      status: statusValue(狀態),
    })
    expect(result.status).toBe(200)
  },
)

Then('解釋面板提醒 {string}', async ({ world }, 提醒: string) => {
  await assertDailyPace(world, 提醒)
})

Then('解釋面板沒有顯示加入個數的提醒', async ({ world }) => {
  await assertNoDailyPace(world)
})
