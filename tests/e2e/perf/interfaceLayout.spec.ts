import type { Page } from '@playwright/test'
import { closePanel, clickWord } from '../drivers/modules/查詢解釋/PanelDriver'
import {
  closeSettings,
  openSettings,
} from '../drivers/modules/字幕/PluginSettingsDriver'
import { playThroughSentence } from '../drivers/modules/跟讀/SentenceStopDriver'
import {
  closeShadowing,
  openShadowing,
} from '../drivers/modules/跟讀/ShadowingSwitchDriver'
import { addBulkEntries } from '../drivers/modules/單字庫/VocabularyPageDriver'
import { api } from '../drivers/shared/ApiClient'
import { entryOf } from '../drivers/shared/entries'
import {
  controlMicrophone,
  saySpeech,
  sendTestCommand,
} from '../drivers/shared/PluginControl'
import { builtInTranslation } from '../drivers/shared/interfaceTranslations'
import {
  dragToSentence,
  openVideo,
  playToSentence,
  reloadVideoPageAsUser,
  videoPageOf,
} from '../drivers/shared/VideoDriver'
import { gotoWebsite, openSettingsPage } from '../drivers/shared/WebsiteDriver'
import type { World } from '../drivers/shared/World'
import { walkReviewScreens, walkTranslationScreen } from './reviewScreens'
import { expect, installDeepQuery, report, startFrom, test } from './support'

// 20261225-153802/NFR-005：5 種內建語言的介面文字在每個畫面都完整顯示，不被切掉、不互相重疊
// 20261225-153802/NFR-007：中日韓文字使用該語言慣用的字形

/** 當前學習語言是英文，母語不能是英文；母語是還沒有介面翻譯的法文時，介面以英文顯示。 */
const LANGUAGES = [
  {
    tag: 'zh-Hant',
    native: 'zh-Hant',
    fonts: /JhengHei|正黑體|PingFang TC|Sans TC/,
  },
  { tag: 'zh-Hans', native: 'zh-Hans', fonts: /YaHei|PingFang SC|Sans SC/ },
  { tag: 'en', native: 'fr', fonts: null },
  { tag: 'ja', native: 'ja', fonts: /Yu Gothic|Meiryo|Hiragino|Sans JP/ },
  { tag: 'ko', native: 'ko', fonts: /Malgun|Apple SD|Sans KR/ },
] as const

/** 網站的寬版與窄版（側邊選單排在內容上方）。 */
const WEBSITE_WIDTHS = [1280, 480] as const
const MODES = ['一般', '劇院', '全螢幕'] as const
const SENTENCE = 'I ate an apple this morning.'
const SHADOWING_SENTENCE = 'we walk to the old park.'

/** `selector` 底下放不下的文字與互相重疊的按鈕；可穿過 shadow root，每一項寫出元素與原因。 */
function layoutProblems(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((target) => {
    /** 捨入誤差（像素）。 */
    const tolerance = 1
    const deepAll = (
      window as unknown as { __lfDeepAll(selector: string): Element[] }
    ).__lfDeepAll
    const root = deepAll(target)[0]
    if (root === undefined) {
      return [`畫面上沒有 ${target}`]
    }
    const describe = (element: Element) =>
      `${element.getAttribute('data-testid') ?? element.tagName}「${(element.textContent ?? '').trim().slice(0, 40)}」`
    const isShown = (element: Element) => {
      const box = element.getBoundingClientRect()
      // 只給螢幕閱讀器讀的文字縮成 1 像素
      return (
        box.width > 1 &&
        box.height > 1 &&
        getComputedStyle(element).visibility !== 'hidden'
      )
    }
    const hasOwnText = (element: Element) =>
      [...element.childNodes].some(
        (node) =>
          node.nodeType === Node.TEXT_NODE &&
          (node.textContent ?? '').trim() !== '',
      )
    const blockOf = (element: Element): Element =>
      element.clientWidth === 0 && element.parentElement !== null
        ? blockOf(element.parentElement)
        : element
    const area = root.getBoundingClientRect()
    const all = [root, ...root.querySelectorAll('*')].filter(isShown)
    const problems: string[] = []
    for (const element of all) {
      if (element.tagName === 'OPTION' || !hasOwnText(element)) {
        continue
      }
      const block = blockOf(element)
      const style = getComputedStyle(block)
      const box = element.getBoundingClientRect()
      if (block.scrollWidth > block.clientWidth + tolerance) {
        problems.push(
          `${describe(element)} 太寬：${block.scrollWidth} > ${block.clientWidth}`,
        )
      }
      if (
        style.overflowY === 'hidden' &&
        block.scrollHeight > block.clientHeight + tolerance
      ) {
        problems.push(
          `${describe(element)} 太高：${block.scrollHeight} > ${block.clientHeight}`,
        )
      }
      if (style.textOverflow === 'ellipsis') {
        problems.push(`${describe(element)} 以省略號截斷`)
      }
      if (
        box.left < area.left - tolerance ||
        box.right > area.right + tolerance
      ) {
        problems.push(`${describe(element)} 左右超出 ${target}`)
      }
    }
    // 原生下拉選單的 scrollWidth 不反映被切掉的文字，改和只放一個選項、不受擠壓的同樣式選單比寬度
    for (const element of all) {
      if (!(element instanceof HTMLSelectElement)) {
        continue
      }
      const width = element.getBoundingClientRect().width
      for (const option of element.options) {
        const probe = element.cloneNode(false) as HTMLSelectElement
        probe.removeAttribute('data-testid')
        probe.append(option.cloneNode(true))
        probe.style.cssText =
          'position: absolute; width: auto; min-width: 0; max-width: none; visibility: hidden'
        element.after(probe)
        const needed = probe.getBoundingClientRect().width
        probe.remove()
        if (needed > width + tolerance) {
          problems.push(
            `${element.getAttribute('data-testid') ?? element.tagName} 的選項「${option.text}」放不下：需要 ${Math.round(needed)}，只有 ${Math.round(width)}`,
          )
        }
      }
    }
    const controls = all.filter((element) =>
      ['BUTTON', 'SELECT', 'INPUT', 'A'].includes(element.tagName),
    )
    controls.forEach((first, index) => {
      for (const second of controls.slice(index + 1)) {
        if (first.contains(second) || second.contains(first)) {
          continue
        }
        const a = first.getBoundingClientRect()
        const b = second.getBoundingClientRect()
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        if (width > tolerance && height > tolerance) {
          problems.push(`${describe(first)} 與 ${describe(second)} 重疊`)
        }
      }
    })
    return problems
  }, selector)
}

/** `selector` 的元素實際使用的電腦內建字型。 */
async function systemFonts(page: Page, selector: string): Promise<string[]> {
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('DOM.enable')
    await session.send('CSS.enable')
    const { result } = await session.send('Runtime.evaluate', {
      expression: `window.__lfDeep(${JSON.stringify(selector)})`,
    })
    if (result.objectId === undefined) {
      throw new Error(`畫面上沒有 ${selector}`)
    }
    await session.send('DOM.getDocument', { depth: 0 })
    const { nodeId } = await session.send('DOM.requestNode', {
      objectId: result.objectId,
    })
    const { fonts } = await session.send('CSS.getPlatformFontsForNode', {
      nodeId,
    })
    return fonts
      .filter((font) => !font.isCustomFont)
      .map((font) => font.familyName)
  } finally {
    await session.detach()
  }
}

async function switchMode(
  page: Page,
  mode: (typeof MODES)[number],
): Promise<void> {
  if (mode === '劇院') {
    await page.locator('.ytp-size-button').click()
  } else if (mode === '全螢幕') {
    await page.locator('.ytp-fullscreen-button').click()
    await page.waitForFunction(() => document.fullscreenElement !== null)
  }
}

async function removeEntry(text: string): Promise<void> {
  const { id } = await entryOf(text)
  expect((await api.delete(`/api/vocabulary/${id}`)).status).toBe(204)
}

async function changeNativeLanguage(tag: string): Promise<void> {
  const result = await api.put('/api/settings/native-language', {
    nativeLanguage: tag,
  })
  expect(result.status).toBe(200)
}

for (const { tag, native, fonts } of LANGUAGES) {
  const title = (code: string) => builtInTranslation(tag)[code] ?? ''
  const id = (testId: string) => `[data-testid="${testId}"]`

  /** 找到的問題，寫出畫面；全部檢查完才判定，一次列出所有要修正的地方。 */
  const collector = () => {
    const problems: string[] = []
    let screens = 0
    return {
      async check(page: Page, screen: string, selector: string) {
        screens += 1
        const found = await layoutProblems(page, selector)
        problems.push(...found.map((one) => `${tag} ${screen}：${one}`))
      },
      finish(name: string) {
        report(`NFR-005 ${name}`, {
          language: tag,
          screens,
          problems: problems.length,
        })
        expect(problems).toEqual([])
      },
    }
  }

  const expectFont = async (page: Page, selector: string) => {
    if (fonts === null) {
      return
    }
    const used = await systemFonts(page, selector)
    report('NFR-007 中日韓文字的字型', { language: tag, used: used.join('、') })
    expect(used.length, `${tag} ${selector} 沒有使用中日韓字型`).toBe(1)
    expect(used[0]).toMatch(fonts)
  }

  test(`網站的介面文字完整顯示：${tag}`, async ({ world }) => {
    await startFrom(world, '已有單字')
    await changeNativeLanguage(native)
    const { check, finish } = collector()
    for (const width of WEBSITE_WIDTHS) {
      const open = async (path: string, ready: string): Promise<Page> => {
        const page =
          path === '/settings'
            ? await openSettingsPage(world)
            : await gotoWebsite(world, path)
        await page.setViewportSize({ width, height: 720 })
        await expect(page.getByTestId(ready).first()).toBeVisible()
        await page.waitForLoadState('networkidle')
        await installDeepQuery(page)
        return page
      }
      const home = await open('/', 'web-page-title')
      await expect(home.getByTestId('web-page-title')).toHaveText(
        title('website.nav.home'),
      )
      await check(home, `首頁 ${width}px`, 'body')
      const vocabulary = await open('/vocabulary', 'web-page-title')
      await check(vocabulary, `單字庫 ${width}px`, 'body')
      const settings = await open('/settings', 'web-page-title')
      await check(settings, `設定頁 ${width}px`, 'body')
      await expectFont(settings, id('web-page-title'))

      const checkReview = async (page: Page, screen: string) => {
        await installDeepQuery(page)
        await check(page, `${screen} ${width}px`, 'body')
      }
      await walkReviewScreens(world, checkReview)
      await walkTranslationScreen(world, checkReview)
    }
    finish('網站的介面文字')
  })

  test(`插件的介面文字完整顯示：${tag}`, async ({ world }) => {
    await startFrom(world, '觀看英文影片')
    await changeNativeLanguage(native)
    const { check, finish } = collector()
    await addBulkEntries(world, '記憶中', 10, '英文', 'word')
    for (const mode of MODES) {
      await openPlugin(world, 'Morning Talk')
      const page = videoPageOf(world)
      await switchMode(page, mode)
      await openSettings(world)
      await expect(page.getByTestId('ext-settings-title')).toHaveText(
        title('extension.settings.title'),
      )
      await check(page, `${mode}模式的設定面板`, id('ext-settings-panel'))
      await expectFont(page, id('ext-settings-title'))
      // 聽力干擾：選「噪音」（多出噪音音量），與無法使用高斯模糊的訊息
      const interference = page.getByTestId('ext-settings-interference')
      await interference.selectOption('noise')
      await expect(page.getByTestId('ext-settings-noise-volume')).toBeVisible()
      await check(page, `${mode}模式選噪音的設定面板`, id('ext-settings-panel'))
      await sendTestCommand(page, { target: 'videoSound', action: 'fail' })
      await interference.selectOption('blur')
      await expect(page.getByTestId('ext-settings-blur-error')).toContainText(
        title('extension.settings.blurFailed'),
      )
      await check(
        page,
        `${mode}模式無法使用高斯模糊的設定面板`,
        id('ext-settings-panel'),
      )
      await sendTestCommand(page, { target: 'videoSound', action: 'restore' })
      // 選「高斯模糊」（顯示模糊程度）；重新選一次，恢復後才會再嘗試模糊
      await interference.selectOption('off')
      await interference.selectOption('blur')
      await expect(page.getByTestId('ext-settings-blur-level')).toBeVisible()
      await expect(page.getByTestId('ext-settings-blur-error')).toHaveCount(0)
      await check(
        page,
        `${mode}模式選高斯模糊的設定面板`,
        id('ext-settings-panel'),
      )
      await interference.selectOption('off')
      await closeSettings(world)
      await playToSentence(world, SENTENCE)
      await clickWord(world, 'apple')
      await expect(page.getByTestId('ext-panel')).toBeVisible()
      await expect(page.getByTestId('ext-panel-lookup-loading')).toHaveCount(0)
      await check(page, `${mode}模式的解釋面板`, id('ext-panel'))
      await closePanel(world)

      // 當天加入較多的提醒：今天已加入 10 個，再從面板加入第 11 個
      await clickWord(world, 'ate')
      await expect(page.getByTestId('ext-panel-lookup-loading')).toHaveCount(0)
      await page.getByTestId('ext-panel-add-memorizing').click()
      await expect(page.getByTestId('ext-panel-daily-pace')).toBeVisible()
      await check(page, `${mode}模式加入個數提醒的解釋面板`, id('ext-panel'))
      await closePanel(world)
      await removeEntry('ate')

      await openPlugin(world, 'Shadowing Drill')
      await switchMode(page, mode)
      await controlMicrophone(page, 'allow')
      await openShadowing(world)
      // 跟讀開啟時選單下方的說明；同時選「噪音」，讓面板的內容最多
      await openSettings(world)
      await interference.selectOption('noise')
      await expect(
        page.getByTestId('ext-settings-interference-note'),
      ).toHaveText(title('extension.settings.interferenceShadowing'))
      await check(
        page,
        `${mode}模式跟讀開啟時的設定面板`,
        id('ext-settings-panel'),
      )
      await interference.selectOption('off')
      await closeSettings(world)
      // 切換播放器模式時影片繼續播放，回到這一句的開頭才會在句尾停下
      await dragToSentence(world, SHADOWING_SENTENCE)
      await playThroughSentence(world, SHADOWING_SENTENCE)
      await expect(page.getByTestId('ext-shadowing-actions')).toBeVisible()
      await check(page, `${mode}模式的跟讀提示與按鈕列`, id('ext-shadowing'))
      await page.keyboard.press('q')
      await expect(page.getByTestId('ext-recording')).toBeVisible()
      await check(page, `${mode}模式錄音中的按鈕列`, id('ext-shadowing'))
      await saySpeech(page, 'we walk to the park')
      await page.keyboard.press('q')
      await expect(page.getByTestId('ext-recording')).toHaveCount(0)
      await check(page, `${mode}模式錄音後的按鈕列`, id('ext-shadowing'))
      await page.keyboard.press('r')
      await expect(page.getByTestId('ext-shadowing-result')).toBeVisible()
      await check(page, `${mode}模式的跟讀結果`, id('ext-shadowing'))
      await closeShadowing(world)
    }
    finish('插件的介面文字')
  })
}

/** 重新載入影片頁：離開劇院與全螢幕模式，插件換成目前的介面語言。 */
async function openPlugin(world: World, video: string): Promise<void> {
  await openVideo(world, video)
  await reloadVideoPageAsUser(world)
  await installDeepQuery(videoPageOf(world))
}
