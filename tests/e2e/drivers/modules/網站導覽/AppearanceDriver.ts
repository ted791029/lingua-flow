import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, type Locator, type Page } from '@playwright/test'
import { ROOT_DIR } from '../../../support/env'
import { UI_TIMEOUT_MS } from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'

const DESIGN_PATH = join(ROOT_DIR, 'specs', 'truth', 'ui', 'DESIGN.md')
const TYPEWRITER = 'Courier Prime'
const SANS = 'Source Sans 3'

/** 讀 DESIGN.md 色彩表中 token 的淺色值。 */
function designColor(token: string): string {
  const text = readFileSync(DESIGN_PATH, 'utf8')
  const line = text
    .split('\n')
    .find((row) => row.startsWith(`| \`${token}\` |`))
  const value = /\|\s*`(oklch\([^`]+\))`\s*\|/.exec(line ?? '')?.[1]
  if (value === undefined) {
    throw new Error(`DESIGN.md 沒有色彩 ${token}`)
  }
  return value
}

/** 讀 DESIGN.md 尺寸表中 token 的 px 值。 */
function designPx(token: string): number {
  const text = readFileSync(DESIGN_PATH, 'utf8')
  const line = text
    .split('\n')
    .find((row) => row.startsWith(`| \`${token}\` |`))
  const value = /\|\s*`(\d+)px`\s*\|/.exec(line ?? '')?.[1]
  if (value === undefined) {
    throw new Error(`DESIGN.md 沒有尺寸 ${token}`)
  }
  return Number(value)
}

/** 請瀏覽器把 CSS 色彩解析成計算後的字串，與元素的計算樣式同一種格式。 */
function resolveColor(page: Page, color: string): Promise<string> {
  return page.evaluate((value) => {
    const probe = document.createElement('span')
    probe.style.color = value
    document.body.append(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    return resolved
  }, color)
}

/** 作業系統已安裝的字型家族清單。 */
function installedFontFamilies(): string[] {
  if (process.platform === 'win32') {
    const output = execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        '[void][System.Reflection.Assembly]::LoadWithPartialName("System.Drawing"); (New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }',
      ],
      { encoding: 'utf8' },
    )
    return output.split(/\r?\n/)
  }
  if (process.platform === 'darwin') {
    return execFileSync('system_profiler', ['SPFontsDataType'], {
      encoding: 'utf8',
    }).split(/\r?\n/)
  }
  return execFileSync('fc-list', [':', 'family'], { encoding: 'utf8' }).split(
    /\r?\n/,
  )
}

/** 確認電腦沒有安裝指定的字型，有安裝時讓測試失敗並說明要先移除。 */
export function assertFontsNotInstalled(fonts: string): void {
  const installed = installedFontFamilies().map((line) => line.toLowerCase())
  for (const font of fonts.split('、').map((name) => name.trim())) {
    const found = installed.some((line) => line.includes(font.toLowerCase()))
    if (found) {
      throw new Error(
        `電腦已安裝字型 ${font}，網站畫面會用電腦字型而不是網站提供的字型；請先從作業系統移除再測試`,
      )
    }
  }
}

/** 在瀏覽器情境攔截並中止所有主機不是 127.0.0.1 或 localhost 的連線。 */
export async function disconnectInternet(world: World): Promise<void> {
  await world.browser.context.route('**/*', async (route) => {
    const { hostname } = new URL(route.request().url())
    if (hostname === '127.0.0.1' || hostname === 'localhost') {
      await route.fallback()
      return
    }
    await route.abort('internetdisconnected')
  })
}

/** 設定網站分頁的視窗寬度，高度不變，等到 innerWidth 相同。 */
export async function setWebsiteWidth(
  world: World,
  width: number,
): Promise<void> {
  const page = await websitePageOf(world)
  const height = page.viewportSize()?.height ?? 720
  await page.setViewportSize({ width, height })
  await expect
    .poll(() => page.evaluate(() => window.innerWidth), {
      timeout: UI_TIMEOUT_MS,
    })
    .toBe(width)
}

async function assertCounters(page: Page): Promise<void> {
  const card = page.getByTestId('web-time-card')
  await expect(card.getByTestId('web-time-total')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(card.getByTestId('web-shadowing-total')).toBeVisible()
  const background = await resolveColor(page, designColor('--color-counter-bg'))
  const digit = await resolveColor(page, designColor('--color-counter-digit'))
  const colorsOf = (element: Element) => {
    const computed = getComputedStyle(element)
    return { background: computed.backgroundColor, color: computed.color }
  }
  let timeCounters = 0
  for (const name of [
    'web-time-total-hours',
    'web-time-total-minutes',
    'web-shadowing-total-counter',
  ]) {
    const counter = card.getByTestId(name)
    if ((await counter.count()) === 0) {
      expect(name).not.toBe('web-shadowing-total-counter')
      continue
    }
    timeCounters += name === 'web-shadowing-total-counter' ? 0 : 1
    await expect(counter).toHaveText(/^\d+$/)
    expect(await counter.evaluate(colorsOf)).toEqual({
      background,
      color: digit,
    })
    // 單位在小窗之外
    const unit = card.getByTestId(
      name === 'web-shadowing-total-counter'
        ? 'web-shadowing-total-unit'
        : `${name}-unit`,
    )
    await expect(unit).toBeVisible()
    expect(
      await counter.evaluate(
        (element, id) => element.querySelector(`[data-testid="${id}"]`),
        (await unit.getAttribute('data-testid')) ?? '',
      ),
    ).toBeNull()
  }
  expect(timeCounters).toBeGreaterThan(0)
  for (const name of ['web-time-value', 'web-shadowing-count-value']) {
    const value = card.getByTestId(name)
    await expect(value).toBeVisible()
    expect((await value.evaluate(colorsOf)).background).not.toBe(background)
  }
}

/** 兩個總數顯示在計數器窗裡；重新整理後仍相同。 */
export async function assertTotalsInCounter(world: World): Promise<void> {
  const page = await websitePageOf(world)
  await assertCounters(page)
  await page.reload()
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await assertCounters(page)
}

async function assertCardStripe(page: Page, card: Locator): Promise<void> {
  await expect(card).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const image = await card.evaluate(
    (element) => getComputedStyle(element).backgroundImage,
  )
  const red = await resolveColor(page, designColor('--color-stripe-red'))
  const yellow = await resolveColor(page, designColor('--color-stripe-yellow'))
  const redHeight = designPx('--stripe-red')
  const yellowHeight = designPx('--stripe-yellow')
  expect(image).toContain('linear-gradient')
  const redAt = image.indexOf(red)
  const yellowAt = image.indexOf(yellow)
  expect(redAt, `背景漸層沒有條紋橘紅 ${red}`).toBeGreaterThanOrEqual(0)
  expect(yellowAt, `背景漸層沒有條紋黃 ${yellow}`).toBeGreaterThan(redAt)
  expect(image).toContain(`${redHeight}px`)
  expect(image).toContain(`${redHeight + yellowHeight}px`)
  const size = await card.evaluate(
    (element) => getComputedStyle(element).backgroundSize,
  )
  // 寬度與卡片相同：背景尺寸沒有縮小寬度
  expect(size === 'auto' || size.startsWith('100%')).toBe(true)
}

/** 學習時間與詞彙量卡片的頂端都有標籤條紋；重新整理後仍相同。 */
export async function assertCardStripes(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const check = async () => {
    await assertCardStripe(page, page.getByTestId('web-time-card'))
    await assertCardStripe(page, page.getByTestId('web-count-card'))
  }
  await check()
  await page.reload()
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await check()
}

async function cardText(card: Locator): Promise<string> {
  return card.evaluate((element) => {
    const parts: string[] = [element.textContent ?? '']
    for (const node of [
      element,
      ...Array.from(element.querySelectorAll('*')),
    ]) {
      for (const attribute of Array.from(node.attributes)) {
        parts.push(attribute.value)
      }
    }
    return parts.join('\n')
  })
}

async function assertNoLanguageName(page: Page): Promise<void> {
  const header =
    (await page.getByTestId('web-header-language').textContent()) ?? ''
  const name = /^學習語言：(.+)$/.exec(header)?.[1]
  expect(name, '頁首沒有顯示當前學習語言').toBeDefined()
  for (const testId of ['web-time-card', 'web-count-card']) {
    const card = page.getByTestId(testId)
    await expect(card).toBeVisible({ timeout: UI_TIMEOUT_MS })
    expect(await cardText(card)).not.toContain(name)
  }
}

/** 兩張卡片的全部文字都不包含語言名稱；重新整理後仍相同。 */
export async function assertCardsWithoutLanguageName(
  world: World,
): Promise<void> {
  const page = await websitePageOf(world)
  await assertNoLanguageName(page)
  await page.reload()
  await expect(page.getByTestId('web-time-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-count-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await assertNoLanguageName(page)
}

async function firstFamily(locator: Locator): Promise<string> {
  const family = await locator.evaluate(
    (element) => getComputedStyle(element).fontFamily,
  )
  return (family.split(',')[0] ?? '').trim().replace(/^["']|["']$/g, '')
}

/** 計算後字型清單第一個是預期的字型；含拉丁字母或數字的元素另確認實際使用網頁提供的字型。 */
async function assertFont(
  page: Page,
  locator: Locator,
  expected: string,
): Promise<void> {
  await expect(locator.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  for (const element of await locator.all()) {
    expect(await firstFamily(element)).toBe(expected)
  }
  const target = locator.first()
  const text = (await target.textContent()) ?? ''
  if (!/[A-Za-z0-9]/.test(text)) {
    return
  }
  const marker = `font-check-${Math.random().toString(36).slice(2)}`
  await target.evaluate(
    (element, id) => element.setAttribute('data-font-check', id),
    marker,
  )
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('DOM.enable')
    await session.send('CSS.enable')
    const { root } = await session.send('DOM.getDocument', { depth: 0 })
    const { nodeId } = await session.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: `[data-font-check="${marker}"]`,
    })
    const { fonts } = await session.send('CSS.getPlatformFontsForNode', {
      nodeId,
    })
    const used = fonts.find((font) => font.familyName.startsWith(expected))
    expect(
      used,
      `${expected} 沒有被實際使用：${JSON.stringify(fonts)}`,
    ).toBeDefined()
    expect(used?.isCustomFont).toBe(true)
  } finally {
    await session.detach()
    await target.evaluate((element) =>
      element.removeAttribute('data-font-check'),
    )
  }
}

async function assertFontsLoadable(page: Page): Promise<void> {
  const loaded = await page.evaluate(
    async (families) => {
      const result: Record<string, number> = {}
      for (const family of families) {
        result[family] = (
          await document.fonts.load(`1em "${family}"`, 'Aa1')
        ).length
      }
      return result
    },
    [TYPEWRITER, SANS],
  )
  expect(loaded[TYPEWRITER]).toBeGreaterThan(0)
  expect(loaded[SANS]).toBeGreaterThan(0)
}

/** 首頁的標題、標籤、按鈕與數字是打字機字，副標是黑體；重新整理後的單字庫頁仍相同。 */
export async function assertSiteFonts(world: World): Promise<void> {
  const page = await websitePageOf(world)
  const typewriter = [
    'web-page-title',
    'web-time-title',
    'web-count-title',
    'web-nav-home',
    'web-nav-vocabulary',
    'web-nav-review',
    'web-nav-settings',
    'web-period-day',
    'web-period-week',
    'web-period-month',
    'web-time-total-minutes',
    'web-shadowing-total-counter',
    'web-count-total',
  ]
  // 有小時的時候總學習時數另有小時的窗
  if ((await page.getByTestId('web-time-total-hours').count()) > 0) {
    typewriter.push('web-time-total-hours')
  }
  for (const testId of typewriter) {
    await assertFont(page, page.getByTestId(testId), TYPEWRITER)
  }
  await assertFont(page, page.getByTestId('web-page-subtitle'), SANS)
  await assertFontsLoadable(page)

  await page.reload()
  await page.getByTestId('web-nav-vocabulary').click()
  await expect(page.getByTestId('web-vocab-page')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('web-vocab-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await assertFont(page, page.getByTestId('web-page-title'), TYPEWRITER)
  await assertFont(page, page.getByTestId('web-vocab-text'), TYPEWRITER)
  await assertFont(page, page.getByTestId('web-example-original'), SANS)
}
