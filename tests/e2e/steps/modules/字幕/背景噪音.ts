import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertAudible,
  assertHalfLoudness,
  assertLouder,
  assertNoExternalRequests,
  assertNoNoiseError,
  assertNoiseError,
  assertOnlyAudible,
  assertSameLoudness,
  assertSettingsValues,
  assertSilent,
  assertVideoVolumeUnchanged,
  breakNoiseLoading,
  clickBlank,
  dragNoiseVolume,
  dragNoiseVolumeToEnd,
  endAd,
  endBuffering,
  openVideoUntouched,
  restoreNoiseLoading,
  retryNoise,
  selectNoiseType,
  setYoutubeMuted,
  setYoutubeVolume,
  startBuffering,
} from '../../../drivers/modules/字幕/NoiseDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('背景噪音無法播放', async ({ world }) => {
  await breakNoiseLoading(world)
})

Step('背景噪音恢復可以播放', async ({ world }) => {
  await restoreNoiseLoading(world)
})

Step('重試播放背景噪音', async ({ world }) => {
  await retryNoise(world)
})

Step('把背景噪音的種類改為 {string}', async ({ world }, 種類: string) => {
  await selectNoiseType(world, 種類)
})

Step('把噪音音量調到 {int}%', async ({ world }, 百分比: number) => {
  await dragNoiseVolume(world, 百分比)
})

Step('把噪音音量往右拖到底', async ({ world }) => {
  await dragNoiseVolumeToEnd(world, 'right')
})

Step('把噪音音量往左拖到底', async ({ world }) => {
  await dragNoiseVolumeToEnd(world, 'left')
})

Step('把 YouTube 音量調到 {int}%', async ({ world }, 百分比: number) => {
  await setYoutubeVolume(world, 百分比)
})

Step('把 YouTube 靜音', async ({ world }) => {
  await setYoutubeMuted(world, true)
})

Step('取消 YouTube 靜音', async ({ world }) => {
  await setYoutubeMuted(world, false)
})

Step('影片開始緩衝', async ({ world }) => {
  await startBuffering(world)
})

Step('影片結束緩衝', async ({ world }) => {
  await endBuffering(world)
})

Step('影片結束播放廣告', async ({ world }) => {
  await endAd(world)
})

Step('點頁面的空白處', async ({ world }) => {
  await clickBlank(world)
})

Step('開啟影片 {string}，不操作頁面', async ({ world }, 影片: string) => {
  await openVideoUntouched(world, 影片)
})

Step('重新開啟瀏覽器，操作頁面之前不准發出聲音', async ({ world }) => {
  await world.relaunch({ requireUserGesture: true })
})

Then('聽得到背景噪音 {string}', async ({ world }, 種類: string) => {
  await assertAudible(world, 種類)
})

Then('只聽得到背景噪音 {string}', async ({ world }, 種類: string) => {
  await assertOnlyAudible(world, 種類)
})

Then('聽不到背景噪音', async ({ world }) => {
  await assertSilent(world)
})

Then('背景噪音變大', async ({ world }) => {
  await assertLouder(world)
})

Then('背景噪音和更換種類前差不多大', async ({ world }) => {
  await assertSameLoudness(world)
})

Then('背景噪音的大小變為原本的一半', async ({ world }) => {
  await assertHalfLoudness(world)
})

Then('影片本身的音量不變', async ({ world }) => {
  await assertVideoVolumeUnchanged(world)
})

Then('播放背景噪音的期間沒有連線到外部網站', async ({ world }) => {
  await assertNoExternalRequests(world)
})

Then(
  '插件設定顯示下列背景噪音設定：',
  async ({ world }, dataTable: DataTable) => {
    const [row] = dataTable.hashes()
    await assertSettingsValues(world, {
      on: row['背景噪音'],
      type: row['種類'],
      volume: row['噪音音量'],
    })
  },
)

Then('插件設定的噪音音量為 {int}%', async ({ world }, 百分比: number) => {
  await assertSettingsValues(world, { volume: `${百分比}%` })
})

Then('插件設定顯示 {string} 與重試的操作', async ({ world }, 提示: string) => {
  await assertNoiseError(world, 提示)
})

Then('插件設定沒有顯示 {string}', async ({ world }, 提示: string) => {
  await assertNoNoiseError(world, 提示)
})
