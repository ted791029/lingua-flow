import type { Locator, Page } from '@playwright/test'
import { playThroughSentence } from '../drivers/modules/跟讀/SentenceStopDriver'
import { openShadowing } from '../drivers/modules/跟讀/ShadowingSwitchDriver'
import { writeSwitch } from '../drivers/modules/字幕/SwitchDriver'
import { controlMicrophone } from '../drivers/shared/PluginControl'
import { openVideo, videoPageOf } from '../drivers/shared/VideoDriver'
import { expect, report, startFrom, test } from './support'

// NFR-010：一般、劇院與全螢幕模式（與 640px 以下的窄播放器）都能完整使用跟讀
const FIRST_SENTENCE = 'we walk to the old park.'
const NARROW_WIDTH = 600

type Mode = '一般' | '劇院' | '全螢幕' | '窄版'

async function switchMode(page: Page, mode: Mode): Promise<void> {
  if (mode === '劇院') {
    await page.locator('.ytp-size-button').click()
  } else if (mode === '全螢幕') {
    await page.locator('.ytp-fullscreen-button').click()
    await page.waitForFunction(() => document.fullscreenElement !== null)
  } else if (mode === '窄版') {
    await page.locator('#movie_player').evaluate((player, width) => {
      player.style.width = `${width}px`
      player.style.height = `${(width * 9) / 16}px`
    }, NARROW_WIDTH)
  }
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (box === null) {
    throw new Error('畫面上找不到要量測的元素')
  }
  return box
}

async function expectInside(page: Page, testId: string): Promise<void> {
  const player = await boxOf(page.locator('#movie_player'))
  const box = await boxOf(page.getByTestId(testId))
  expect(box.x).toBeGreaterThanOrEqual(player.x - 1)
  expect(box.y).toBeGreaterThanOrEqual(player.y - 1)
  expect(box.x + box.width).toBeLessThanOrEqual(player.x + player.width + 1)
  expect(box.y + box.height).toBeLessThanOrEqual(player.y + player.height + 1)
}

for (const mode of ['一般', '劇院', '全螢幕', '窄版'] as const) {
  test(`${mode}模式可以跟讀`, async ({ world }) => {
    await startFrom(world, '設定完成')
    await writeSwitch(world, true)
    await openVideo(world, 'Shadowing Drill')
    const page = videoPageOf(world)
    await controlMicrophone(page, 'allow')
    await switchMode(page, mode)

    await openShadowing(world)
    await playThroughSentence(world, FIRST_SENTENCE)
    await expectInside(page, 'ext-shadowing-prompt')
    await expectInside(page, 'ext-shadowing-actions')

    await page.keyboard.press('q')
    await expect(page.getByTestId('ext-recording')).toBeVisible()
    await expectInside(page, 'ext-recording')
    const player = await boxOf(page.locator('#movie_player'))
    const recording = await boxOf(page.getByTestId('ext-recording'))
    expect(recording.x + recording.width / 2).toBeGreaterThan(
      player.x + player.width / 2,
    )
    // 寬播放器在右下角；640px 以下移到右上角（20261221-205519/UI-04）
    const lower =
      recording.y + recording.height / 2 > player.y + player.height / 2
    expect(lower).toBe(player.width > 640)
    report('NFR-010 播放器模式', {
      mode,
      playerWidth: Math.round(player.width),
    })
  })
}
