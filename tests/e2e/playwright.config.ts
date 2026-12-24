import { homedir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'
import { workerCount } from './support/workers'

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
  // 每個 worker 有自己的 schema、後端與假服務（support/env.ts），Example 之間可以同時執行
  workers: workerCount(),
  fullyParallel: true,
  retries: 0,
  timeout: 60_000,
  use: {
    // 單一動作（click、fill、focus 等）的預設逾時，與 Driver 的 UI_TIMEOUT_MS 一致；
    // 沒設時預設不限時，元素不存在會一路等到 60 秒的單一測試逾時才失敗
    actionTimeout: 8_000,
  },
  globalSetup: './support/globalSetup.ts',
  globalTeardown: './support/globalTeardown.ts',
  reporter: [['list']],
})
