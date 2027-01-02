import { createBdd, type DataTable } from 'playwright-bdd'
import { installVoices } from '../../../drivers/modules/發音/SpeechDriver'
import {
  assertAskClosed,
  assertAskSteps,
  assertMissingAnswer,
  assertNoVoice,
  assertNoVoiceSelection,
  assertOnlineNotice,
  assertOptions,
  assertOtherSystem,
  assertSaveFailed,
  assertSelected,
  assertSettingsOpened,
  assertStillCurrent,
  assertTried,
  assertTryStopped,
  assertVoiceLost,
  chooseVoice,
  openAsk,
  openMissing,
  pressAddVoice,
  pressTry,
  useNonWindows,
} from '../../../drivers/modules/發音/VoiceSettingsDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step(
  '在 Windows 的語音設定加裝下列語音：',
  async ({ world }, dataTable: DataTable) => {
    installVoices(
      world,
      dataTable.hashes().map((row) => ({
        name: row['名稱'] as string,
        language: row['語言'] as string,
        kind: row['種類'] as string,
      })),
    )
  },
)

Step('電腦不是 Windows', async ({ world }) => {
  await useNonWindows(world)
})

Step('在網站的設定選擇語音 {string}', async ({ world }, 語音: string) => {
  await chooseVoice(world, 語音)
})

Step('按下試聽', async ({ world }) => {
  await pressTry(world)
})

Step('點開新增語音的提問', async ({ world }) => {
  await openAsk(world)
})

Step('按下新增語音', async ({ world }) => {
  await pressAddVoice(world)
})

Step('點開裝好後找不到語音的問答', async ({ world }) => {
  await openMissing(world)
})

Then(
  '以語音 {string} 試聽一段 {string}',
  async ({ world }, 語音: string, 語言: string) => {
    await assertTried(world, 語音, 語言)
  },
)

Then('已停止試聽', async ({ world }) => {
  await assertTryStopped(world)
})

Then('選擇的語音是 {string}', async ({ world }, 語音: string) => {
  await assertSelected(world, 語音)
})

Then('可以選擇的語音依序為 {string}', async ({ world }, 語音列表: string) => {
  await assertOptions(world, 語音列表.split('、'))
})

Then('目前的語音仍是 {string}', async ({ world }, 語音: string) => {
  await assertStillCurrent(world, 語音)
})

Then('設定頁提示 {string}，並可以重試', async ({ world }, 提示: string) => {
  await assertSaveFailed(world, 提示)
})

Then(
  '設定頁說明找不到語音 {string}，先改用自動',
  async ({ world }, 語音: string) => {
    await assertVoiceLost(world, 語音)
  },
)

Then('設定頁說明選的語音需要網路，以及會傳出的內容', async ({ world }) => {
  await assertOnlineNotice(world)
})

Then('設定頁說明沒有 {string} 的語音', async ({ world }, 語言: string) => {
  await assertNoVoice(world, 語言)
})

Then('新增語音的提問是收合的', async ({ world }) => {
  await assertAskClosed(world)
})

Then(
  '新增語音的提問已經展開，步驟依序為 {string}',
  async ({ world }, 步驟列表: string) => {
    await assertAskSteps(world, 步驟列表.split('、'))
  },
)

Then(
  '新增語音的提問只說明在系統的語音設定中加裝，沒有新增語音的按鈕與步驟',
  async ({ world }) => {
    await assertOtherSystem(world)
  },
)

Then('打開 Windows 的語音設定', async ({ world }) => {
  await assertSettingsOpened(world)
})

Then('設定頁說明裝好後找不到語音時要重新開啟瀏覽器', async ({ world }) => {
  await assertMissingAnswer(world)
})

Then('設定頁沒有選擇語音的選單，並提示先選擇學習語言', async ({ world }) => {
  await assertNoVoiceSelection(world)
})
