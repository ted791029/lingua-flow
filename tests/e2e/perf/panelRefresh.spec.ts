import type { Page } from '@playwright/test'
import { clickWord } from '../drivers/modules/查詢解釋/PanelDriver'
import { api } from '../drivers/shared/ApiClient'
import {
  configurePluginSpeech,
  pluginSpeechRecords,
} from '../drivers/shared/PluginControl'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import type { World } from '../drivers/shared/World'
import { control } from '../support/control'
import { extensionWorker } from '../drivers/shared/ExtensionWorker'
import { expect, report, startFrom, test } from './support'

// 20261230-233556/NFR-004、SC-004：語音的選擇只採用最後一次取得的結果、視窗取得焦點時重新取得、標音取得失敗後再取一次（R-02、R-03）

const HOLD_MS = 2_000
const VOICES = ['甲', '乙', '丙'].map((name, index) => ({
  name,
  voiceURI: `perf-voice-${index}`,
  lang: 'en-US',
  local: true,
  isDefault: false,
}))

test.afterEach(async () => {
  await control.setDictionaryFault(false)
})

/** 網站（另一個視窗）改選英文的語音。 */
async function choose(index: number): Promise<void> {
  const { voiceURI, name } = VOICES[index]
  const result = await api.put('/api/settings/voice', {
    language: 'en',
    voice: { id: voiceURI, name },
  })
  expect(result.status).toBe(200)
}

/** 分頁一直看得到，只有視窗重新取得焦點；回傳時服務已收到取得設定的請求。 */
async function focusWindow(page: Page): Promise<void> {
  await control.clearRelayRequests()
  expect(await page.evaluate(() => document.visibilityState)).toBe('visible')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect
    .poll(async () =>
      (await control.relayRequests()).some(
        (request) => request.path === '/api/settings',
      ),
    )
    .toBe(true)
}

async function spokenVoice(page: Page): Promise<string | undefined> {
  const count = (await pluginSpeechRecords(page)).length
  await page.getByTestId('ext-panel-speak').click()
  await expect
    .poll(async () => (await pluginSpeechRecords(page)).length)
    .toBeGreaterThan(count)
  return (await pluginSpeechRecords(page)).at(-1)?.voice?.name
}

async function openPanelWithVoices(world: World): Promise<Page> {
  const page = videoPageOf(world)
  await configurePluginSpeech(page, {
    voices: VOICES,
    durationMs: 200,
    onlineSilent: false,
    offline: false,
  })
  await clickWord(world, 'apple')
  return page
}

test('視窗重新取得焦點時取得語音的選擇，失敗時沿用', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = await openPanelWithVoices(world)

  await choose(1)
  await focusWindow(page)
  await expect.poll(() => spokenVoice(page)).toBe('乙')

  await choose(2)
  await control.stopService()
  try {
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await page.waitForTimeout(1_000)
    expect(await spokenVoice(page)).toBe('乙')
  } finally {
    await control.startService()
  }
})

test('較早開始的取得較晚回來時不採用', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = await openPanelWithVoices(world)

  await choose(1)
  await control.holdNextSettingsReply(HOLD_MS)
  // 第一次取得：內容是「乙」，回覆扣住
  await focusWindow(page)
  await choose(2)
  // 第二次取得：內容是「丙」，立即回覆
  await focusWindow(page)
  await expect.poll(() => spokenVoice(page)).toBe('丙')
  await page.waitForTimeout(HOLD_MS + 500)
  const voice = await spokenVoice(page)
  report('SC-004 較早的取得較晚回來之後使用的語音', { voice: voice ?? '無' })
  expect(voice).toBe('丙')
})

async function transcriptionRequests(): Promise<number> {
  return (await control.relayRequests()).filter((request) =>
    request.path.startsWith('/api/transcription?'),
  ).length
}

/** 讓標音與辭典都取得失敗。 */
async function failBoth(world: World): Promise<void> {
  world.transcriptionFault = true
  await control.setTranscriptionFault(true)
  await control.setDictionaryFault(true)
}

async function recover(): Promise<void> {
  await control.setTranscriptionFault(false)
  await control.setDictionaryFault(false)
}

async function expectFailedWithoutReading(page: Page): Promise<void> {
  await expect(page.getByTestId('ext-panel-lookup-retry')).toBeVisible()
  await expect.poll(transcriptionRequests).toBeGreaterThan(0)
  await expect(page.getByTestId('ext-panel-reading')).toHaveCount(0)
}

test('按查詢失敗的「重試」時再取得標音', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await failBoth(world)
  await control.clearRelayRequests()
  await clickWord(world, 'apple')
  await expectFailedWithoutReading(page)

  await recover()
  await page.getByTestId('ext-panel-lookup-retry').click()
  await expect(page.getByTestId('ext-panel-reading').first()).toBeVisible()
})

test('已經取得過的標音，重試時不再取', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await control.setDictionaryFault(true)
  await clickWord(world, 'apple')
  await expect(page.getByTestId('ext-panel-reading').first()).toBeVisible()
  await expect(page.getByTestId('ext-panel-lookup-retry')).toBeVisible()

  await control.setDictionaryFault(false)
  await control.clearRelayRequests()
  await page.getByTestId('ext-panel-lookup-retry').click()
  await expect(page.getByTestId('ext-panel-dictionary').first()).toBeVisible()
  expect(await transcriptionRequests()).toBe(0)
  await expect(page.getByTestId('ext-panel-reading').first()).toBeVisible()
})

test('設定取得後重新查詢時再取得標音', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  // 插件從未取得過設定：清掉設定的快取（插件開關要留著），服務停著重新載入影片頁
  const worker = await extensionWorker(world.browser.context)
  await control.stopService()
  try {
    await worker.evaluate(async () => {
      const { chrome } = globalThis as unknown as {
        chrome: {
          storage: { local: { remove(key: string): Promise<void> } }
        }
      }
      await chrome.storage.local.remove('settings-cache')
    })
    await page.reload()
    await expect(page.getByTestId('ext-subtitle-word').first()).toBeVisible()
    await clickWord(world, 'apple')
    await expect(page.getByTestId('ext-panel-lookup-retry')).toBeVisible()
    await expect(page.getByTestId('ext-panel-reading')).toHaveCount(0)
  } finally {
    await control.startService()
  }
  // 從未取得過設定時，「重試」是重新取得設定，取得後再查詢
  await page.getByTestId('ext-panel-lookup-retry').click()
  await expect(page.getByTestId('ext-panel-reading').first()).toBeVisible()
})
