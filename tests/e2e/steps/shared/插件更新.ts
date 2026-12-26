import { createBdd } from 'playwright-bdd'
import { updateExtension } from '../../drivers/shared/PluginUpdateDriver'
import { test } from '../fixtures'

const { Step } = createBdd(test)

Step('更新插件', async ({ world }) => {
  await updateExtension(world)
})
