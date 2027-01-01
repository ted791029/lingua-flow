// 翻面、做選擇與卡片內容的斷言（frontend/dsl.md 模組「複習」能力「翻卡」）。
import { expect, type Page } from '@playwright/test'
import { entryOf } from '../../shared/entries'
import { twoFrames } from '../../../support/pageTiming'
import { withoutSpeakerMarks } from '../../shared/speakerMarks'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { expectCard, expectNextCard, reviewNext, textOf } from './ReviewPage'

const BACKSIDE_ONLY = [
  'web-review-translation',
  'web-review-no-translation',
  'web-review-examples',
  'web-review-reading',
  'web-review-explain',
  'web-review-forgot',
  'web-review-remembered',
]

interface TimingWindow {
  __realNow: () => number
  __realFrame: (callback: () => void) => number
  __timing: { clickedAt: number; shownAt: number }
}

/** 記下下一次點按的時間，以及卡片換到指定面後第一個畫面更新的時間。 */
async function watchCard(page: Page, side: 'front' | 'back'): Promise<void> {
  await page.evaluate((wanted) => {
    const scope = window as unknown as TimingWindow
    const timing = { clickedAt: 0, shownAt: 0 }
    scope.__timing = timing
    document.addEventListener(
      'click',
      () => {
        timing.clickedAt = scope.__realNow()
      },
      { capture: true, once: true },
    )
    const observer = new MutationObserver(() => {
      const card = document.querySelector('[data-testid="web-review-card"]')
      if (timing.clickedAt > 0 && card?.getAttribute('data-side') === wanted) {
        observer.disconnect()
        scope.__realFrame(() => {
          timing.shownAt = scope.__realNow()
        })
      }
    })
    observer.observe(document, {
      attributes: true,
      childList: true,
      subtree: true,
    })
  }, side)
}

function timingOf(page: Page) {
  return page.evaluate(() => (window as unknown as TimingWindow).__timing)
}

export async function flipCard(world: World, text: string): Promise<void> {
  const page = await expectCard(world, 'front', text)
  await watchCard(page, 'back')
  const box = await page.getByTestId('web-review-text').boundingBox()
  if (box === null) {
    throw new Error('卡片的文字沒有顯示')
  }
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.getByTestId('web-review-card')).toHaveAttribute(
    'data-side',
    'back',
    { timeout: UI_TIMEOUT_MS },
  )
  await expect
    .poll(async () => (await timingOf(page)).shownAt, {
      timeout: UI_TIMEOUT_MS,
    })
    .toBeGreaterThan(0)
  world.flipTiming = await timingOf(page)
}

export async function chooseOnCard(
  world: World,
  text: string,
  choice: string,
): Promise<void> {
  const page = await expectCard(world, 'back', text)
  const testId =
    choice === textOf('website.review.forgot')
      ? 'web-review-forgot'
      : 'web-review-remembered'
  world.chosenText = text
  await watchCard(page, 'front')
  await page.getByTestId(testId).click()
  await expect(
    page
      .locator('[data-testid="web-review-card"][data-side="front"]')
      .or(page.getByTestId('web-review-ask'))
      .or(page.getByTestId('web-review-result'))
      .or(page.getByTestId('web-review-save-error')),
  ).toBeVisible({ timeout: UI_TIMEOUT_MS })
  if (
    (await page.getByTestId('web-review-card').count()) > 0 &&
    (await page.getByTestId('web-review-save-error').count()) === 0
  ) {
    await expect
      .poll(async () => (await timingOf(page)).shownAt, {
        timeout: UI_TIMEOUT_MS,
      })
      .toBeGreaterThan(0)
  }
  world.swapTiming = await timingOf(page)
}

/** 詢問改成已熟練與「今天先到這裡」的按鈕。 */
export async function choose(world: World, choice: string): Promise<void> {
  const page = await websitePageOf(world)
  const next = page
    .getByTestId('web-review-card')
    .or(page.getByTestId('web-review-result'))
  if (choice === textOf('website.review.ask.master')) {
    await page.getByTestId('web-review-ask-master').click()
    await expect(next.or(page.getByTestId('web-review-ask-error'))).toBeVisible(
      { timeout: UI_TIMEOUT_MS },
    )
  } else if (choice === textOf('website.review.ask.keep')) {
    await page.getByTestId('web-review-ask-keep').click()
    await expect(next).toBeVisible({ timeout: UI_TIMEOUT_MS })
  } else if (choice === textOf('website.review.stop')) {
    await page.getByTestId('web-review-stop').click()
    await expect(page.getByTestId('web-review-result')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
  } else {
    throw new Error(`複習沒有這個選擇：${choice}`)
  }
}

export async function assertFrontOnly(
  world: World,
  text: string,
): Promise<void> {
  const page = await expectCard(world, 'front', text)
  for (const testId of BACKSIDE_ONLY) {
    await expect(
      page.getByTestId('web-review-page').getByTestId(testId),
    ).toHaveCount(0)
  }
  await expectNextCard(world, text)
}

/** 過了等待時間也不換卡片：服務已換下一張，重新顯示分頁後畫面仍停在原本這張。 */
export async function assertStillFront(
  world: World,
  text: string,
): Promise<void> {
  const page = await expectCard(world, 'front', text)
  expect((await reviewNext(world)).nextCard?.entry.text).not.toBe(text)
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await twoFrames(page)
  await expect(page.getByTestId('web-review-text')).toHaveText(text)
}

export async function assertBack(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const [first] = rows
  const text = first?.['原文'] ?? ''
  const translation = first?.['翻譯'] ?? ''
  const examples = rows.map((row) => row['例句'] ?? '')
  const page = await expectCard(world, 'back', text)
  await expect(page.getByTestId('web-review-translation')).toHaveText(
    translation,
  )
  const list = page.getByTestId('web-review-examples')
  await expect(list.getByTestId('web-example-item')).toHaveCount(rows.length)
  const originals = list.getByTestId('web-example-original')
  await expect(originals).toHaveText(examples)
  let bottom = 0
  for (const original of await originals.all()) {
    const box = await original.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.y ?? 0).toBeGreaterThanOrEqual(bottom)
    bottom = (box?.y ?? 0) + (box?.height ?? 0) - 0.5
  }
  const entry = await entryOf(text)
  expect(entry.translation).toBe(translation)
  // 存的例句可以有換人說話的符號
  expect(
    entry.examples.map((example) => withoutSpeakerMarks(example.original)),
  ).toEqual(examples)
  await expectNextCard(world, text)
}

export async function assertOnlyAction(
  world: World,
  name: string,
): Promise<void> {
  const page = await websitePageOf(world)
  const actions = page.getByTestId('web-review-actions')
  const button = actions.getByRole('button')
  await expect(button).toHaveCount(1)
  await expect(button).toHaveAttribute('data-testid', 'web-review-flip')
  const label = await button.evaluate((element) => {
    const copy = element.cloneNode(true) as Element
    copy
      .querySelectorAll('[data-testid="web-review-key"]')
      .forEach((key) => key.remove())
    return copy.textContent?.trim()
  })
  expect(label).toBe(name)
  await expect(page.getByTestId('web-review-forgot')).toHaveCount(0)
  await expect(page.getByTestId('web-review-remembered')).toHaveCount(0)
}

export async function assertReading(
  world: World,
  text: string,
  reading: string | null,
): Promise<void> {
  const page = await expectCard(world, 'back', text)
  const shown = page.getByTestId('web-review-reading')
  if (reading === null) {
    await expect(shown).toHaveCount(0)
  } else {
    await expect(shown).toBeVisible()
    await expect(shown).toHaveText(reading)
  }
  const { nextCard } = await reviewNext(world)
  expect(nextCard?.entry.text).toBe(text)
  expect(nextCard?.reading).toBe(reading)
}

export function assertFlippedWithin(world: World, limitMs: number): void {
  const timing = world.flipTiming
  expect(timing).toBeDefined()
  expect(
    (timing?.shownAt ?? Infinity) - (timing?.clickedAt ?? 0),
  ).toBeLessThanOrEqual(limitMs)
}

export async function assertSwappedWithin(
  world: World,
  seconds: number,
  text: string,
): Promise<void> {
  await expectCard(world, 'front', text)
  const timing = world.swapTiming
  expect(timing?.shownAt).toBeGreaterThan(0)
  expect(
    (timing?.shownAt ?? Infinity) - (timing?.clickedAt ?? 0),
  ).toBeLessThanOrEqual(seconds * 1000)
  await expectNextCard(world, text)
}

/** 窄視窗時複習的操作與側邊選單都按得到，沒有被遮住，頁面沒有水平捲軸。 */
export async function assertOperable(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const testIds = [
    'web-review-speak',
    'web-review-explain',
    'web-review-forgot',
    'web-review-remembered',
    'web-review-stop',
    'web-nav-home',
    'web-nav-vocabulary',
    'web-nav-review',
    'web-nav-settings',
  ]
  for (const testId of testIds) {
    const element = page.getByTestId(testId)
    await element.scrollIntoViewIfNeeded()
    await expect(element).toBeVisible()
    await expect(element).toBeEnabled()
    const uncovered = await element.evaluate((node) => {
      const box = node.getBoundingClientRect()
      const top = document.elementFromPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      )
      return (
        box.left >= 0 &&
        box.right <= window.innerWidth &&
        top !== null &&
        node.contains(top)
      )
    })
    expect(uncovered, `${testId} 被遮住或超出視窗`).toBe(true)
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
  await page.evaluate(() => window.scrollTo(0, 0))
  const nav = await page.getByTestId('web-nav').boundingBox()
  const content = await page.getByTestId('web-review-page').boundingBox()
  expect((nav?.y ?? 0) + (nav?.height ?? Infinity)).toBeLessThanOrEqual(
    (content?.y ?? 0) + 0.5,
  )
  const before = (await reviewNext(world)).nextCard?.entry.text
  await page.getByTestId('web-review-remembered').click()
  await expect
    .poll(async () => (await reviewNext(world)).nextCard?.entry.text, {
      timeout: UI_TIMEOUT_MS,
    })
    .not.toBe(before)
}
