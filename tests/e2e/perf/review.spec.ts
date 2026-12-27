import { chooseOnCard, flipCard } from '../drivers/modules/複習/CardDriver'
import { addBulkEntries } from '../drivers/modules/單字庫/VocabularyPageDriver'
import { gotoWebsite } from '../drivers/shared/WebsiteDriver'
import { speechRecords } from '../support/fakeSpeech'
import { expect, percentile, report, startFrom, test } from './support'

// 20261225-153844/SC-001、SC-002：翻面 200 毫秒內、換下一張 1 秒內、按下發音 1 秒內開始念，各 95% 以上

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

    // 按下發音到呼叫 speak()：假的本機語音，時間在頁面內量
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
      .poll(async () => (await speechRecords(page)).length)
      .toBeGreaterThan(before)
    const calledAt = (await speechRecords(page)).at(-1)?.calledAt ?? Infinity
    const clickedAt = await page.evaluate(
      () => (window as unknown as { __speakClick: number }).__speakClick,
    )
    speaks.push(calledAt - clickedAt)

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
    ['按下發音到呼叫 speak()', speaks, 1000],
  ] as const) {
    const within = values.filter((value) => value <= limit).length
    report(name, {
      p95: Math.round(percentile(values, 0.95)),
      within: `${within}/${values.length}`,
    })
    expect(within / values.length, name).toBeGreaterThanOrEqual(0.95)
  }
})
