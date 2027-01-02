import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertAiContextOnly,
  assertAiWithContext,
  assertButtonsReachable,
  assertMarkedQuickly,
  assertNoOutsideSelection,
  assertOpensWithin,
  assertPanelAboveSubtitle,
  assertPanelInsidePlayer,
  assertPanelNotOpen,
  assertPanelScrollable,
  assertSelectingHighlight,
  continueDragOutside,
  continueDragTo,
  moveIntoPanel,
  moveOntoWord,
  moveToEmptySpotOfSubtitle,
  moveUpIntoPanel,
  pressOnWord,
  releaseMouse,
  requestAiWithoutWaiting,
  setAiDelay,
  setViewportWidth,
  waitSeconds,
} from '../../../drivers/modules/查詢解釋/HoverDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('滑鼠移到單字 {string} 上', async ({ world }, 文字: string) => {
  await moveOntoWord(world, 文字)
})

Step('滑鼠移到插件字幕沒有單字的地方', async ({ world }) => {
  await moveToEmptySpotOfSubtitle(world)
})

Step('滑鼠移進解釋面板', async ({ world }) => {
  await moveIntoPanel(world)
})

Step('滑鼠從 {string} 往上移進解釋面板', async ({ world }, 文字: string) => {
  await moveUpIntoPanel(world, 文字)
})

Step(
  '按住滑鼠左鍵從 {string} 拖曳到 {string}',
  async ({ world }, 起點: string, 終點: string) => {
    await pressOnWord(world, 起點, 終點)
  },
)

Step('繼續拖曳到 {string}', async ({ world }, 文字: string) => {
  await continueDragTo(world, 文字)
})

Step('繼續拖曳到字幕框外', async ({ world }) => {
  await continueDragOutside(world)
})

Step('放開滑鼠左鍵', async ({ world }) => {
  await releaseMouse(world)
})

Step('等待 {float} 秒', async ({ world }, 秒數: number) => {
  await waitSeconds(world, 秒數)
})

Step('AI 解釋要 {float} 秒才回來', async ({ world }, 秒數: number) => {
  await setAiDelay(world, 秒數)
})

Step('請 AI 解釋，不等解釋回來', async ({ world }) => {
  await requestAiWithoutWaiting(world)
})

Step('播放器寬 {int} 像素', async ({ world }, 寬度: number) => {
  await setViewportWidth(world, 寬度)
})

Then('解釋面板尚未開啟', async ({ world }) => {
  await assertPanelNotOpen(world)
})

Then('頁面上字幕以外的文字沒有被選取', async ({ world }) => {
  await assertNoOutsideSelection(world)
})

Then('插件字幕以選取中的底色標示 {string}', async ({ world }, 文字: string) => {
  await assertSelectingHighlight(world, 文字)
})

Then(
  '插件字幕在滑鼠經過 {string} 後 {int} 毫秒內標示它',
  async ({ world }, 文字: string, 毫秒: number) => {
    await assertMarkedQuickly(world, 文字, 毫秒)
  },
)

Then(
  '解釋面板在滑鼠停在 {string} 上後 {int} 毫秒內開啟',
  async ({ world }, 文字: string, 毫秒: number) => {
    await assertOpensWithin(world, 文字, 毫秒)
  },
)

Then(
  '解釋面板出現在插件字幕框的上方，左右對齊 {string}',
  async ({ world }, 文字: string) => {
    await assertPanelAboveSubtitle(world, 文字)
  },
)

Then('解釋面板完全在播放器內，並在插件字幕框的上方', async ({ world }) => {
  await assertPanelInsidePlayer(world)
})

Then(
  '解釋面板的內容放不下，在面板內捲動後可以看到全部內容',
  async ({ world }) => {
    await assertPanelScrollable(world)
  },
)

Then(
  '解釋面板的內容放不下，不必捲動就能按到 {string}',
  async ({ world }, 按鈕: string) => {
    await assertButtonsReachable(world, 按鈕)
  },
)

Then(
  '解釋面板顯示 AI 依原句與前後句寫的 {string} 解釋',
  async ({ world }, 語言: string) => {
    await assertAiWithContext(world, 語言)
  },
)

Then(
  'AI 收到的上下文只有下列字幕句：',
  async ({ world }, dataTable: DataTable) => {
    await assertAiContextOnly(
      world,
      dataTable.hashes().map((row) => row['字幕句']),
    )
  },
)
