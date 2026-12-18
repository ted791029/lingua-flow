import { homedir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

// R-17：使用 %LOCALAPPDATA%\ms-playwright 的內建 Chromium（能載入插件的完整版）
process.env.PLAYWRIGHT_BROWSERS_PATH = join(
  process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'),
  'ms-playwright',
)

const testDir = defineBddConfig({
  features: '../../specs/truth/features/frontend/*.feature',
  // feature 在 specs/ 底下；產生檔位於 .features-gen/truth/features/frontend/
  featuresRoot: '../../specs',
  steps: ['steps/**/*.ts', 'support/**/*.ts'],
  // 還沒有 step definition 的 Example 執行時失敗（紅燈），不讓整個產生階段失敗
  missingSteps: 'fail-on-run',
})

export default defineConfig({
  testDir,
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  globalSetup: './support/globalSetup.ts',
  globalTeardown: './support/globalTeardown.ts',
  reporter: [['list']],
})
