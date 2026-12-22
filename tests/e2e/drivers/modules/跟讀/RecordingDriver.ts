import { expect } from '@playwright/test'
import { control } from '../../../support/control'
import { api } from '../../shared/ApiClient'
import {
  controlMicrophone,
  controlSpeech,
  FIXED_NOW,
  microphoneState,
  saySpeech,
} from '../../shared/PluginControl'
import {
  settleFrames,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'

/** 各原因可以怎麼做（20261221-205519/UI-04「自己核對」）。 */
const HOW_TO: Readonly<Record<string, string>> = {
  沒有麥克風權限: '在網址列左側的網站設定允許使用麥克風，再按錄音按鈕重試。',
  連不上語音辨識服務: '確認網路連線後，再按錄音按鈕重試。',
  沒有麥克風: '接上麥克風後，再按錄音按鈕重試。',
  語音辨識不支援阿拉伯文: '可以照樣對照原文與翻譯練習。',
}

export async function allowMicrophone(world: World): Promise<void> {
  const page = videoPageOf(world)
  await controlMicrophone(page, 'allow')
  await settleFrames(page)
}

export async function denyMicrophone(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect
    .poll(async () => (await microphoneState(page)).pendingRequests, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBeGreaterThan(0)
  await controlMicrophone(page, 'deny')
  await settleFrames(page)
}

export async function unplugMicrophone(world: World): Promise<void> {
  const page = videoPageOf(world)
  await controlMicrophone(page, 'unplug')
  await settleFrames(page)
}

export async function disconnectSpeech(world: World): Promise<void> {
  const page = videoPageOf(world)
  await controlSpeech(page, 'disconnect')
  await settleFrames(page)
}

export async function reconnectSpeech(world: World): Promise<void> {
  const page = videoPageOf(world)
  await controlSpeech(page, 'reconnect')
  await settleFrames(page)
}

/** 念出內容：假語音辨識送出聽到的文字，預設與念出的相同。 */
export async function speak(world: World, content: string): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-recording')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const heard = world.nextHeard ?? content
  world.nextHeard = undefined
  world.heardTexts.push(heard)
  await saySpeech(page, heard)
  await settleFrames(page)
}

export async function assertPermissionRequested(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect
    .poll(async () => (await microphoneState(page)).pendingRequests, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(1)
  await expect(page.getByTestId('ext-recording')).toHaveCount(0)
  await expect(page.getByTestId('ext-shadowing-self-check')).toHaveCount(0)
}

export async function assertRecordingTime(
  world: World,
  time: string,
): Promise<void> {
  const page = videoPageOf(world)
  const indicator = page.getByTestId('ext-recording')
  await expect(indicator).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(indicator.getByTestId('ext-recording-dot')).toBeVisible()
  await expect(indicator.getByTestId('ext-recording-time')).toHaveText(time, {
    timeout: UI_TIMEOUT_MS,
  })
  const [player, box, controls] = await Promise.all([
    page.locator('#movie_player').boundingBox(),
    indicator.boundingBox(),
    page.locator('.ytp-chrome-bottom').boundingBox(),
  ])
  if (player === null || box === null || controls === null) {
    throw new Error('找不到播放器、錄音指示或控制列')
  }
  expect(box.x + box.width / 2).toBeGreaterThan(player.x + player.width / 2)
  expect(box.y + box.height / 2).toBeGreaterThan(player.y + player.height / 2)
  expect(box.y + box.height).toBeLessThanOrEqual(controls.y + 1)
}

export async function assertNoRecording(world: World): Promise<void> {
  const page = videoPageOf(world)
  for (const testId of [
    'ext-recording',
    'ext-recording-dot',
    'ext-recording-time',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0, {
      timeout: UI_TIMEOUT_MS,
    })
  }
  expect((await microphoneState(page)).capturing).toBe(false)
}

export async function assertSelfCheckReason(
  world: World,
  reason: string,
): Promise<void> {
  const page = videoPageOf(world)
  const notice = page.getByTestId('ext-shadowing-self-check')
  await expect(notice).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(
    notice.getByTestId('ext-shadowing-self-check-reason'),
  ).toHaveText(reason, { timeout: UI_TIMEOUT_MS })
  const howTo = HOW_TO[reason]
  if (howTo === undefined) {
    throw new Error(`尚未支援的原因：${reason}`)
  }
  await expect(notice).toContainText(howTo)
}

export async function assertNotice(world: World, title: string): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-shadowing-no-sound')).toHaveText(title, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-shadowing-no-sound-detail')).toBeVisible()
}

function localToday(): string {
  const now = new Date(FIXED_NOW)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** 目前影片各字幕軌出現過的詞（小寫）。 */
function captionWords(world: World): Set<string> {
  const captions = world.currentVideo?.captions ?? {}
  return new Set(
    Object.values(captions)
      .flat()
      .flatMap((event) => event.text.toLowerCase().split(/[^\p{L}\p{N}']+/u)),
  )
}

/** `text` 中是否有整個 `word`（拉丁字母以詞界判定，其他文字直接找）。 */
function mentions(text: string, word: string): boolean {
  if (!/^[a-z0-9']+$/.test(word)) {
    return text.includes(word)
  }
  return new RegExp(`(^|[^a-z0-9'])${word}($|[^a-z0-9'])`).test(text)
}

/** 轉送器收到的請求中沒有聲音與辨識文字，跟讀紀錄只有識別值、語言與日期。 */
export async function assertNothingLeaked(
  world: World,
  count: number,
): Promise<void> {
  const requests = await control.relayRequests()
  const ids = new Set<string>()
  const inCaptions = captionWords(world)
  const forbidden = world.heardTexts.flatMap((heard) => {
    const lower = heard.toLowerCase()
    const extra = lower
      .split(/[^\p{L}\p{N}']+/u)
      .filter((word) => word !== '' && !inCaptions.has(word))
    return [lower, ...extra]
  })
  expect(world.heardTexts.length, '這個情境沒有念出任何內容').toBeGreaterThan(0)
  for (const request of requests) {
    const body = Buffer.from(request.body, 'base64').toString('utf8')
    const parsed: unknown = body === '' ? null : JSON.parse(body)
    const sent =
      `${decodeURIComponent(request.path)}\n${JSON.stringify(parsed)}`.toLowerCase()
    for (const word of forbidden) {
      expect(mentions(sent, word), `請求中含有辨識到的「${word}」`).toBe(false)
    }
    if (
      request.method === 'POST' &&
      request.path === '/api/shadowing/records'
    ) {
      for (const record of (parsed as { records: Record<string, string>[] })
        .records) {
        expect(Object.keys(record).sort()).toEqual([
          'id',
          'language',
          'localDate',
        ])
        ids.add(record.id ?? '')
      }
    }
  }
  expect(ids.size).toBe(count)
  const today = localToday()
  const summary = await api.get(`/api/shadowing?from=${today}&to=${today}`)
  expect(summary.status).toBe(200)
  expect((summary.body as { count: number }).count).toBe(count)
}
