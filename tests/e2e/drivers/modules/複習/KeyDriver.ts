// 複習的按鍵（frontend/dsl.md 模組「複習」能力「按鍵」）。
import type { Page } from '@playwright/test'
import { twoFrames } from '../../../support/pageTiming'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { markSpeech } from '../發音/SpeechDriver'
import { textOf } from './ReviewPage'

const KEYS: Readonly<Record<string, string>> = {
  翻面: ' ',
  忘記: '1',
  記得: '2',
  發音: 'p',
}

const MODIFIERS: Readonly<Record<string, string>> = {
  Ctrl: 'Control',
  Alt: 'Alt',
  Win: 'Meta',
}

function keyOf(name: string, table: Readonly<Record<string, string>>): string {
  const key = table[name]
  if (key === undefined) {
    throw new Error(`複習沒有這個按鍵：${name}`)
  }
  return key
}

/** 頁面處理完按鍵；網站有正在送出的保存時等它結束。 */
async function settle(page: Page): Promise<void> {
  await twoFrames(page)
  await page.waitForFunction(
    (saving) =>
      ![...document.querySelectorAll('[data-testid="web-review-actions"]')]
        .map((element) => element.textContent ?? '')
        .join('')
        .includes(saving),
    textOf('website.review.saving'),
  )
}

export async function pressReviewKey(
  world: World,
  name: string,
): Promise<void> {
  const page = await websitePageOf(world)
  if (name === '發音') {
    await markSpeech(world, page)
  }
  await page.keyboard.press(keyOf(name, KEYS))
  await settle(page)
}

export async function pressReviewKeyWith(
  world: World,
  modifier: string,
  name: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const held = keyOf(modifier, MODIFIERS)
  await page.keyboard.down(held)
  await page.keyboard.press(keyOf(name, KEYS))
  await page.keyboard.up(held)
  await settle(page)
}
