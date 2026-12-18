import { createBdd } from 'playwright-bdd'
import {
  hoverOnSubtitleForMinutes,
  moveAwayFromSubtitle,
  moveOntoSubtitle,
} from '../../../drivers/modules/字幕/MouseDriver'
import { test } from '../../fixtures'

const { Step } = createBdd(test)

Step('滑鼠移到插件字幕上', async ({ world }) => {
  await moveOntoSubtitle(world)
})

Step('滑鼠移開插件字幕', async ({ world }) => {
  await moveAwayFromSubtitle(world)
})

Step('滑鼠移到插件字幕與解釋面板以外', async ({ world }) => {
  await moveAwayFromSubtitle(world)
})

Step('滑鼠停在插件字幕上 {int} 分鐘', async ({ world }, 分鐘: number) => {
  await hoverOnSubtitleForMinutes(world, 分鐘)
})
