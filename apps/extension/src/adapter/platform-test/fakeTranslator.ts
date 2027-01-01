import type {
  MachineTranslation,
  MachineTranslationRequest,
  MachineTranslator,
} from 'core'
import { onTestCommand } from './testControl'
// 測試版的翻譯依 tests/e2e/fixtures 給出（dsl.md「插件字幕顯示下列內容」）；只打包進測試版
import fixtureTranslations from '../../../../../tests/e2e/fixtures/translations.json'

const FIXTURES: Readonly<Record<string, Readonly<Record<string, string>>>> =
  fixtureTranslations

function pairKey(sourceLanguage: string, targetLanguage: string): string {
  return `${sourceLanguage}>${targetLanguage}`
}

/**
 * 測試版的翻譯器：測試以 `translator.set` 指定句子的翻譯、以 `translator.unavailable` 指定無法翻譯的語言組合、
 * 以 `translator.fail-text` 指定翻譯失敗的原文；
 * 沒有指定的句子固定翻成「原文（目標語言）」，讓重複執行的結果一致（NFR-016）。
 */
export class FakeTranslator implements MachineTranslator {
  private readonly translations = new Map<string, string>()
  private readonly unavailablePairs = new Set<string>()
  private readonly failedTexts = new Set<string>()
  private allUnavailable = false

  setTranslation(
    text: string,
    targetLanguage: string,
    translation: string,
  ): void {
    this.translations.set(`${targetLanguage}|${text}`, translation)
  }

  setUnavailable(sourceLanguage: string, targetLanguage: string): void {
    this.unavailablePairs.add(pairKey(sourceLanguage, targetLanguage))
  }

  setFailed(text: string): void {
    this.failedTexts.add(text)
  }

  setAllUnavailable(): void {
    this.allUnavailable = true
  }

  reset(): void {
    this.allUnavailable = false
    this.translations.clear()
    this.failedTexts.clear()
    this.unavailablePairs.clear()
  }

  async canTranslate(
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<boolean> {
    return !this.unavailablePairs.has(pairKey(sourceLanguage, targetLanguage))
  }

  async translate(
    request: MachineTranslationRequest,
  ): Promise<MachineTranslation> {
    if (this.allUnavailable || this.failedTexts.has(request.text)) {
      return { status: 'failed' }
    }
    if (
      this.unavailablePairs.has(
        pairKey(request.sourceLanguage, request.targetLanguage),
      )
    ) {
      return { status: 'unavailable' }
    }
    const text =
      this.translations.get(`${request.targetLanguage}|${request.text}`) ??
      FIXTURES[request.targetLanguage]?.[request.text] ??
      `${request.text}（${request.targetLanguage}）`
    return { status: 'translated', text }
  }
}

export const fakeTranslator = new FakeTranslator()

onTestCommand('translator', (command) => {
  if (command.action === 'set') {
    fakeTranslator.setTranslation(
      String(command.text),
      String(command.targetLanguage),
      String(command.translation),
    )
  } else if (command.action === 'unavailable') {
    fakeTranslator.setUnavailable(
      String(command.sourceLanguage),
      String(command.targetLanguage),
    )
  } else if (command.action === 'fail-text') {
    fakeTranslator.setFailed(String(command.text))
  } else if (command.action === 'unavailable-all') {
    fakeTranslator.setAllUnavailable()
  } else if (command.action === 'reset') {
    fakeTranslator.reset()
  }
})

/** 與正式版 adapter/translator/chrome/ChromeTranslator.ts 相同的工廠名稱，由別名 `#translator` 替換。 */
export function createTranslator(): MachineTranslator {
  return fakeTranslator
}
