import { createBdd } from 'playwright-bdd'
import {
  allowMicrophone,
  assertNoRecording,
  assertNothingLeaked,
  assertNotice,
  assertPermissionRequested,
  assertRecordingTime,
  assertSelfCheckReason,
  denyMicrophone,
  disconnectSpeech,
  reconnectSpeech,
  speak,
  unplugMicrophone,
} from '../../../drivers/modules/跟讀/RecordingDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('在瀏覽器允許使用麥克風', async ({ world }) => {
  await allowMicrophone(world)
})

Step('在瀏覽器拒絕使用麥克風', async ({ world }) => {
  await denyMicrophone(world)
})

Step('拔掉麥克風', async ({ world }) => {
  await unplugMicrophone(world)
})

Step('下一次念的內容會辨識為 {string}', async ({ world }, 文字: string) => {
  world.nextHeard = 文字
})

Step('念出 {string}', async ({ world }, 內容: string) => {
  await speak(world, 內容)
})

Step('語音辨識服務連線中斷', async ({ world }) => {
  await disconnectSpeech(world)
})

Step('語音辨識服務恢復連線', async ({ world }) => {
  await reconnectSpeech(world)
})

Then(
  'LinguaFlow 服務收到的內容沒有錄音與辨識到的文字，跟讀紀錄只有 {int} 筆',
  async ({ world }, 筆數: number) => {
    await assertNothingLeaked(world, 筆數)
  },
)

Then('瀏覽器要求麥克風權限', async ({ world }) => {
  await assertPermissionRequested(world)
})

Then(
  '影片畫面的右下角顯示紅點與錄音時間 {string}',
  async ({ world }, 時間: string) => {
    await assertRecordingTime(world, 時間)
  },
)

Then('畫面沒有顯示紅點與錄音時間', async ({ world }) => {
  await assertNoRecording(world)
})

Then(
  '畫面說明改成自己核對的原因是 {string}',
  async ({ world }, 原因: string) => {
    await assertSelfCheckReason(world, 原因)
  },
)

Then('畫面顯示 {string}', async ({ world }, 提示: string) => {
  await assertNotice(world, 提示)
})
