import { test as base } from 'playwright-bdd'
import { restoreDictionary } from '../drivers/modules/服務/DictionaryImportDriver'
import { World } from '../drivers/shared/World'
import { captureUi, capturedStateOf } from '../support/uiCapture'

/** 每個情境一個 World；情境通過且停在原型的某個狀態時先量測畫面，再關閉瀏覽器。 */
export const test = base.extend<{ world: World }>({
  world: async ({}, provide, testInfo) => {
    const world = new World()
    try {
      await provide(world)
      if (testInfo.status === 'passed' && world.nextHeard !== undefined) {
        throw new Error(
          `「下一次念的內容會辨識為」沒有用到：${world.nextHeard}`,
        )
      }
      const state = capturedStateOf(testInfo.titlePath)
      if (
        testInfo.status === 'passed' &&
        state !== undefined &&
        world.websitePage !== undefined
      ) {
        await captureUi(world.websitePage, state)
      }
    } finally {
      await world.dispose()
      await restoreDictionary(world)
    }
  },
})
