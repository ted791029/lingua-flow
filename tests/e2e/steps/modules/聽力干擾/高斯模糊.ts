import { createBdd } from 'playwright-bdd'
import {
  assertBlurChanged,
  assertVideoInaudible,
  assertVideoQuieter,
  assertVideoSound,
  breakVideoBlur,
  dragBlurLevel,
  dragBlurLevelToEnd,
  restoreVideoBlur,
  retryVideoBlur,
} from '../../../drivers/modules/聽力干擾/VideoSoundDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('無法使用高斯模糊', async ({ world }) => {
  await breakVideoBlur(world)
})

Step('高斯模糊恢復可以使用', async ({ world }) => {
  await restoreVideoBlur(world)
})

Step('重試高斯模糊', async ({ world }) => {
  await retryVideoBlur(world)
})

Step('把模糊程度調到 {int}%', async ({ world }, 百分比: number) => {
  await dragBlurLevel(world, 百分比)
})

Step('把模糊程度往右拖到底', async ({ world }) => {
  await dragBlurLevelToEnd(world, 'right')
})

Step('把模糊程度往左拖到底', async ({ world }) => {
  await dragBlurLevelToEnd(world, 'left')
})

Then('影片的聲音比調整前更模糊', async ({ world }) => {
  await assertBlurChanged(world, 'stronger')
})

Then('影片的聲音比調整前清楚', async ({ world }) => {
  await assertBlurChanged(world, 'weaker')
})

Then('影片的聲音為 {string}', async ({ world }, 聲音: string) => {
  await assertVideoSound(world, 聲音)
})

Then('影片的聲音變小', async ({ world }) => {
  await assertVideoQuieter(world)
})

Then('聽不到影片的聲音', async ({ world }) => {
  await assertVideoInaudible(world)
})
