import { createBdd } from 'playwright-bdd'
import { assertSwitchedToStart } from '../../../drivers/modules/字幕/QuickSwitchDriver'
import {
  assertPlaysFromStart,
  assertStoppedAt,
  playThroughSentence,
} from '../../../drivers/modules/跟讀/SentenceStopDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('影片播完句子 {string}', async ({ world }, 句子: string) => {
  await playThroughSentence(world, 句子)
})

Then('影片從句子 {string} 的開頭播放', async ({ world }, 句子: string) => {
  // 按過快速切換的按鍵時有切換紀錄，用較嚴格的判定
  if (world.keyBaseline === undefined) {
    await assertPlaysFromStart(world, 句子)
  } else {
    await assertSwitchedToStart(world, 句子)
  }
})

Then('影片因跟讀停在句子 {string}', async ({ world }, 句子: string) => {
  await assertStoppedAt(world, 句子)
})
