import { clickWord } from '../drivers/modules/查詢解釋/PanelDriver'
import { chooseOnCard, flipCard } from '../drivers/modules/複習/CardDriver'
import { addBulkEntries } from '../drivers/modules/單字庫/VocabularyPageDriver'
import {
  pluginSpeechNow,
  pluginSpeechRecords,
} from '../drivers/shared/PluginControl'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import { gotoWebsite } from '../drivers/shared/WebsiteDriver'
import { speechRecords } from '../support/fakeSpeech'
import { expect, percentile, report, startFrom, test } from './support'

// 20261225-153844/SC-001、SC-002：翻面 200 毫秒內、換下一張 1 秒內、按下發音 1 秒內開始念，各 95% 以上
// 20261230-233556/NFR-001、SC-002：單字卡片與解釋面板按下發音到開始念，95% 以上在 1 秒內（假的本機語音）

const ROUNDS = 20

test('翻面、換下一張與開始念的時間', async ({ world }) => {
  await startFrom(world, '已有單字')
  await addBulkEntries(world, '記憶中', ROUNDS, '英文', 'word')
  const page = await gotoWebsite(world, '/review')
  const text = page.getByTestId('web-review-text')
  await expect(text).toBeVisible()
  const flips: number[] = []
  const swaps: number[] = []
  const speaks: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    const current = (await text.textContent()) ?? ''

    // 按下發音到開始念：假的本機語音，時間在頁面內量
    await page.evaluate(() => {
      const scope = window as unknown as {
        __realNow: () => number
        __speakClick: number
      }
      document.addEventListener(
        'click',
        () => {
          scope.__speakClick = scope.__realNow()
        },
        { capture: true, once: true },
      )
    })
    const before = (await speechRecords(page)).length
    await page.getByTestId('web-review-speak').click()
    await expect
      .poll(async () => {
        const records = await speechRecords(page)
        return records.length > before && records.at(-1)?.startedAt !== null
      })
      .toBe(true)
    const startedAt = (await speechRecords(page)).at(-1)?.startedAt ?? Infinity
    const clickedAt = await page.evaluate(
      () => (window as unknown as { __speakClick: number }).__speakClick,
    )
    speaks.push(startedAt - clickedAt)

    await flipCard(world, current)
    flips.push(
      (world.flipTiming?.shownAt ?? Infinity) -
        (world.flipTiming?.clickedAt ?? 0),
    )
    await chooseOnCard(world, current, '記得')
    swaps.push(
      (world.swapTiming?.shownAt ?? Infinity) -
        (world.swapTiming?.clickedAt ?? 0),
    )
  }
  for (const [name, values, limit] of [
    ['翻面', flips, 200],
    ['保存後換下一張', swaps, 1000],
    ['單字卡片按下發音到開始念', speaks, 1000],
  ] as const) {
    const within = values.filter((value) => value <= limit).length
    report(name, {
      p95: Math.round(percentile(values, 0.95)),
      within: `${within}/${values.length}`,
    })
    expect(within / values.length, name).toBeGreaterThanOrEqual(0.95)
  }
})

test('解釋面板按下發音到開始念的時間', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await clickWord(world, 'apple')
  const speaks: number[] = []
  for (let round = 0; round < ROUNDS; round += 1) {
    const before = (await pluginSpeechRecords(page)).length
    // 點按前取時間：量到的值包含點按本身，只會偏長
    const pressedAt = await pluginSpeechNow(page)
    await page.getByTestId('ext-panel-speak').click()
    await expect
      .poll(async () => {
        const records = await pluginSpeechRecords(page)
        return records.length > before && records.at(-1)?.startedAt !== null
      })
      .toBe(true)
    const record = (await pluginSpeechRecords(page)).at(-1)
    expect(record?.voice?.local).toBe(true)
    speaks.push((record?.startedAt ?? Infinity) - pressedAt)
  }
  const within = speaks.filter((value) => value <= 1000).length
  report('解釋面板按下發音到開始念', {
    p95: Math.round(percentile(speaks, 0.95)),
    within: `${within}/${speaks.length}`,
  })
  expect(within / speaks.length).toBeGreaterThanOrEqual(0.95)
})
