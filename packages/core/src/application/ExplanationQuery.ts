import { AiExplanation, DictionaryExplanation } from '../domain/explanation'
import type { ExplanationContext } from '../domain/ExplanationContext'
import { Language } from '../domain/Language'
import type { Selection } from '../domain/selection'
import { Transcription } from '../domain/Transcription'
import type { AiExplainer } from './port/AiExplainer'
import type { DictionaryLookup } from './port/DictionaryLookup'
import type { ExplanationDisplay } from './port/ExplanationDisplay'
import type { MachineTranslator } from './port/MachineTranslator'

export interface ExplanationQueryPorts {
  readonly dictionary: DictionaryLookup
  readonly translator: MachineTranslator
  readonly aiExplainer: AiExplainer
}

/** 查詢的結果：有辭典的解釋（含沒有收錄）、字幕語言與母語相同而不查詢，或失敗與已改選其他內容。 */
export type LookUpOutcome =
  | { readonly kind: 'explained'; readonly explanation: DictionaryExplanation }
  | { readonly kind: 'skipped' }
  | { readonly kind: 'failed' }

/**
 * 解釋面板的查詢（UI-03）：以選取的內容查母語辭典，沒有可用的辭典或沒有收錄時改以機器翻譯代替並標示；
 * 使用者按下才請 AI 解釋。目前選取的內容改變時，`isCurrent` 回傳 false，先前的結果就不再更新畫面。
 */
export class ExplanationQuery {
  constructor(private readonly ports: ExplanationQueryPorts) {}

  /**
   * 查詢辭典並顯示結果；機器翻譯在回傳後才完成。已設定母語時一律提供請 AI 解釋；
   * 字幕語言與母語相同時不查詢、不顯示機器翻譯（S21）。
   */
  async lookUp(
    selection: Selection,
    nativeLanguage: string,
    display: ExplanationDisplay,
    isCurrent: () => boolean,
  ): Promise<LookUpOutcome> {
    display.showAskAi()
    if (
      new Language(selection.language).isSameAs(new Language(nativeLanguage))
    ) {
      return { kind: 'skipped' }
    }
    display.showLoading('dictionary')
    const outcome = await this.ports.dictionary.lookUp({
      text: selection.text,
      type: selection.type,
      language: selection.language,
      nativeLanguage,
    })
    if (!isCurrent()) {
      return { kind: 'failed' }
    }
    if (outcome.status !== 'ok') {
      display.showLookUpFailure(
        outcome.status,
        outcome.status === 'error' ? outcome.code : undefined,
      )
      return { kind: 'failed' }
    }
    const explanation = new DictionaryExplanation(outcome.value)
    const transcription = outcome.value.transcription
    if (transcription !== undefined && transcription !== null) {
      display.showTranscription(Transcription.from(transcription))
    }
    if (outcome.value.result === 'found') {
      display.showDictionaryExplanation(explanation)
      const baseForm = explanation.getHeadword()
      if (baseForm !== null) {
        display.showBaseForm(baseForm)
      }
      return { kind: 'explained', explanation }
    }
    display.showNotInDictionary(explanation)
    void this.translate(selection, nativeLanguage, display, isCurrent)
    return { kind: 'explained', explanation }
  }

  /**
   * 取得選取內容的標音並顯示，不需要母語；沒有標音或取得失敗時什麼都不顯示。
   * 取得失敗時回傳 false；沒有標音，或這一端不另外取得標音，都算取得。
   */
  async findTranscription(
    selection: Selection,
    display: ExplanationDisplay,
    isCurrent: () => boolean,
  ): Promise<boolean> {
    const outcome = await this.ports.dictionary.findTranscription?.({
      text: selection.text,
      language: selection.language,
    })
    if (outcome === undefined) {
      return true
    }
    if (outcome.status !== 'ok') {
      return false
    }
    if (outcome.value.transcription !== null && isCurrent()) {
      display.showTranscription(Transcription.from(outcome.value.transcription))
    }
    return true
  }

  /** 沒有辭典解釋時以機器翻譯代替。 */
  private async translate(
    selection: Selection,
    nativeLanguage: string,
    display: ExplanationDisplay,
    isCurrent: () => boolean,
  ): Promise<void> {
    display.showLoading('translation')
    const translation = await this.ports.translator
      .translate({
        text: selection.text,
        sourceLanguage: selection.language,
        targetLanguage: nativeLanguage,
      })
      .catch(() => ({ status: 'unavailable' as const }))
    if (!isCurrent()) {
      return
    }
    if (translation.status === 'translated') {
      display.showMachineTranslation(translation.text)
    } else {
      display.showUntranslatable()
    }
  }

  /** 使用者按下「請 AI 解釋」或「重試」：送出一次，先顯示載入中；成功時回傳解釋，失敗時顯示失敗並回傳 null，已改選其他內容時回傳 null；已顯示的辭典解釋與機器翻譯不動。 */
  async askAi(
    selection: Selection,
    nativeLanguage: string,
    display: ExplanationDisplay,
    isCurrent: () => boolean,
    context?: ExplanationContext,
  ): Promise<AiExplanation | null> {
    display.showLoading('ai')
    const outcome = await this.ports.aiExplainer.explain({
      text: selection.text,
      sentence: selection.sentence,
      language: selection.language,
      nativeLanguage,
      ...(context === undefined ? {} : { context }),
    })
    if (!isCurrent()) {
      return null
    }
    if (outcome.status === 'ok') {
      return new AiExplanation(outcome.value.explanation)
    }
    display.showAiFailure()
    return null
  }
}
