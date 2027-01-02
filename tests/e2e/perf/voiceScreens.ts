// 走過網站的語音設定與多種標音的畫面，給版面檢查用；只用定位，和介面語言無關。
import type { Page } from '@playwright/test'
import { api } from '../drivers/shared/ApiClient'
import { entryOf } from '../drivers/shared/entries'
import { localDateTime } from '../drivers/shared/testClock'
import { gotoWebsite, openSettingsPage } from '../drivers/shared/WebsiteDriver'
import type { World } from '../drivers/shared/World'
import { BACKEND_URL } from '../support/env'
import {
  configureFakeSpeech,
  DEFAULT_SPEECH,
  type FakeVoice,
} from '../support/fakeSpeech'
import { expect } from './support'

type Check = (page: Page, screen: string) => Promise<void>

const voice = (name: string, lang: string, local: boolean): FakeVoice => ({
  name,
  voiceURI: `layout:${name}`,
  lang,
  local,
  isDefault: false,
})

/** 和實際的語音名稱一樣長，才看得出選單與說明放不放得下。 */
const LOCAL = [
  voice('Microsoft Zira - English (United States)', 'en-US', true),
  voice('Microsoft Hazel - English (United Kingdom)', 'en-GB', true),
]
const ONLINE = voice('Google UK English Female', 'en-GB', false)
const JAPANESE_ONLY = [voice('Microsoft Haruka - Japanese', 'ja-JP', true)]

async function choose(chosen: FakeVoice | null): Promise<void> {
  const result = await api.put('/api/settings/voice', {
    language: 'en',
    voice: chosen === null ? null : { id: chosen.voiceURI, name: chosen.name },
  })
  expect(result.status).toBe(200)
}

async function setVoices(
  world: World,
  voices: readonly FakeVoice[],
): Promise<void> {
  await configureFakeSpeech(world.browser.context, {
    ...DEFAULT_SPEECH,
    voices,
  })
}

async function openVoiceCard(
  world: World,
  voices: readonly FakeVoice[],
): Promise<Page> {
  await setVoices(world, voices)
  const page = await openSettingsPage(world)
  await page.reload()
  await expect(page.getByTestId('web-voice-card')).toBeVisible()
  await expect(page.getByTestId('web-voice-loading')).toHaveCount(0)
  await page.waitForLoadState('networkidle')
  return page
}

async function expand(page: Page, testId: string): Promise<void> {
  const details = page.getByTestId(testId)
  if ((await details.getAttribute('open')) === null) {
    await page.getByTestId(`${testId}-toggle`).click()
  }
  await expect(details).toHaveAttribute('open')
}

/** 設定頁的語音區塊：一般、展開的步驟與問答、儲存失敗、線上語音、找不到選的語音、沒有語音。 */
export async function walkVoiceScreens(
  world: World,
  check: Check,
): Promise<void> {
  await choose(null)
  let page = await openVoiceCard(world, LOCAL)
  await check(page, '語音設定')
  await expand(page, 'web-voice-ask')
  await expand(page, 'web-voice-missing')
  await check(page, '語音設定展開步驟與問答')

  await page.route(`${BACKEND_URL}/api/settings/voice`, (route) =>
    route.abort(),
  )
  await page.getByTestId('web-voice-select').selectOption(LOCAL[1].voiceURI!)
  await page.getByTestId('web-voice-save').click()
  await expect(page.getByTestId('web-voice-error')).toBeVisible()
  await check(page, '語音設定儲存失敗')
  await page.unroute(`${BACKEND_URL}/api/settings/voice`)

  await choose(ONLINE)
  page = await openVoiceCard(world, [...LOCAL, ONLINE])
  await expect(page.getByTestId('web-voice-online')).toBeVisible()
  await check(page, '語音設定使用線上語音')

  page = await openVoiceCard(world, LOCAL)
  await expect(page.getByTestId('web-voice-lost')).toBeVisible()
  await check(page, '語音設定找不到選的語音')

  await choose(null)
  page = await openVoiceCard(world, JAPANESE_ONLY)
  await expect(page.getByTestId('web-voice-none')).toBeVisible()
  await expand(page, 'web-voice-missing')
  await check(page, '語音設定沒有語音')

  await setVoices(world, DEFAULT_SPEECH.voices)
}

/** 有兩種念法的單字（record）：單字卡片的正面、背面與單字庫的解釋。 */
export async function walkReadingScreens(
  world: World,
  check: Check,
): Promise<void> {
  const others = ['apple', 'call it a day']
  const setStatus = async (text: string, status: string) => {
    const { id } = await entryOf(text)
    const result = await api.put(`/api/vocabulary/${id}/status`, { status })
    expect(result.status).toBe(200)
  }
  // 只剩 record 在記憶中，複習頁的卡片才會是它
  for (const text of others) {
    await setStatus(text, 'mastered')
  }
  const added = await api.post('/api/vocabulary', {
    text: 'record',
    type: 'word',
    language: 'en',
    status: 'memorizing',
    example: { original: 'She broke the world record.' },
    now: localDateTime(world.testNow),
  })
  expect(added.status).toBe(201)

  const review = await gotoWebsite(world, '/review')
  await expect(review.getByTestId('web-review-text')).toHaveText('record')
  await expect(review.getByTestId('web-review-reading')).toHaveCount(2)
  await check(review, '多種標音的卡片正面')
  await review.getByTestId('web-review-flip').click()
  await expect(review.getByTestId('web-review-remembered')).toBeVisible()
  await check(review, '多種標音的卡片背面')

  const vocabulary = await gotoWebsite(world, '/vocabulary')
  await vocabulary
    .getByTestId('web-vocab-item')
    .filter({ hasText: 'record' })
    .getByTestId('web-vocab-explain')
    .click()
  await expect(vocabulary.getByTestId('web-explain-reading')).toHaveCount(2)
  await vocabulary.waitForLoadState('networkidle')
  await check(vocabulary, '單字庫多種標音的解釋')

  const { id } = await entryOf('record')
  expect((await api.delete(`/api/vocabulary/${id}`)).status).toBe(204)
  for (const text of others) {
    await setStatus(text, 'memorizing')
  }
}
