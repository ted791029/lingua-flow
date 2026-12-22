import { createBdd } from 'playwright-bdd'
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
  await assertPlaysFromStart(world, 句子)
})

Then('影片因跟讀停在句子 {string}', async ({ world }, 句子: string) => {
  await assertStoppedAt(world, 句子)
})
