import { expect, type Locator, type Page } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import {
  makeTranslatorFail,
  pluginSpeechRecords,
  sendTestCommand,
} from '../../shared/PluginControl'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { waitSeconds } from './HoverDriver'
import { RELAY_PORT } from '../../../support/env'
import { REACHABILITY_TIMEOUT_MS } from '../../../support/timeouts'

/** 無法連線的失敗原因說明文字，來源：20261125-220826/UI 契約「共用約定」。 */
const UNREACHABLE_DETAIL =
  '無法連線到 LinguaFlow 服務。請確認這台電腦的 LinguaFlow 服務已啟動，再按「重試」。'

/** 20261125-220826/FR-023 的 AI 時限（毫秒）；沒有 AI 解釋要等超過這個時限再讀一次。 */
const AI_LIMIT_MS = 15_000

const PUNCTUATION = /[,.!?;:、。，！？]+$/u

function panel(page: Page): Locator {
  return page.getByTestId('ext-panel')
}

function cleaned(text: string): string {
  return text.trim().replace(PUNCTUATION, '')
}

async function waitForPanel(world: World, selected: string): Promise<void> {
  const page = videoPageOf(world)
  await expect(panel(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-panel-selected')).toHaveText(selected, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 點選字幕中文字等於該詞的 ext-subtitle-word（同一句有多個時點第一個），等面板開啟。 */
export async function clickWord(world: World, text: string): Promise<void> {
  const page = videoPageOf(world)
  const words = page.getByTestId('ext-subtitle-word')
  await expect(words.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const texts = await words.allTextContents()
  const index = texts.findIndex((word) => cleaned(word) === text)
  if (index < 0) {
    throw new Error(`字幕中沒有這個詞：${text}（現有：${texts.join(' | ')}）`)
  }
  await words.nth(index).click()
  world.selection = { text, type: 'word' }
  await waitForPanel(world, text)
}

/** 點該詞但不等面板改變，滑鼠留在詞上；面板的選取內容仍以原本的為準。 */
export async function clickWordWithoutWaiting(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  const words = page.getByTestId('ext-subtitle-word')
  await expect(words.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const texts = (await words.allTextContents()).map(cleaned)
  const index = texts.indexOf(text)
  if (index < 0) {
    throw new Error(`字幕中沒有這個詞：${text}（現有：${texts.join(' | ')}）`)
  }
  await words.nth(index).click()
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
}

/** 對組成該片語的第一個詞按下滑鼠、拖曳到最後一個詞後放開，等面板開啟。 */
export async function dragPhrase(world: World, phrase: string): Promise<void> {
  const page = videoPageOf(world)
  const words = page.getByTestId('ext-subtitle-word')
  await expect(words.first()).toBeVisible({ timeout: UI_TIMEOUT_MS })
  const parts = phrase.split(' ')
  const texts = (await words.allTextContents()).map(cleaned)
  let first = -1
  for (let start = 0; start + parts.length <= texts.length; start += 1) {
    if (parts.every((part, offset) => texts[start + offset] === part)) {
      first = start
      break
    }
  }
  if (first < 0) {
    throw new Error(
      `字幕中沒有這個片語：${phrase}（現有：${texts.join(' | ')}）`,
    )
  }
  const from = await words.nth(first).boundingBox()
  const to = await words.nth(first + parts.length - 1).boundingBox()
  if (from === null || to === null) {
    throw new Error('取不到詞的位置')
  }
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 })
  await page.mouse.up()
  world.selection = { text: phrase, type: 'phrase' }
  await waitForPanel(world, phrase)
}

/** 鍵盤聚焦關閉鈕後按 Enter，不移動滑鼠。 */
export async function closePanel(world: World): Promise<void> {
  const page = videoPageOf(world)
  // 按下發音不等開始念；正在等開始念時先等它開始，「已停止念」才驗得到念到一半被停下
  await speechStarting(page)
  await page.getByTestId('ext-panel-close').focus()
  await page.keyboard.press('Enter')
  await expect(panel(page)).toHaveCount(0, { timeout: UI_TIMEOUT_MS })
}

/** 本機語音已叫用而還沒開始念時，等到開始念或被停下。 */
async function speechStarting(page: Page): Promise<void> {
  await expect
    .poll(
      async () => {
        const last = (await pluginSpeechRecords(page)).at(-1)
        return (
          last?.voice?.local === true &&
          last.startedAt === null &&
          last.cancelledAt === null
        )
      },
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(false)
}

async function waitForLookup(page: Page): Promise<void> {
  await expect(panel(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-panel-lookup-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-panel-translation-loading')).toHaveCount(
    0,
    { timeout: UI_TIMEOUT_MS },
  )
}

interface DictionaryResponse {
  readonly result: 'found' | 'not_found' | 'no_dictionary'
  readonly lemma: string | null
  readonly senses: readonly { readonly definition: string }[]
}

/** 面板現在選取的內容：點選與拖曳時記在 world；滑鼠停在單字上開啟的面板沒有記，改讀面板上的選取內容。 */
async function currentSelection(
  world: World,
  page: Page,
): Promise<{ text: string; type: 'word' | 'phrase' }> {
  const shown = (
    (await page.getByTestId('ext-panel-selected').textContent()) ?? ''
  ).trim()
  const recorded = world.selection
  if (recorded !== undefined && recorded.text === shown) {
    return recorded
  }
  if (shown === '') {
    throw new Error('還沒有點選或選取任何內容')
  }
  return { text: shown, type: shown.includes(' ') ? 'phrase' : 'word' }
}

/** 直接呼叫後端查詢辭典，帶面板的選取內容與類型、目前字幕語言與設定的母語。 */
async function lookUp(world: World): Promise<{
  nativeLanguage: string | null
  response: DictionaryResponse | undefined
}> {
  const page = videoPageOf(world)
  const selection = await currentSelection(world, page)
  const { nativeLanguage } = await api.settings()
  const { language } = await captionState(page)
  if (nativeLanguage === null) {
    return { nativeLanguage, response: undefined }
  }
  const query = new URLSearchParams({
    text: selection.text,
    type: selection.type,
    language,
    nativeLanguage,
  })
  const result = await api.get(`/api/dictionary?${query.toString()}`)
  expect(result.status).toBe(200)
  return { nativeLanguage, response: result.body as DictionaryResponse }
}

export async function assertPanelContent(
  world: World,
  rows: ReadonlyArray<Record<string, string>>,
): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const expected = new Map(rows.map((row) => [row['項目'], row['內容']]))
  const testIds: ReadonlyArray<readonly [string, string]> = [
    ['選取的內容', 'ext-panel-selected'],
    ['原句', 'ext-panel-sentence'],
    ['原形', 'ext-panel-lemma'],
    ['機器翻譯', 'ext-panel-translation'],
    ['翻譯的標示', 'ext-panel-translation-label'],
  ]
  for (const [item, testId] of testIds) {
    const content = expected.get(item)
    if (content !== undefined) {
      await expect(page.getByTestId(testId)).toHaveText(content, {
        timeout: UI_TIMEOUT_MS,
      })
    }
  }
  const dictionary = expected.get('辭典解釋')
  if (dictionary === '辭典沒有收錄') {
    await expect(page.getByTestId('ext-panel-dictionary-missing')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
  } else if (dictionary !== undefined) {
    await expect(
      page
        .getByTestId('ext-panel-dictionary')
        .filter({ hasText: dictionary })
        .first(),
    ).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
  }
  // 再讀確認：以面板的選取內容呼叫辭典查詢，結果與表格相符
  const { nativeLanguage, response } = await lookUp(world)
  if (nativeLanguage === null || response === undefined) {
    expect(nativeLanguage).toBeNull()
    return
  }
  if (dictionary === '辭典沒有收錄') {
    expect(response.result).toBe('not_found')
  } else if (dictionary !== undefined) {
    expect(response.senses.map((sense) => sense.definition)).toContain(
      dictionary,
    )
  }
  const lemma = expected.get('原形')
  if (lemma !== undefined) {
    expect(response.lemma).toBe(lemma)
  }
  if (expected.has('機器翻譯')) {
    expect(['not_found', 'no_dictionary']).toContain(response.result)
  }
  if (
    dictionary === undefined &&
    lemma === undefined &&
    !expected.has('機器翻譯')
  ) {
    const { language } = await captionState(page)
    const hasDictionary =
      nativeLanguage === 'zh-Hant' &&
      ['en', 'ja'].includes(language.split('-')[0])
    expect(response.result).toBe(hasDictionary ? 'found' : 'no_dictionary')
  }
}

export async function assertNoDictionary(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  for (const testId of [
    'ext-panel-dictionary',
    'ext-panel-dictionary-missing',
    'ext-panel-lemma',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
  const { nativeLanguage, response } = await lookUp(world)
  if (nativeLanguage !== null) {
    expect(response?.result).toBe('no_dictionary')
  }
}

export async function assertPanelStillOpen(world: World): Promise<void> {
  const page = videoPageOf(world)
  const selected = world.selection?.text
  await expect(panel(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  if (selected !== undefined) {
    await expect(page.getByTestId('ext-panel-selected')).toHaveText(selected)
  }
}

export async function assertPanelStillTargets(
  world: World,
  text: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(panel(page)).toBeVisible({ timeout: UI_TIMEOUT_MS })
  await expect(page.getByTestId('ext-panel-selected')).toHaveText(text)
  // 等待中的解釋沒有被捨棄
  await expect(
    page
      .getByTestId('ext-panel-ai-loading')
      .or(page.getByTestId('ext-panel-ai-result')),
  ).toBeVisible()
  // 還在等待時「請 AI 解釋」是停用的；同一次讀取判斷，避免解釋剛好在中間回來
  await expect
    .poll(
      () =>
        panel(page).evaluate((root) => {
          if (
            root.querySelector('[data-testid="ext-panel-ai-loading"]') === null
          ) {
            return true
          }
          const request = root.querySelector(
            '[data-testid="ext-panel-ai-request"]',
          )
          return request instanceof HTMLButtonElement && request.disabled
        }),
      { timeout: UI_TIMEOUT_MS },
    )
    .toBe(true)
  await expect(page.getByTestId('ext-panel-ai-error')).toHaveCount(0)
  const words = page.getByTestId('ext-subtitle-word')
  await expect(words.and(page.locator('[data-selecting="true"]'))).toHaveCount(
    0,
  )
  const sentence = await page.getByTestId('ext-panel-sentence').textContent()
  const subtitle = page.getByTestId('ext-subtitle-original')
  if (
    (await subtitle.count()) > 0 &&
    (await subtitle.textContent())?.trim() === sentence?.trim()
  ) {
    const selected = await words
      .and(page.locator('[data-selected="true"]'))
      .allTextContents()
    expect(selected.map(cleaned).join(' ')).toBe(text)
  }
}

/** 前一個動作完成後在 1 秒內關閉，而且早於 AI 解釋回來的時間；不推進插件的時鐘。 */
export async function assertPanelClosedAtOnce(world: World): Promise<void> {
  await expect(panel(videoPageOf(world))).toHaveCount(0, { timeout: 1_000 })
  const { aiRequestedAt, aiDelaySeconds } = world
  if (aiRequestedAt === undefined || aiDelaySeconds === undefined) {
    throw new Error('要先設定 AI 解釋的秒數並送出請 AI 解釋')
  }
  expect(Date.now() - aiRequestedAt).toBeLessThan(aiDelaySeconds * 1000)
}

interface ReopenWindow {
  __panelReopened?: boolean
}

/** 等到 AI 解釋原本會回來之後，面板一直沒有再出現。 */
export async function assertPanelStaysClosed(
  world: World,
  seconds: number,
): Promise<void> {
  const page = videoPageOf(world)
  // 觀察文件與插件的 open Shadow DOM，期間出現過面板就記下
  await page.evaluate(() => {
    const scope = window as unknown as ReopenWindow
    scope.__panelReopened = false
    const watched = new Set<Node>()
    const observer = new MutationObserver(() => check())
    const watch = (root: Node) => {
      if (!watched.has(root)) {
        watched.add(root)
        observer.observe(root, { subtree: true, childList: true })
      }
    }
    const check = () => {
      for (const element of document.querySelectorAll('*')) {
        const root = element.shadowRoot
        if (root !== null) {
          watch(root)
          if (root.querySelector('[data-testid="ext-panel"]') !== null) {
            scope.__panelReopened = true
          }
        }
      }
    }
    watch(document.documentElement)
    check()
  })
  await waitSeconds(world, seconds)
  expect(
    await page.evaluate(
      () => (window as unknown as ReopenWindow).__panelReopened,
    ),
  ).toBe(false)
  await expect(panel(page)).toHaveCount(0)
  // 等待涵蓋了解釋原本會回來的時間
  expect(Date.now() - (world.aiRequestedAt ?? Infinity)).toBeGreaterThan(
    (world.aiDelaySeconds ?? Infinity) * 1000,
  )
}

export async function assertPanelClosed(world: World): Promise<void> {
  await expect(panel(videoPageOf(world))).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
}

/** 服務轉送器是否連得上（插件經它連到後端）。 */
async function relayReachable(): Promise<boolean> {
  try {
    await fetch(`http://127.0.0.1:${RELAY_PORT}/api/settings`, {
      signal: AbortSignal.timeout(REACHABILITY_TIMEOUT_MS),
    })
    return true
  } catch {
    return false
  }
}

export async function assertPanelNotice(
  world: World,
  title: string,
): Promise<void> {
  const page = videoPageOf(world)
  const selection = world.selection
  switch (title) {
    case 'AI 解釋失敗': {
      await expect(page.getByTestId('ext-panel-ai-error')).toHaveText(title, {
        timeout: UI_TIMEOUT_MS,
      })
      await expect(page.getByTestId('ext-panel-ai-retry')).toBeVisible()
      // 再讀確認：直接請 AI 解釋，回應的 code 為 ai_explanation_failed
      const sentence =
        (await page.getByTestId('ext-panel-sentence').textContent()) ?? ''
      const { nativeLanguage } = await api.settings()
      const { language } = await captionState(page)
      const result = await api.post('/api/explanations', {
        text: selection?.text,
        sentence,
        language,
        nativeLanguage,
      })
      expect((result.body as { code?: string }).code).toBe(
        'ai_explanation_failed',
      )
      return
    }
    case '查詢失敗': {
      await expect(page.getByTestId('ext-panel-lookup-error')).toHaveText(
        title,
        { timeout: UI_TIMEOUT_MS },
      )
      await expect(
        page.getByTestId('ext-panel-lookup-error-detail'),
      ).toHaveText(UNREACHABLE_DETAIL)
      await expect(page.getByTestId('ext-panel-lookup-retry')).toBeVisible()
      // 再讀確認：經服務轉送器連不上，而直接呼叫後端的辭典查詢對同一個選取內容成功
      expect(await relayReachable()).toBe(false)
      const { nativeLanguage, response } = await lookUp(world)
      expect(nativeLanguage).not.toBeNull()
      expect(response).toBeDefined()
      return
    }
    case '無法翻譯這個內容': {
      await expect(page.getByTestId('ext-panel-translation-error')).toHaveText(
        title,
        { timeout: UI_TIMEOUT_MS },
      )
      await expect(page.getByTestId('ext-panel-translation')).toHaveCount(0)
      await expect(page.getByTestId('ext-panel-ai-request')).toBeVisible()
      const { response } = await lookUp(world)
      expect(response?.result).toBe('no_dictionary')
      return
    }
    case '請到網站設定母語': {
      await expect(page.getByTestId('ext-panel-no-native')).toHaveText(title, {
        timeout: UI_TIMEOUT_MS,
      })
      expect((await api.settings()).nativeLanguage).toBeNull()
      return
    }
    default:
      throw new Error(`尚未支援的解釋面板提示：${title}`)
  }
}

export async function assertMachineTranslationKept(
  world: World,
  translation: string,
): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-panel-ai-error')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  await expect(page.getByTestId('ext-panel-translation')).toHaveText(
    translation,
  )
  await expect(page.getByTestId('ext-panel-translation-label')).toBeVisible()
}

/** 通知插件測試版的翻譯器之後每次翻譯都失敗，並記下以便重新載入頁面後再通知。 */
export async function makeMachineTranslationUnavailable(
  world: World,
): Promise<void> {
  world.translatorUnavailable = true
  await sendTestCommand(videoPageOf(world), {
    target: 'translator',
    action: 'unavailable-all',
  })
}

/**
 * 通知插件測試版的翻譯器之後收到這段原文時都失敗，並記下以便載入頁面後再通知（還沒有影片分頁時只記下）。
 */
export async function makeMachineTranslationFail(
  world: World,
  text: string,
): Promise<void> {
  world.failingTexts.push(text)
  if (world.videoPage !== undefined) {
    await makeTranslatorFail(world.videoPage, text)
  }
}

export { AI_LIMIT_MS, panel, waitForLookup }
