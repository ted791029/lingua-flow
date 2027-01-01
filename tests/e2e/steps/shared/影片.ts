import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertSearchBox,
  assertViewChanged,
  assertViewUnchanged,
  closeCaptions,
  dragToSentence,
  endAd,
  playAd,
  playToMiddle,
  switchAudioTrack,
  moveMouseToPlayer,
  openCaptions,
  openVideo,
  playForMinutes,
  playToCaption,
  playToEnd,
  playToSecond,
  playToSentence,
  playToSentences,
  playToWord,
  reloadVideoPageAsUser,
  startAd,
  switchCaptionTrack,
  typeInSearchBox,
  userPausesVideo,
  userPlaysVideo,
} from '../../drivers/shared/VideoDriver'
import { assertVideoPlaybackState } from '../../drivers/modules/字幕/SubtitleDriver'
import { test } from '../fixtures'

const { Step, Then } = createBdd(test)

Step('開啟影片 {string}', async ({ world }, 影片: string) => {
  await openVideo(world, 影片)
})

Step('重新整理影片頁', async ({ world }) => {
  await reloadVideoPageAsUser(world)
})

Step('影片播放到句子 {string}', async ({ world }, 句子: string) => {
  await playToSentence(world, 句子)
})

Step('影片播放到第 {float} 秒', async ({ world }, 秒數: number) => {
  await playToSecond(world, 秒數)
})

Step('影片依序播放到下列句子：', async ({ world }, dataTable: DataTable) => {
  await playToSentences(
    world,
    dataTable.hashes().map((row) => row['句子']),
  )
})

Step('影片播放到說出單字 {string} 的時候', async ({ world }, 單字: string) => {
  await playToWord(world, 單字)
})

Step('滑鼠移到播放器上', async ({ world }) => {
  await moveMouseToPlayer(world)
})

Step('把 YouTube 字幕切換為 {string}', async ({ world }, 字幕: string) => {
  await switchCaptionTrack(world, 字幕)
})

Step('關閉 YouTube 字幕', async ({ world }) => {
  await closeCaptions(world)
})

Step('打開 YouTube 字幕', async ({ world }) => {
  await openCaptions(world)
})

Step('使用者暫停影片', async ({ world }) => {
  await userPausesVideo(world)
})

Step('使用者播放影片', async ({ world }) => {
  await userPlaysVideo(world)
})

Then('影片為 {string}', async ({ world }, 播放狀態: string) => {
  await assertVideoPlaybackState(world, 播放狀態)
})

Step('影片播放 {int} 分鐘', async ({ world }, 分鐘: number) => {
  await playForMinutes(world, 分鐘)
})

Step('影片播放到句子 {string} 的中間', async ({ world }, 句子: string) => {
  await playToMiddle(world, 句子)
})

Step('把進度條拖到句子 {string} 的開頭', async ({ world }, 句子: string) => {
  await dragToSentence(world, 句子)
})

Step('把影片的音軌切換為 {string}', async ({ world }, 語言: string) => {
  await switchAudioTrack(world, 語言)
})

Step('影片播放到字幕 {string}', async ({ world }, 字幕內容: string) => {
  await playToCaption(world, 字幕內容)
})

Step('影片播放到結束', async ({ world }) => {
  await playToEnd(world)
})

Step('影片開始播放廣告', async ({ world }) => {
  await startAd(world)
})

Step('在 YouTube 的搜尋框輸入 {string}', async ({ world }, 文字: string) => {
  await typeInSearchBox(world, 文字)
})

Step('影片播放廣告 {float} 秒', async ({ world }, 秒數: number) => {
  await playAd(world, 秒數)
})

Step('廣告結束', async ({ world }) => {
  await endAd(world)
})

Then('YouTube 的搜尋框顯示 {string}', async ({ world }, 文字: string) => {
  await assertSearchBox(world, 文字)
})

Then('影片的視角有改變', async ({ world }) => {
  await assertViewChanged(world)
})

Then('影片的視角沒有改變', async ({ world }) => {
  await assertViewUnchanged(world)
})
