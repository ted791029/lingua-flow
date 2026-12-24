import { homedir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

// 效能量測與驗收 feature 共用同一組全域設定（後端、假 Claude、轉送器、插件測試版），但不產生 BDD 測試
process.env.PLAYWRIGHT_BROWSERS_PATH = join(
  process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'),
  'ms-playwright',
)

export default defineConfig({
  testDir: './perf',
  // 量測時間，同時執行會互相影響結果
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 180_000,
  globalSetup: './support/globalSetup.ts',
  globalTeardown: './support/globalTeardown.ts',
  reporter: [['list']],
})
