import { createBdd } from 'playwright-bdd'
import { setPlaybackRate } from '../../drivers/shared/PlaybackRateDriver'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step(
  '把 YouTube 的播放速度改為 {float} 倍',
  async ({ world }, 倍數: number) => {
    await setPlaybackRate(world, 倍數)
  },
)
