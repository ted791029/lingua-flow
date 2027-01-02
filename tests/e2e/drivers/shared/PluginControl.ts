import type { Page } from '@playwright/test'
import type { FakeSpeechConfig, SpeechRecord } from '../../support/fakeSpeech'

/** 插件測試版的時鐘，在最近一次載入的頁面中重置為這個固定的時間（擬定，讓「今天」「本週」每次執行都相同）。 */
export const FIXED_NOW = new Date('2026-12-16T10:00:00+08:00').getTime()

/** 以頁面的 `linguaflow-test` 事件控制插件測試版內容腳本中的假模組（apps/extension/src/adapter/platform-test/testControl.ts）。 */
export async function sendTestCommand(
  page: Page,
  command: Record<string, unknown>,
): Promise<void> {
  await page.evaluate((detail) => {
    document.dispatchEvent(new CustomEvent('linguaflow-test', { detail }))
  }, JSON.stringify(command))
}

export function setPluginClock(page: Page, epochMs: number): Promise<void> {
  return sendTestCommand(page, { target: 'clock', action: 'set', epochMs })
}

export function advancePluginClock(page: Page, ms: number): Promise<void> {
  return sendTestCommand(page, { target: 'clock', action: 'advance', ms })
}

/** 插件測試版的翻譯器之後每次翻譯都失敗。 */
export function makeTranslatorUnavailable(page: Page): Promise<void> {
  return sendTestCommand(page, {
    target: 'translator',
    action: 'unavailable-all',
  })
}

/** 插件測試版的翻譯器之後每次收到這段原文時都失敗，其他原文照常翻譯。 */
export function makeTranslatorFail(page: Page, text: string): Promise<void> {
  return sendTestCommand(page, {
    target: 'translator',
    action: 'fail-text',
    text,
  })
}

/** 假麥克風寫在 `html` 元素上的狀態（adapter/platform-test/fakeMicrophone.ts）。 */
export interface MicrophoneState {
  readonly permission: 'granted' | 'denied' | 'prompt'
  readonly available: boolean
  readonly pendingRequests: number
  readonly capturing: boolean
  readonly startCount: number
  readonly stopCount: number
}

/** 狀態從沒改變過時沒有這個屬性，等同剛重設的假麥克風。 */
export function microphoneState(page: Page): Promise<MicrophoneState> {
  return page.evaluate(() => {
    const text = document.documentElement.getAttribute(
      'data-linguaflow-microphone',
    )
    return text === null
      ? {
          permission: 'prompt' as const,
          available: true,
          pendingRequests: 0,
          capturing: false,
          startCount: 0,
          stopCount: 0,
        }
      : (JSON.parse(text) as MicrophoneState)
  })
}

export function controlMicrophone(
  page: Page,
  action: 'allow' | 'deny' | 'unplug' | 'reset',
): Promise<void> {
  return sendTestCommand(page, { target: 'microphone', action })
}

export function controlSpeech(
  page: Page,
  action: 'disconnect' | 'reconnect' | 'reset',
): Promise<void> {
  return sendTestCommand(page, { target: 'speech', action })
}

/** 假語音辨識送出聽到的文字。 */
export function saySpeech(page: Page, text: string): Promise<void> {
  return sendTestCommand(page, { target: 'speech', action: 'say', text })
}

/** 有可用的麥克風、還沒回答過權限要求，語音辨識服務連得上。 */
export async function resetShadowingFakes(page: Page): Promise<void> {
  await controlMicrophone(page, 'reset')
  await controlSpeech(page, 'reset')
}

/** 設定插件的假的發音（adapter/platform-test/fakeSpeech.ts）；重新載入的頁面要再設定一次。 */
export function configurePluginSpeech(
  page: Page,
  config: FakeSpeechConfig,
): Promise<void> {
  return sendTestCommand(page, {
    target: 'voice',
    action: 'configure',
    config,
  })
}

/** 這個影片分頁載入以來的發音紀錄。 */
export function pluginSpeechRecords(page: Page): Promise<SpeechRecord[]> {
  return page.evaluate(
    () =>
      JSON.parse(
        document.documentElement.getAttribute('data-linguaflow-speech') ?? '[]',
      ) as SpeechRecord[],
  )
}

/** 和插件發音紀錄同一個基準的真實時間。 */
export async function pluginSpeechNow(page: Page): Promise<number> {
  await sendTestCommand(page, { target: 'voice', action: 'now' })
  return page.evaluate(() =>
    Number(document.documentElement.getAttribute('data-linguaflow-speech-now')),
  )
}
