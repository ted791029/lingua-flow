import { createBdd } from 'playwright-bdd'
import {
  closeCaptions,
  moveMouseToPlayer,
  openCaptions,
  openVideo,
  playForMinutes,
  playToSentence,
  playToWord,
  reloadVideoPage,
  switchCaptionTrack,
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
  await reloadVideoPage(world)
})

Step('影片播放到句子 {string}', async ({ world }, 句子: string) => {
  await playToSentence(world, 句子)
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
