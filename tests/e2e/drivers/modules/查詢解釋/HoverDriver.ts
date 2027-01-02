import { expect, type Locator, type Page } from '@playwright/test'
import { control } from '../../../support/control'
import { fakeExplanation } from '../../../support/fakeClaudeApi'
import { languageTag } from '../../shared/languages'
import { advancePluginClock } from '../../shared/PluginControl'
import {
  captionState,
  isPaused,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { waitForLookup } from './PanelDriver'

/** 滑鼠移動後等插件處理完的畫面更新次數（擬定，依 dsl.md）。 */
const SETTLE_FRAMES = 2
/** 拖曳與往上移動分成的步數。 */
const MOVE_STEPS = 8
/** 容許誤差（像素，擬定，依 dsl.md）。 */
const TOLERANCE_PX = 1

const PUNCTUATION = /[,.!?;:、。，！？]+$/u

function cleaned(text: string): string {
  return text.trim().replace(PUNCTUATION, '')
}

async function nextFrames(page: Page): Promise<void> {
  for (let frame = 0; frame < SETTLE_FRAMES; frame += 1) {
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
    )
  }
}

interface Point {
  x: number
  y: number
}

/**
 * 原文中文字等於該詞的 `ext-subtitle-word`（同一句有多個時取第一個）；沒有插件字幕而跟讀結果顯示時，
 * 改找結果中的詞。
 */
async function wordLocator(page: Page, text: string): Promise<Locator> {
  const inResult =
    (await page.getByTestId('ext-subtitle').count()) === 0 &&
    (await page.getByTestId('ext-shadowing-result').count()) > 0
  const words = page.getByTestId(
    inResult ? 'ext-shadowing-word' : 'ext-subtitle-word',
  )
  await expect(words.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const texts = await words.allTextContents()
  const index = texts.findIndex((word) => cleaned(word) === text)
  if (index < 0) {
    throw new Error(`字幕中沒有這個詞：${text}（現有：${texts.join(' | ')}）`)
  }
  return words.nth(index)
}

async function centerOf(locator: Locator): Promise<Point> {
  const box = await locator.boundingBox()
  if (box === null) {
    throw new Error('取不到元素的位置')
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

/** 一次把滑鼠移到座標；已在該處時先移 1 像素，確保座標改變。 */
async function moveMouse(world: World, target: Point): Promise<void> {
  const page = videoPageOf(world)
  const last = world.mouse
  if (last !== undefined && last.x === target.x && last.y === target.y) {
    await page.mouse.move(target.x + 1, target.y)
  }
  await page.mouse.move(target.x, target.y)
  world.mouse = target
}

export async function moveOntoWord(world: World, text: string): Promise<void> {
  const page = videoPageOf(world)
  const word = await wordLocator(page, text)
  const wasPlaying = !(await isPaused(page))
  await moveMouse(world, await centerOf(word))
  if (wasPlaying) {
    await expect
      .poll(() => isPaused(page), { timeout: UI_TIMEOUT_MS })
      .toBe(true)
  } else {
    await nextFrames(page)
  }
}

/** 字幕框內沒有詞的位置：翻譯列，沒有翻譯列時是字幕框左下角的內距。 */
export async function moveToEmptySpotOfSubtitle(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.getByTestId('ext-subtitle').boundingBox()
  if (box === null) {
    throw new Error('畫面上沒有插件字幕')
  }
  const translation = page.getByTestId('ext-subtitle-translation')
  let target: Point = { x: box.x + 3, y: box.y + box.height - 3 }
  if ((await translation.count()) > 0) {
    target = await centerOf(translation)
  }
  const words = await page.getByTestId('ext-subtitle-word').all()
  for (const word of words) {
    const wordBox = await word.boundingBox()
    if (
      wordBox !== null &&
      target.x >= wordBox.x &&
      target.x <= wordBox.x + wordBox.width &&
      target.y >= wordBox.y &&
      target.y <= wordBox.y + wordBox.height
    ) {
      throw new Error('字幕框內找不到沒有詞的位置')
    }
  }
  await moveMouse(world, target)
  await nextFrames(page)
}

export async function moveIntoPanel(world: World): Promise<void> {
  const page = videoPageOf(world)
  const panel = page.getByTestId('ext-panel')
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const box = await panel.boundingBox()
  if (box === null) {
    throw new Error('取不到解釋面板的位置')
  }
  // 面板中間偏上、不在任何按鈕上的位置
  await moveMouse(world, { x: box.x + box.width / 2, y: box.y + 8 })
  await nextFrames(page)
}

/** 從選取內容上分成多步垂直往上移進面板；選取的內容在第二行時至少一步要落在第一行的詞上。 */
export async function moveUpIntoPanel(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const panel = page.getByTestId('ext-panel')
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const first = text.split(' ')[0]
  const word = await wordLocator(page, first)
  const start = await centerOf(word)
  const panelBox = await panel.boundingBox()
  if (panelBox === null) {
    throw new Error('取不到解釋面板的位置')
  }
  const end = { x: start.x, y: panelBox.y + panelBox.height / 2 }
  const wordBoxes = await Promise.all(
    (await page.getByTestId('ext-subtitle-word').all()).map((w) =>
      w.boundingBox(),
    ),
  )
  const ownBox = await word.boundingBox()
  const upperLineWords = wordBoxes.filter(
    (box) =>
      box !== null && ownBox !== null && box.y + box.height <= ownBox.y + 1,
  )
  if (world.mouse?.x !== start.x || world.mouse?.y !== start.y) {
    await page.mouse.move(start.x, start.y)
  }
  let crossedUpperLine = false
  for (let step = 1; step <= MOVE_STEPS; step += 1) {
    const point = {
      x: start.x,
      y: start.y + ((end.y - start.y) * step) / MOVE_STEPS,
    }
    await page.mouse.move(point.x, point.y)
    crossedUpperLine ||= upperLineWords.some(
      (box) =>
        box !== null &&
        point.x >= box.x &&
        point.x <= box.x + box.width &&
        point.y >= box.y &&
        point.y <= box.y + box.height,
    )
    world.mouse = point
  }
  if (upperLineWords.length > 0 && !crossedUpperLine) {
    throw new Error('往上移動的途中沒有經過第一行的詞')
  }
  await nextFrames(page)
}

const drags = new WeakMap<World, { from: string; to: string }>()

export async function pressOnWord(
  world: World,
  from: string,
  to: string,
): Promise<void> {
  const page = videoPageOf(world)
  drags.set(world, { from, to })
  const start = await wordLocator(page, from)
  const end = await wordLocator(page, to)
  const startPoint = await centerOf(start)
  await page.mouse.move(startPoint.x, startPoint.y)
  await page.mouse.down()
  world.mouse = startPoint
  await dragTo(world, await centerOf(end))
}

async function dragTo(world: World, target: Point): Promise<void> {
  const page = videoPageOf(world)
  await page.mouse.move(target.x, target.y, { steps: MOVE_STEPS })
  world.mouse = target
  await nextFrames(page)
}

export async function continueDragTo(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const drag = drags.get(world)
  if (drag !== undefined) {
    drags.set(world, { from: drag.from, to: text })
  }
  const word = await wordLocator(page, text)
  const target = await centerOf(word)
  // 在頁面內記錄滑鼠進入該詞與標示出現的真實時間（不含測試程式與瀏覽器之間的往返）
  await page.evaluate(
    ({ x, y, index }) => {
      const host = document.querySelector('linguaflow-root')
      const words = host?.shadowRoot?.querySelectorAll(
        '[data-testid="ext-subtitle-word"]',
      )
      const element = words?.[index]
      const w = window as unknown as { __lfDrag?: Record<string, number> }
      w.__lfDrag = {}
      if (element === undefined) {
        return
      }
      const rect = element.getBoundingClientRect()
      const record = w.__lfDrag
      document.addEventListener(
        'mousemove',
        (event) => {
          if (
            record.entered === undefined &&
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom
          ) {
            record.entered = performance.now()
          }
        },
        true,
      )
      new MutationObserver(() => {
        if (
          element.getAttribute('data-selecting') === 'true' &&
          record.marked === undefined
        ) {
          requestAnimationFrame(() => {
            record.marked = performance.now()
          })
        }
      }).observe(element, { attributes: true })
      void x
      void y
    },
    {
      x: target.x,
      y: target.y,
      index: await indexOfWord(page, text),
    },
  )
  await dragTo(world, target)
}

async function indexOfWord(page: Page, text: string): Promise<number> {
  const texts = await page.getByTestId('ext-subtitle-word').allTextContents()
  return texts.findIndex((word) => cleaned(word) === text)
}

export async function continueDragOutside(world: World): Promise<void> {
  const page = videoPageOf(world)
  const box = await page.getByTestId('ext-subtitle').boundingBox()
  if (box === null || world.mouse === undefined) {
    throw new Error('畫面上沒有插件字幕或滑鼠位置')
  }
  const target = { x: world.mouse.x, y: Math.max(box.y - 80, 1) }
  await dragTo(world, target)
}

export async function releaseMouse(world: World): Promise<void> {
  const page = videoPageOf(world)
  const drag = drags.get(world)
  if (drag !== undefined) {
    const texts = (
      await page.getByTestId('ext-subtitle-word').allTextContents()
    ).map(cleaned)
    const a = texts.indexOf(drag.from)
    const b = texts.indexOf(drag.to)
    if (a >= 0 && b >= 0) {
      world.selection = {
        text: texts.slice(Math.min(a, b), Math.max(a, b) + 1).join(' '),
        type: 'phrase',
      }
    }
  }
  await page.mouse.up()
  await nextFrames(page)
}

export async function assertSelectingHighlight(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const words = page.getByTestId('ext-subtitle-word')
  await expect
    .poll(
      async () => {
        const marked = await words.evaluateAll((elements) =>
          elements
            .filter(
              (element) => element.getAttribute('data-selecting') === 'true',
            )
            .map((element) => element.textContent ?? ''),
        )
        return marked.map((item) => item.trim()).join(' ')
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(text)
  // 選取中的詞背景色與其他的詞不同
  const colors = await words.evaluateAll((elements) =>
    elements.map((element) => ({
      selecting: element.getAttribute('data-selecting') === 'true',
      color: getComputedStyle(element).backgroundColor,
    })),
  )
  const selecting = colors.filter((item) => item.selecting)
  const others = colors.filter((item) => !item.selecting)
  for (const item of selecting) {
    for (const other of others) {
      expect(item.color).not.toBe(other.color)
    }
  }
}

export async function assertMarkedQuickly(
  world: World,
  text: string,
  limitMs: number,
): Promise<void> {
  const page = videoPageOf(world)
  const index = await indexOfWord(page, text)
  const word = page.getByTestId('ext-subtitle-word').nth(index)
  await expect(word).toHaveAttribute('data-selecting', 'true', {
    timeout: UI_TIMEOUT_MS,
  })
  const record = await page.evaluate(
    () =>
      (window as unknown as { __lfDrag?: Record<string, number> }).__lfDrag ??
      {},
  )
  if (record.entered === undefined || record.marked === undefined) {
    throw new Error('沒有量到滑鼠進入與標示出現的時間')
  }
  expect(record.marked - record.entered).toBeLessThanOrEqual(limitMs)
}

export async function assertPanelNotOpen(world: World): Promise<void> {
  const page = videoPageOf(world)
  await nextFrames(page)
  await expect(page.getByTestId('ext-panel')).toHaveCount(0)
}

export async function assertNoOutsideSelection(world: World): Promise<void> {
  const page = videoPageOf(world)
  const outside = await page.evaluate(() => {
    const selection = window.getSelection()
    if (selection === null || selection.isCollapsed) {
      return ''
    }
    const host = document.querySelector('linguaflow-root')
    const anchor = selection.anchorNode
    if (host !== null && anchor !== null && host.shadowRoot?.contains(anchor)) {
      return ''
    }
    return selection.toString()
  })
  expect(outside).toBe('')
}

/**
 * 以插件測試版的時鐘推進並實際等待（毫秒）。正在錄音時只推進時鐘：錄音時間與期限以插件的時鐘為準。
 */
export async function waitSeconds(
  world: World,
  seconds: number,
): Promise<void> {
  const page = videoPageOf(world)
  const ms = Math.round(seconds * 1000)
  const recording = (await page.getByTestId('ext-recording').count()) > 0
  await advancePluginClock(page, ms)
  if (!recording) {
    await page.waitForTimeout(ms)
    await waitForAiReply(world, ms)
  }
  await nextFrames(page)
}

/** 假 Claude API 延遲之外，回覆經後端與插件背景服務到面板還要的時間上限。 */
const AI_REPLY_MARGIN_MS = 1_500

/** 等待的秒數涵蓋了 AI 解釋的秒數時，等到回覆也已經到了面板，之後的斷言才看得到回覆造成的結果。 */
async function waitForAiReply(world: World, waitedMs: number): Promise<void> {
  const { aiRequestedAt, aiDelaySeconds } = world
  if (aiRequestedAt === undefined || aiDelaySeconds === undefined) {
    return
  }
  const delayMs = aiDelaySeconds * 1000
  const remaining = aiRequestedAt + delayMs + AI_REPLY_MARGIN_MS - Date.now()
  if (waitedMs >= delayMs && remaining > 0) {
    await videoPageOf(world).waitForTimeout(remaining)
  }
}

export async function assertOpensWithin(
  world: World,
  text: string,
  limitMs: number,
): Promise<void> {
  const page = videoPageOf(world)
  const step = 10
  let elapsed = 0
  const panel = page.getByTestId('ext-panel')
  while ((await panel.count()) === 0) {
    if (elapsed >= limitMs) {
      throw new Error(`推進 ${elapsed} 毫秒後解釋面板仍沒有開啟`)
    }
    await advancePluginClock(page, step)
    elapsed += step
    await nextFrames(page)
  }
  await expect(page.getByTestId('ext-panel-selected')).toHaveText(text, {
    timeout: UI_TIMEOUT_MS,
  })
  expect(elapsed).toBeLessThanOrEqual(limitMs)
}

export async function setAiDelay(world: World, seconds: number): Promise<void> {
  world.aiDelaySeconds = seconds
  await control.setClaudeDelay(Math.round(seconds * 1000))
}

export async function requestAiWithoutWaiting(world: World): Promise<void> {
  const page = videoPageOf(world)
  world.aiRequestedAt = Date.now()
  await page.getByTestId('ext-panel-ai-request').click()
  await expect(page.getByTestId('ext-panel-ai-loading')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

export async function setViewportWidth(
  world: World,
  width: number,
): Promise<void> {
  const page = videoPageOf(world)
  const height = Math.round((width * 9) / 16)
  // 視窗要放得下播放器；播放器寬度等於該像素數，高度維持 16:9（擬定）
  await page.setViewportSize({
    width: Math.max(width + 40, 700),
    height: height + 200,
  })
  await page.evaluate(
    ([w, h]) => {
      const player = document.querySelector<HTMLElement>('#movie_player')
      if (player !== null) {
        player.style.width = `${w}px`
        player.style.height = `${h}px`
      }
    },
    [width, height] as const,
  )
  await nextFrames(page)
  await expect
    .poll(
      async () =>
        Math.round(
          (await page.locator('#movie_player').boundingBox())?.width ?? 0,
        ),
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(width)
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox()
  if (box === null) {
    throw new Error('取不到元素的位置')
  }
  return box
}

async function selectedRange(page: Page, text: string): Promise<Box> {
  const marked = page.locator(
    '[data-testid="ext-subtitle-word"][data-selected="true"]',
  )
  const texts = (await marked.allTextContents()).map((item) => item.trim())
  expect(texts.join(' ')).toBe(text)
  const boxes = await Promise.all((await marked.all()).map(boxOf))
  const left = Math.min(...boxes.map((box) => box.x))
  const right = Math.max(...boxes.map((box) => box.x + box.width))
  const top = Math.min(...boxes.map((box) => box.y))
  const bottom = Math.max(...boxes.map((box) => box.y + box.height))
  return { x: left, y: top, width: right - left, height: bottom - top }
}

export async function assertPanelAboveSubtitle(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const panel = page.getByTestId('ext-panel')
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const subtitle = await boxOf(page.getByTestId('ext-subtitle'))
  const panelBox = await boxOf(panel)
  const player = await boxOf(page.locator('#movie_player'))
  const selected = await selectedRange(page, text)
  expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(
    subtitle.y + TOLERANCE_PX,
  )
  expect(subtitle.y - (panelBox.y + panelBox.height)).toBeLessThanOrEqual(
    TOLERANCE_PX,
  )
  const panelCenter = panelBox.x + panelBox.width / 2
  const selectedCenter = selected.x + selected.width / 2
  expect(Math.abs(panelCenter - selectedCenter)).toBeLessThanOrEqual(
    TOLERANCE_PX,
  )
  expect(panelBox.x).toBeGreaterThanOrEqual(player.x)
  expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(
    player.x + player.width,
  )
  expect(panelBox.y).toBeGreaterThanOrEqual(player.y)
  // 與每一行原文、翻譯列沒有重疊
  for (const testId of ['ext-subtitle-original', 'ext-subtitle-translation']) {
    const target = page.getByTestId(testId)
    if ((await target.count()) > 0) {
      const other = await boxOf(target)
      expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(
        other.y + TOLERANCE_PX,
      )
    }
  }
}

export async function assertPanelInsidePlayer(world: World): Promise<void> {
  const page = videoPageOf(world)
  const panel = page.getByTestId('ext-panel')
  await expect(panel).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const subtitle = await boxOf(page.getByTestId('ext-subtitle'))
  const panelBox = await boxOf(panel)
  const player = await boxOf(page.locator('#movie_player'))
  expect(panelBox.x).toBeGreaterThanOrEqual(player.x)
  expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(
    player.x + player.width,
  )
  expect(panelBox.y).toBeGreaterThanOrEqual(player.y)
  expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(
    subtitle.y + TOLERANCE_PX,
  )
}

export async function assertPanelScrollable(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const content = page.getByTestId('ext-panel-content')
  const metrics = await content.evaluate((element) => ({
    scroll: element.scrollHeight,
    client: element.clientHeight,
  }))
  expect(metrics.scroll).toBeGreaterThan(metrics.client)
  const fixed = ['ext-panel-selected', 'ext-panel-close', 'ext-panel-add-area']
  const before = await Promise.all(
    fixed.map((id) => boxOf(page.getByTestId(id))),
  )
  const contentBox = await boxOf(content)
  await page.mouse.move(
    contentBox.x + contentBox.width / 2,
    contentBox.y + contentBox.height / 2,
  )
  await page.mouse.wheel(0, 5000)
  await expect
    .poll(() =>
      content.evaluate(
        (element) =>
          element.scrollTop + element.clientHeight >= element.scrollHeight - 1,
      ),
    )
    .toBe(true)
  const after = await Promise.all(
    fixed.map((id) => boxOf(page.getByTestId(id))),
  )
  expect(after).toEqual(before)
  const panelBox = await boxOf(page.getByTestId('ext-panel'))
  const subtitle = await boxOf(page.getByTestId('ext-subtitle'))
  expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(
    subtitle.y + TOLERANCE_PX,
  )
}

export async function assertButtonsReachable(
  world: World,
  labels: string,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const ids =
    labels === '記憶中、已熟練'
      ? ['ext-panel-add-memorizing', 'ext-panel-add-mastered']
      : []
  const panelBox = await boxOf(page.getByTestId('ext-panel'))
  const player = await boxOf(page.locator('#movie_player'))
  for (const id of ids) {
    const button = page.getByTestId(id)
    await expect(button).toBeEnabled()
    const box = await boxOf(button)
    for (const frame of [panelBox, player]) {
      expect(box.x).toBeGreaterThanOrEqual(frame.x)
      expect(box.y).toBeGreaterThanOrEqual(frame.y)
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width)
      expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height)
    }
    const topmost = await page.evaluate(
      ({ x, y, id: testId }) => {
        const host = document.querySelector('linguaflow-root')
        const element = host?.shadowRoot?.elementFromPoint(x, y)
        return element?.closest(`[data-testid="${testId}"]`) !== null
      },
      { x: box.x + box.width / 2, y: box.y + box.height / 2, id },
    )
    expect(topmost).toBe(true)
  }
}

/** 假 Claude API 最近一次收到的全部文字。 */
export async function lastClaudePrompt(): Promise<string> {
  const calls = await control.claudeCalls()
  const last = calls[calls.length - 1]
  if (last === undefined) {
    throw new Error('假 Claude API 沒有收到任何呼叫')
  }
  const strings: string[] = []
  const collect = (value: unknown): void => {
    if (typeof value === 'string') {
      strings.push(value)
    } else if (Array.isArray(value)) {
      value.forEach(collect)
    } else if (value !== null && typeof value === 'object') {
      Object.values(value).forEach(collect)
    }
  }
  collect(JSON.parse(last.body))
  return strings.join('\n')
}

/**
 * 目前字幕軌的字幕句：fixture 明寫 `sentences` 時照它；沒有明寫時依句末標點分開
 * （只適用於有標點、不含縮寫、小數點與換人說話符號的影片）。
 */
export async function fixtureSentences(world: World): Promise<string[]> {
  const video = world.currentVideo
  if (video === undefined) {
    throw new Error('還沒有開啟影片')
  }
  const { language } = await captionState(videoPageOf(world))
  const declared = video.sentences?.[language]
  if (declared !== undefined) {
    return [...declared]
  }
  const text = (video.captions[language] ?? [])
    .map((event) => event.text)
    .join(' ')
  if (/>>|＞＞/.test(text) || !/[.!?。！？\]]$/.test(text.trim())) {
    throw new Error(
      `影片 ${video.title} 的 fixture 沒有明寫 ${language} 的字幕句`,
    )
  }
  return text.split(/(?<=[.!?。！？])\s+/u).filter((item) => item !== '')
}

export async function assertAiWithContext(
  world: World,
  language: string,
): Promise<void> {
  const page = videoPageOf(world)
  const tag = languageTag(language)
  const result = page.getByTestId('ext-panel-ai-result')
  await expect(result).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(result).toHaveAttribute('lang', tag)
  const selected =
    (await page.getByTestId('ext-panel-selected').textContent()) ?? ''
  const sentence =
    (await page.getByTestId('ext-panel-sentence').textContent()) ?? ''
  await expect(result).toHaveText(fakeExplanation(selected, sentence, tag))
  const sentences = await fixtureSentences(world)
  const index = sentences.findIndex((item) => item.includes(sentence))
  const prompt = await lastClaudePrompt()
  for (const neighbour of [sentences[index - 1], sentences[index + 1]]) {
    if (neighbour !== undefined) {
      expect(prompt).toContain(neighbour)
    }
  }
}

export async function assertAiContextOnly(
  world: World,
  rows: readonly string[],
): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-panel-ai-result')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const prompt = await lastClaudePrompt()
  for (const row of rows) {
    expect(prompt).toContain(row)
  }
  const video = world.currentVideo
  const { language } = await captionState(page)
  for (const event of video?.captions[language] ?? []) {
    const other = event.text
    if (rows.some((row) => row.includes(other) || other.includes(row))) {
      continue
    }
    expect(prompt).not.toContain(other)
  }
}
