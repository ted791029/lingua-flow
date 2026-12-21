import type { Page, Request } from '@playwright/test'
import { writeSwitch } from '../drivers/modules/字幕/SwitchDriver'
import { openSettings } from '../drivers/modules/字幕/PluginSettingsDriver'
import { clickWord } from '../drivers/modules/查詢解釋/PanelDriver'
import {
  openVideo,
  playToSentence,
  videoPageOf,
} from '../drivers/shared/VideoDriver'
import { assertFontsNotInstalled } from '../drivers/modules/網站導覽/AppearanceDriver'
import { gotoWebsite } from '../drivers/shared/WebsiteDriver'
import { expect, installDeepQuery, report, startFrom, test } from './support'

// SC-009：沒有安裝設計系統字型、也沒有連上網路時，插件的標題與內文以設計系統的字型顯示
// NFR-006、NFR-007：字型隨插件與網站提供，不向外部字型服務請求
const BUNDLED_FAMILIES = ['Courier Prime', 'Source Sans 3']
const PLUGIN_ELEMENTS = [
  ['開關', 'ext-switch'],
  ['字幕', 'ext-subtitle-original'],
  ['設定面板', 'ext-settings-panel'],
  ['解釋面板', 'ext-panel'],
] as const

/** 允許的連線：本機、假 YouTube 頁面、插件自己的資源與內嵌資料。 */
function isAllowed(request: Request): boolean {
  const url = new URL(request.url())
  if (
    ['chrome-extension:', 'data:', 'blob:', 'about:'].includes(url.protocol)
  ) {
    return true
  }
  return ['127.0.0.1', 'localhost', 'www.youtube.com'].includes(url.hostname)
}

/** 以 CDP 取得元素實際使用的平台字型（插件畫面在 shadow root 內，先取得元素的物件再轉成節點）。 */
async function platformFonts(
  page: Page,
  testId: string,
): Promise<
  Array<{ familyName: string; isCustomFont: boolean; glyphCount: number }>
> {
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('DOM.enable')
    await session.send('CSS.enable')
    const { result } = await session.send('Runtime.evaluate', {
      expression: `window.__lfDeep('[data-testid="${testId}"]')`,
    })
    if (result.objectId === undefined) {
      throw new Error(`畫面上沒有 ${testId}`)
    }
    await session.send('DOM.getDocument', { depth: 0 })
    const { nodeId } = await session.send('DOM.requestNode', {
      objectId: result.objectId,
    })
    const { fonts } = await session.send('CSS.getPlatformFontsForNode', {
      nodeId,
    })
    return fonts
  } finally {
    await session.detach()
  }
}

test('插件與網站使用隨附的字型，且沒有向外部請求字型', async ({ world }) => {
  assertFontsNotInstalled('Courier Prime、Source Sans 3')
  await startFrom(world, '設定完成')
  const requests: Request[] = []
  world.browser.context.on('request', (request) => requests.push(request))

  await writeSwitch(world, true)
  await openVideo(world, 'Morning Talk')
  const page = videoPageOf(world)
  await installDeepQuery(page)
  await playToSentence(world, 'I ate an apple this morning.')
  await clickWord(world, 'apple')
  await openSettings(world)

  const rows: string[] = []
  for (const [name, testId] of PLUGIN_ELEMENTS) {
    const fonts = await platformFonts(page, testId)
    rows.push(`${name}：${fonts.map((font) => font.familyName).join('、')}`)
    const bundled = fonts.filter(
      (font) =>
        font.isCustomFont &&
        BUNDLED_FAMILIES.some((family) => font.familyName.startsWith(family)),
    )
    expect(
      bundled.length,
      `${name} 沒有使用隨插件提供的字型（實際：${JSON.stringify(fonts)}）`,
    ).toBeGreaterThan(0)
  }
  report('SC-009 插件元素實際使用的字型', { rows: rows.join('；') })

  const website = await gotoWebsite(world, '/')
  await expect(website.getByTestId('web-page-title')).toBeVisible()
  await website.waitForLoadState('networkidle')

  const external = requests.filter((request) => !isAllowed(request))
  report('NFR-007 連到本機與假頁面以外的請求數', { count: external.length })
  expect(
    external.map((request) => request.url()),
    '不得向外部服務請求任何資源（含字型）',
  ).toEqual([])
  const fontRequests = requests.filter(
    (request) => request.resourceType() === 'font',
  )
  report('NFR-007 字型請求數（都在本機或插件內）', {
    count: fontRequests.length,
  })
})
