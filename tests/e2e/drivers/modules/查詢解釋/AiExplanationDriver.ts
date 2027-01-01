import { expect } from '@playwright/test'
import { control } from '../../../support/control'
import { fakeExplanation } from '../../../support/fakeClaudeApi'
import { api } from '../../shared/ApiClient'
import { advancePluginClock } from '../../shared/PluginControl'
import { languageTag } from '../../shared/languages'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import type { World } from '../../shared/World'
import { AI_LIMIT_MS, waitForLookup } from './PanelDriver'

export async function makeAiUnavailable(): Promise<void> {
  await control.setClaudeMode('error')
}

export async function makeAiAvailable(): Promise<void> {
  await control.setClaudeMode('success')
}

async function waitForAiOutcome(world: World): Promise<void> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-panel-ai-loading')).toHaveCount(0, {
    timeout: UI_TIMEOUT_MS,
  })
  await expect(
    page
      .getByTestId('ext-panel-ai-result')
      .or(page.getByTestId('ext-panel-ai-error')),
  ).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
}

export async function requestAi(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.getByTestId('ext-panel-ai-request').click()
  world.aiRequestedOn = 'video'
  await waitForAiOutcome(world)
}

export async function retryAi(world: World): Promise<void> {
  const page = videoPageOf(world)
  await page.getByTestId('ext-panel-ai-retry').click()
  await waitForAiOutcome(world)
}

export async function assertNoAiExplanation(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const assertAbsent = async (): Promise<void> => {
    await expect(page.getByTestId('ext-panel-ai-request')).toBeVisible({
      timeout: UI_TIMEOUT_MS,
    })
    for (const testId of [
      'ext-panel-ai-loading',
      'ext-panel-ai-result',
      'ext-panel-ai-error',
    ]) {
      await expect(page.getByTestId(testId)).toHaveCount(0)
    }
  }
  await assertAbsent()
  // 推進插件時鐘超過 AI 時限後再讀一次，仍然沒有 AI 解釋
  await advancePluginClock(page, AI_LIMIT_MS + 1_000)
  await assertAbsent()
}

export async function assertAiExplanation(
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
  // 再讀確認：以面板的選取內容、原句、字幕語言與母語直接請 AI 解釋，解釋與面板相同
  const { language: captionLanguage } = await captionState(page)
  const response = await api.post('/api/explanations', {
    text: selected,
    sentence,
    language: captionLanguage,
    nativeLanguage: tag,
  })
  expect(response.status).toBe(200)
  expect((response.body as { explanation: string }).explanation).toBe(
    (await result.textContent()) ?? '',
  )
}

const LOOKUP_RESULTS = [
  'ext-panel-dictionary',
  'ext-panel-dictionary-missing',
  'ext-panel-translation',
  'ext-panel-translation-error',
  'ext-panel-lookup-error',
  'ext-panel-no-native',
]

/** 解釋面板不能請 AI 解釋：解釋區已呈現，沒有請 AI 解釋鈕，也沒有 AI 載入、結果或錯誤。 */
export async function assertCannotRequestAi(world: World): Promise<void> {
  const page = videoPageOf(world)
  await waitForLookup(page)
  const results = LOOKUP_RESULTS.map((testId) =>
    page.getByTestId(testId).first(),
  )
  await expect(results.reduce((a, b) => a.or(b))).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  for (const testId of [
    'ext-panel-ai-request',
    'ext-panel-ai-loading',
    'ext-panel-ai-result',
    'ext-panel-ai-error',
  ]) {
    await expect(page.getByTestId(testId)).toHaveCount(0)
  }
}
