import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertAccessibleNames,
  assertActions,
  assertAnnouncement,
  assertDisabledLook,
  assertNoOriginalAndTranslation,
  assertNoShadowingBox,
  assertPrompt,
  pressAction,
  pressActionByKeyboard,
  pressActions,
  pressKey,
  type ActionRow,
} from '../../../drivers/modules/跟讀/ShadowingActionsDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('按下按鍵 {string}', async ({ world }, 按鍵: string) => {
  await pressKey(world, 按鍵)
})

Step('按下跟讀的按鈕 {string}', async ({ world }, 按鈕: string) => {
  await pressAction(world, 按鈕)
})

Step('依序按下跟讀的按鈕 {string}', async ({ world }, 按鈕列表: string) => {
  await pressActions(world, 按鈕列表)
})

Step('只用鍵盤按下跟讀的按鈕 {string}', async ({ world }, 按鈕: string) => {
  await pressActionByKeyboard(world, 按鈕)
})

Then('字幕的位置顯示提示 {string}', async ({ world }, 提示: string) => {
  await assertPrompt(world, 提示)
})

Then('跟讀的按鈕由左到右如下：', async ({ world }, dataTable: DataTable) => {
  const rows: ActionRow[] = dataTable.hashes().map((row) => ({
    按鈕: row['按鈕'] ?? '',
    按鍵: row['按鍵'] ?? '',
    狀態: row['狀態'] ?? '',
  }))
  await assertActions(world, rows)
})

Then(
  '跟讀的按鈕 {string} 以虛線框與半透明表示不能按',
  async ({ world }, 按鈕列表: string) => {
    await assertDisabledLook(world, 按鈕列表)
  },
)

Then(
  '螢幕閱讀器讀出的跟讀按鈕如下：',
  async ({ world }, dataTable: DataTable) => {
    await assertAccessibleNames(world, dataTable.hashes())
  },
)

Then('螢幕閱讀器播報 {string}', async ({ world }, 播報: string) => {
  await assertAnnouncement(world, 播報)
})

Then('畫面沒有顯示原文與翻譯', async ({ world }) => {
  await assertNoOriginalAndTranslation(world)
})

Then('畫面沒有顯示跟讀的提示、按鈕與結果', async ({ world }) => {
  await assertNoShadowingBox(world)
})
