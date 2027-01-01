import { expect } from '@playwright/test'
import { api } from '../../shared/ApiClient'
import { languageTag } from '../../shared/languages'
import {
  captionState,
  UI_TIMEOUT_MS,
  videoPageOf,
} from '../../shared/VideoDriver'
import { websitePageOf } from '../../shared/WebsiteDriver'
import type { World } from '../../shared/World'
import { fixtureSentences, lastClaudePrompt } from './HoverDriver'

interface Request {
  readonly text: string
  readonly sentence: string
  readonly language: string
  readonly nativeLanguage: string
  readonly context?: {
    previousSentence: string | null
    subtitleSentence: string
    nextSentence: string | null
  }
}

async function videoRequest(world: World): Promise<Request> {
  const page = videoPageOf(world)
  await expect(page.getByTestId('ext-panel-ai-result')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const text =
    (await page.getByTestId('ext-panel-selected').textContent()) ?? ''
  const sentence =
    (await page.getByTestId('ext-panel-sentence').textContent()) ?? ''
  const { language } = await captionState(page)
  const sentences = await fixtureSentences(world)
  const index = sentences.findIndex((item) => item.includes(sentence))
  const settings = await api.settings()
  return {
    text,
    sentence,
    language,
    nativeLanguage: settings.nativeLanguage ?? languageTag('繁體中文'),
    context:
      index < 0
        ? undefined
        : {
            previousSentence: sentences[index - 1] ?? null,
            subtitleSentence: sentences[index],
            nextSentence: sentences[index + 1] ?? null,
          },
  }
}

async function websiteRequest(world: World): Promise<Request> {
  const page = await websitePageOf(world)
  await expect(page.getByTestId('web-explain-ai-result')).toBeVisible({
    timeout: UI_TIMEOUT_MS,
  })
  const sentence = (
    (await page.getByTestId('web-explain-ai-sentence').textContent()) ?? ''
  ).trim()
  const settings = await api.settings()
  return {
    text:
      world.explained ??
      (await page.getByTestId('web-review-text').textContent()) ??
      '',
    sentence,
    language: settings.learningLanguage ?? '',
    nativeLanguage: settings.nativeLanguage ?? '',
  }
}

/** 最近一次送給 AI 的內容含依據的句子、沒有換人說話的符號；直接以同樣的內容呼叫時送出的相同。 */
export async function assertAiReceivedNoSpeakerMarks(
  world: World,
): Promise<void> {
  if (world.aiRequestedOn === undefined) {
    throw new Error('還沒有請 AI 解釋')
  }
  const request =
    world.aiRequestedOn === 'video'
      ? await videoRequest(world)
      : await websiteRequest(world)
  const prompt = await lastClaudePrompt()
  expect(prompt).toContain(request.sentence)
  expect(prompt).not.toMatch(/[>＞]{2,}/)
  // 再讀確認
  const response = await api.post('/api/explanations', request)
  expect(response.status).toBe(200)
  expect(await lastClaudePrompt()).toBe(prompt)
}
