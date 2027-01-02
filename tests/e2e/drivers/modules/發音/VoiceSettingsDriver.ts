// 網站設定頁的語音區塊（frontend/dsl.md 模組「發音」能力「語音設定」、20261230-233556/UI-04）。
import { expect, type Page, type Request } from '@playwright/test'
import {
  realNow,
  speechRecords,
  type SpeechRecord,
} from '../../../support/fakeSpeech'
import { installFakeSystem } from '../../../support/fakeSystem'
import { control } from '../../../support/control'
import { twoFrames } from '../../../support/pageTiming'
import { api, type Settings } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { openSettingsPage, websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { restoreWebsiteService } from '../複習/FailureDriver'
import { textOf } from '../複習/ReviewPage'
import { videoFrames } from './SpeechDriver'

const AUTOMATIC = '自動'
const SPEAK_START_TIMEOUT_MS = 8_000

const LANGUAGE_NAMES: Readonly<Record<string, string>> = {
  en: '英文',
  ja: '日文',
  fr: '法文',
  ko: '韓文',
}
/** 第 2 步要勾選的名稱（UI-04「步驟中的語言與語音例子」）。 */
const INSTALL_NAMES: Readonly<Record<string, string>> = {
  en: '英文 (英國)',
  fr: '法文 (法國)',
  ja: '日文',
}
const STEP_KEYS = ['open', 'install', 'return']

/** 選項文字去掉地區後的語音名稱。 */
const voiceName = (option: string) => option.replace(/（[^（）]*）$/, '')

async function currentSettings(): Promise<Required<Settings>> {
  const settings = await api.settings()
  expect(Array.isArray(settings.voiceChoices), '設定附上語音的選擇').toBe(true)
  return settings as Required<Settings>
}

/** 當前學習語言選的語音；自動時沒有。 */
async function chosenVoice() {
  const { learningLanguage, voiceChoices } = await currentSettings()
  return voiceChoices.find((choice) => choice.language === learningLanguage)
    ?.voice
}

async function learningLanguageName(): Promise<{ tag: string; name: string }> {
  const tag = (await api.settings()).learningLanguage ?? ''
  const name = LANGUAGE_NAMES[tag]
  if (name === undefined) {
    throw new Error(`沒有這個學習語言的名稱：${tag}`)
  }
  return { tag, name }
}

async function waitForVoiceCard(page: Page): Promise<void> {
  for (const testId of ['web-settings-loading', 'web-voice-loading']) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
}

/** 模擬使用者回到影片頁，等插件重新取得設定。 */
async function returnToVideo(world: World): Promise<void> {
  const video = world.videoPage
  if (video === undefined || video.isClosed()) {
    return
  }
  // 插件取得設定後接著取得單字庫，收到單字庫的請求並回覆完，才算拿到新的選擇
  const syncs = async () =>
    (await control.relayRequests()).filter(
      (request) =>
        request.method === 'GET' && request.path === '/api/vocabulary/all',
    ).length
  const before = await syncs()
  await video.bringToFront()
  await video.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(syncs, { timeout: UI_TIMEOUT_MS }).toBeGreaterThan(before)
  await control.settleService()
  // 影片分頁處理完回覆
  await videoFrames(video)
}

export async function chooseVoice(world: World, option: string): Promise<void> {
  const current = await websitePageOf(world)
  const page = current.url().endsWith('/settings')
    ? current
    : await openSettingsPage(world)
  await waitForVoiceCard(page)
  world.settingsBefore = await api.settings()
  world.chosenVoiceOption = option
  await page.getByTestId('web-voice-select').selectOption({ label: option })
  // 成功或連不上服務都要等這次的請求結束，之前留下的完成訊息才不會被當成這次的
  let settled = false
  const mark = (request: Request) => {
    if (
      request.method() === 'PUT' &&
      request.url().endsWith('/api/settings/voice')
    ) {
      settled = true
    }
  }
  page.on('requestfinished', mark)
  page.on('requestfailed', mark)
  try {
    await page.getByTestId('web-voice-save').click()
    await expect.poll(() => settled, { timeout: UI_TIMEOUT_MS }).toBe(true)
  } finally {
    page.off('requestfinished', mark)
    page.off('requestfailed', mark)
  }
  await expect(page.getByTestId('web-voice-save')).not.toHaveText(
    textOf('common.saving'),
    { timeout: UI_TIMEOUT_MS },
  )
  const error = page.getByTestId('web-voice-error')
  await expect(page.getByTestId('web-settings-message').or(error)).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  if ((await error.count()) === 0) {
    await returnToVideo(world)
  }
}

export async function pressTry(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const count = (await speechRecords(page)).length
  world.speakMark = { count, clickedAt: await realNow(page) }
  await page.getByTestId('web-voice-try').click()
  await twoFrames(page)
}

export async function assertTried(
  world: World,
  voice: string,
  language: string,
): Promise<void> {
  const mark = world.speakMark
  if (mark === undefined) {
    throw new Error('斷言試聽之前沒有按過試聽')
  }
  const page = await websitePageOf(world)
  await expect
    .poll(async () => (await speechRecords(page)).at(-1)?.startedAt != null, {
      timeout: SPEAK_START_TIMEOUT_MS,
    })
    .toBe(true)
  const records = await speechRecords(page)
  const last = records.at(-1) as SpeechRecord
  const tag = languageTag(language)
  expect(records.length).toBe(mark.count + 1)
  expect(last.voice?.name).toBe(voice)
  expect(last.lang.split('-')[0]).toBe(tag)
  expect(last.text.trim()).not.toBe('')
  expect((await api.settings()).learningLanguage).toBe(tag)
}

export async function assertTryStopped(world: World): Promise<void> {
  const page = await websitePageOf(world)
  // 開始念的紀錄出現後才判斷有沒有停下
  await expect
    .poll(async () => (await speechRecords(page))[0]?.startedAt != null, {
      timeout: SPEAK_START_TIMEOUT_MS,
    })
    .toBe(true)
  await expect
    .poll(async () => (await speechRecords(page)).at(-1)?.cancelledAt != null, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(true)
  const records = await speechRecords(page)
  expect(records).toHaveLength(1)
  expect(records[0]?.startedAt).not.toBeNull()
  expect(records[0]?.endedAt).toBeNull()
  await twoFrames(page)
  expect(await speechRecords(page)).toHaveLength(1)
}

/** 點開收合的區塊；已經展開時讓測試失敗。 */
async function openDetails(world: World, testId: string): Promise<void> {
  const page = await websitePageOf(world)
  const details = page.getByTestId(testId)
  await expect(details).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(details).not.toHaveAttribute('open')
  await page.getByTestId(`${testId}-toggle`).click()
  await expect(details).toHaveAttribute('open')
}

export function openAsk(world: World): Promise<void> {
  return openDetails(world, 'web-voice-ask')
}

export function openMissing(world: World): Promise<void> {
  return openDetails(world, 'web-voice-missing')
}

interface LinkWindow {
  __externalLinks?: string[]
}

export async function pressAddVoice(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await page.evaluate(() => {
    const links: string[] = []
    ;(window as unknown as LinkWindow).__externalLinks = links
    // 只記下外部協定的連結並取消瀏覽器的預設動作，不真的開啟系統的設定
    document.addEventListener(
      'click',
      (event) => {
        const link = (event.target as Element).closest('a[href]')
        const href = link?.getAttribute('href') ?? ''
        if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^https?:/i.test(href)) {
          links.push(href)
          event.preventDefault()
        }
      },
      true,
    )
  })
  await page.getByTestId('web-voice-add').click()
  await twoFrames(page)
  world.externalLinks = await page.evaluate(
    () => (window as unknown as LinkWindow).__externalLinks ?? [],
  )
}

export async function useNonWindows(world: World): Promise<void> {
  if (world.websitePage !== undefined) {
    throw new Error('「電腦不是 Windows」要在開啟網站分頁之前')
  }
  await installFakeSystem(world.browser.context, 'macos')
}

export async function assertSelected(
  world: World,
  option: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(
    page.getByTestId('web-voice-select').locator('option:checked'),
  ).toHaveText(option, { timeout: UI_TIMEOUT_MS })
  await expectCurrent(page, option)
  const chosen = await chosenVoice()
  if (option === AUTOMATIC) {
    expect(chosen).toBeUndefined()
    return
  }
  const name = voiceName(option)
  const fake = world.speech.voices.find((voice) => voice.name === name)
  expect(chosen?.name).toBe(name)
  expect(chosen?.id).toBe(fake?.voiceURI ?? `fake-voice:${name}`)
}

async function expectCurrent(page: Page, voice: string): Promise<void> {
  await expect(page.getByTestId('web-voice-current')).toHaveText(
    voice === AUTOMATIC ? new RegExp(`^${AUTOMATIC}`) : voice,
    { timeout: UI_TIMEOUT_MS },
  )
}

export async function assertOptions(
  world: World,
  options: readonly string[],
): Promise<void> {
  const page = await websitePageOf(world)
  const list = page.getByTestId('web-voice-select').locator('option')
  await expect(list).toHaveText([...options], { timeout: UI_TIMEOUT_MS })
  await page.reload()
  await expect(list).toHaveText([...options], { timeout: UI_TIMEOUT_MS })
}

export async function assertStillCurrent(
  world: World,
  voice: string,
): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-voice-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expectCurrent(page, voice)
  const before = world.settingsBefore
  expect(Array.isArray(before?.voiceChoices), '送出前的語音選擇').toBe(true)
  expect((await currentSettings()).voiceChoices).toEqual(before?.voiceChoices)
}

export async function assertSaveFailed(
  world: World,
  title: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const option = world.chosenVoiceOption
  if (option === undefined) {
    throw new Error('斷言儲存失敗之前沒有選擇過語音')
  }
  const error = page.getByTestId('web-voice-error')
  await expect(error).toHaveText(title, { timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('web-voice-error-detail')).toHaveText(
    textOf('common.error.unreachable'),
  )
  const retry = page.getByTestId('web-voice-retry')
  await expect(retry).toBeVisible()
  await expect(retry).toBeEnabled()
  await expect(
    page.getByTestId('web-voice-select').locator('option:checked'),
  ).toHaveText(option)
  // 再讀確認：恢復連線後重試會保存剛才選的語音
  await restoreWebsiteService(world)
  await retry.click()
  await expect(error).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
  await expect
    .poll(async () => (await chosenVoice())?.name, { timeout: UI_TIMEOUT_MS })
    .toBe(voiceName(option))
}

export async function assertVoiceLost(
  world: World,
  voice: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const lost = page.getByTestId('web-voice-lost')
  await expect(lost).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(lost).toHaveText(
    textOf('website.settings.voice.lost', { voice }),
  )
  await expect(
    page.getByTestId('web-voice-select').locator('option:checked'),
  ).toHaveText(AUTOMATIC)
  expect((await chosenVoice())?.name).toBe(voice)
}

export async function assertOnlineNotice(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const notice = page.getByTestId('web-voice-online')
  const text = textOf('website.settings.voice.online')
  await expect(notice).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(notice).toHaveText(text)
  await page.reload()
  await expect(notice).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(notice).toHaveText(text)
}

export async function assertNoVoice(
  world: World,
  language: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const none = page.getByTestId('web-voice-none')
  await expect(none).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(none).toHaveText(
    textOf('website.settings.voice.ask.none', { language }),
  )
  for (const testId of ['current', 'select', 'try', 'save']) {
    await expect(page.getByTestId(`web-voice-${testId}`)).toHaveCount(0)
  }
  expect((await api.settings()).learningLanguage).toBe(languageTag(language))
}

export async function assertAskClosed(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-voice-ask-question')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-voice-ask')).not.toHaveAttribute('open')
  await expect(page.getByTestId('web-voice-add')).toBeHidden()
  await expect(page.getByTestId('web-voice-guide')).toBeHidden()
}

/** 三個步驟的標題與說明；`steps` 是業務上的步驟意思，依序對應畫面的步驟。 */
export async function assertAskSteps(
  world: World,
  steps: readonly string[],
): Promise<void> {
  expect(steps).toHaveLength(STEP_KEYS.length)
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-voice-ask')).toHaveAttribute('open', '', {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-voice-add')).toBeVisible()
  const items = page.getByTestId('web-voice-step')
  await expect(items).toHaveCount(steps.length)
  const { tag, name } = await learningLanguageName()
  for (const [index, key] of STEP_KEYS.entries()) {
    const item = items.nth(index)
    await expect(item).toHaveAttribute('data-step', key)
    await expect(item.getByTestId('web-voice-step-picture')).toBeVisible()
    const values = { name: INSTALL_NAMES[tag] ?? name }
    await expect(item.getByTestId('web-voice-step-title')).toHaveText(
      textOf(`website.settings.voice.guide.${key}Title`, values),
    )
    await expect(item.getByTestId('web-voice-step-detail')).toHaveText(
      textOf(`website.settings.voice.guide.${key}Detail`, values),
    )
  }
}

export async function assertOtherSystem(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-voice-ask')).toHaveAttribute('open', '', {
    timeout: UI_TIMEOUT_MS,
  })
  const notice = page.getByTestId('web-voice-other-system')
  await expect(notice).toBeVisible()
  const { name } = await learningLanguageName()
  await expect(notice).toHaveText(
    textOf('website.settings.voice.ask.otherSystem', { language: name }),
  )
  await expect(page.getByTestId('web-voice-add')).toHaveCount(0)
  await expect(page.getByTestId('web-voice-guide')).toHaveCount(0)
}

export async function assertSettingsOpened(world: World): Promise<void> {
  const page = await websitePageOf(world)
  expect(world.externalLinks).toEqual(['ms-settings:speech'])
  expect(new URL(page.url()).pathname).toBe('/settings')
  await expect(page.getByTestId('web-voice-ask')).toHaveAttribute('open', '')
}

export async function assertMissingAnswer(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-voice-missing')).toHaveAttribute(
    'open',
    '',
    { timeout: UI_TIMEOUT_MS },
  )
  await expect(page.getByTestId('web-voice-missing-question')).toHaveText(
    textOf('website.settings.voice.missing.question'),
  )
  const answer = page.getByTestId('web-voice-missing-answer')
  await expect(answer).toContainText(
    textOf('website.settings.voice.missing.restart'),
  )
  const { tag, name } = await learningLanguageName()
  await expect(answer).toContainText(
    textOf('website.settings.voice.missing.check', {
      name: INSTALL_NAMES[tag] ?? name,
    }),
  )
}

export async function assertNoVoiceSelection(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const notice = page.getByTestId('web-voice-no-learning')
  await expect(notice).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(notice).toHaveText(textOf('website.settings.voice.noLearning'))
  for (const testId of [
    'web-voice-select',
    'web-voice-try',
    'web-voice-save',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
  expect((await api.settings()).learningLanguage).toBeNull()
}
