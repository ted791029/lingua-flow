import { expect, type Page } from '@playwright/test'
import { settleFrames, UI_TIMEOUT_MS } from './VideoDriver'

/**
 * 設定面板中「百分比＋滑桿」一組的拖曳（dsl.md「把噪音音量調到」「把模糊程度調到」）。
 * `testId` 是百分比文字的 testid，滑桿是它加上 `-slider`。
 */
function sliderOf(page: Page, testId: string) {
  return page.getByTestId(`${testId}-slider`)
}

export async function sliderPercent(
  page: Page,
  testId: string,
): Promise<number> {
  const text = await page.getByTestId(testId).textContent()
  return Number((text ?? '').replace('%', ''))
}

/** 百分比文字與滑桿的值都是 `percent`。 */
export async function expectSliderPercent(
  page: Page,
  testId: string,
  percent: number,
): Promise<void> {
  const options = { timeout: UI_TIMEOUT_MS }
  await expect(page.getByTestId(testId)).toHaveText(`${percent}%`, options)
  await expect(sliderOf(page, testId)).toHaveValue(String(percent), options)
}

/** 在目前的圓鈕上按下，回傳滑桿的範圍與按下的高度。 */
async function grabThumb(page: Page, testId: string) {
  const slider = sliderOf(page, testId)
  await slider.scrollIntoViewIfNeeded()
  const box = await slider.boundingBox()
  if (box === null) {
    throw new Error(`找不到滑桿 ${testId}-slider`)
  }
  const value = Number(await slider.inputValue())
  const y = box.y + box.height / 2
  // 圓鈕中心在兩端各內縮約半個圓鈕寬
  const x = box.x + 6 + ((box.width - 12) * value) / 100
  await page.mouse.move(x, y)
  await page.mouse.down()
  return { box, y }
}

export async function dragSliderTo(
  page: Page,
  testId: string,
  percent: number,
): Promise<void> {
  const { box, y } = await grabThumb(page, testId)
  let x = box.x + 6 + ((box.width - 12) * percent) / 100
  await page.mouse.move(x, y, { steps: 5 })
  for (let step = 0; step < 40; step += 1) {
    const current = await sliderPercent(page, testId)
    if (current === percent) {
      break
    }
    x += current < percent ? 1 : -1
    await page.mouse.move(x, y)
  }
  await page.mouse.up()
  // 軌道太短、對不到時以方向鍵補
  for (let step = 0; step < 100; step += 1) {
    const current = await sliderPercent(page, testId)
    if (current === percent) {
      break
    }
    await sliderOf(page, testId).press(
      current < percent ? 'ArrowRight' : 'ArrowLeft',
    )
  }
  await expect(page.getByTestId(testId)).toHaveText(`${percent}%`, {
    timeout: UI_TIMEOUT_MS,
  })
}

export async function dragSliderToEnd(
  page: Page,
  testId: string,
  direction: 'left' | 'right',
): Promise<void> {
  const { box, y } = await grabThumb(page, testId)
  const x = direction === 'right' ? box.x + box.width + 20 : box.x - 20
  await page.mouse.move(x, y, { steps: 5 })
  await page.mouse.up()
  await settleFrames(page)
}
