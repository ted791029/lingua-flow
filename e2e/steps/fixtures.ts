import { test as base } from 'playwright-bdd'
import { World } from '../drivers/shared/World'

/** 每個情境一個 World；情境結束時關閉瀏覽器。 */
export const test = base.extend<{ world: World }>({
  world: async ({}, provide) => {
    const world = new World()
    try {
      await provide(world)
    } finally {
      await world.dispose()
    }
  },
})
