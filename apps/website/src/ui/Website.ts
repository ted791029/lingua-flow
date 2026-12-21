import { useState, useSyncExternalStore } from 'react'
import {
  type VocabularyType,
  type AiExplanation,
  type DictionaryExplanation,
  type DictionaryResult,
  type ExplanationDisplay,
  type LoadingArea,
  type PanelDisplay,
  type Selection,
  type StatisticsPeriod,
  type TranslationState,
  type VocabularySize,
} from 'core'
import type { VocabularyEntry } from '../adapter/api/vocabularyApi'
import { serviceMessages } from '../adapter/api/serviceMessages'
import { labelOf } from './period'
import {
  settingsStrings,
  statsStrings,
  vocabularyStrings as text,
} from './strings'

/** 解釋區中辭典的狀態。 */
export type EntryLookup =
  | { readonly kind: 'loading' }
  | { readonly kind: 'noNative' }
  | { readonly kind: 'failed'; readonly reason: string }
  | { readonly kind: 'done'; readonly dictionary: DictionaryResult }

/** 解釋區中 AI 解釋的狀態，連同依據的例句。 */
export type EntryAi =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' | 'failed'; readonly sentence: string }
  | {
      readonly kind: 'result'
      readonly sentence: string
      readonly explanation: string
    }

/** 展開中的解釋區（UI-06）。 */
export interface ExplanationArea {
  readonly selection: Selection
  readonly nativeLanguage: string | null
  readonly lookup: EntryLookup
  readonly baseForm: string | null
  readonly translation: TranslationState
  /** 每句例句提供「依這句請 AI 解釋」。 */
  readonly canAskAi: boolean
  readonly ai: EntryAi
}

/** 刪除確認視窗。 */
export interface Confirmation {
  readonly entry: VocabularyEntry
  readonly state:
    | { readonly kind: 'idle' | 'busy' }
    | { readonly kind: 'failed'; readonly reason: string }
}

/** 會隨操作改變的畫面內容。 */
export interface WebsiteView {
  readonly tab: VocabularyType
  readonly explanation: ExplanationArea | null
  readonly confirmation: Confirmation | null
}

/** 錯誤的標題與說明。 */
export interface ErrorNotice {
  readonly title: string
  readonly detail: string
}

/** 總學習時數的文字：滿 60 分鐘「N 小時 M 分鐘」，整數小時「N 小時」，不到 60 分鐘「M 分鐘」。 */
function hoursText(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) {
    return `${rest} 分鐘`
  }
  return rest === 0 ? `${hours} 小時` : `${hours} 小時 ${rest} 分鐘`
}

/**
 * 網站的畫面。分頁、刪除確認與解釋區會隨操作改變，由它持有，元件以 {@link useWebsite} 讀取並在改變時重新渲染；
 * 其餘的 `show` 依資料決定要顯示的內容（文字、頁次、空狀態、錯誤），回傳給頁面渲染。每個頁面一個。
 */
export class Website implements PanelDisplay, ExplanationDisplay {
  private current: WebsiteView
  private readonly listeners = new Set<() => void>()
  private answerConfirmation: ((confirmed: boolean) => void) | undefined
  private aiSentence = ''

  constructor(tab: VocabularyType = 'word') {
    this.current = { tab, explanation: null, confirmation: null }
  }

  view(): WebsiteView {
    return this.current
  }

  /** 訂閱畫面內容的改變；回傳取消訂閱的函式。 */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  // 單字庫：分頁、列表與空狀態

  /** 只列出該類型的分頁。 */
  showTab(entryType: VocabularyType): void {
    this.update({ tab: entryType })
  }

  /** 兩個分頁標籤與各自符合目前條件的筆數。 */
  showTabCounts(
    wordCount: number,
    phraseCount: number,
  ): ReadonlyArray<{
    readonly type: VocabularyType
    readonly label: string
    readonly count: number
  }> {
    return [
      { type: 'word', label: text.words, count: wordCount },
      { type: 'phrase', label: text.phrases, count: phraseCount },
    ]
  }

  /** 列表的一頁：項目、總筆數與頁次。 */
  showEntries(
    entries: readonly VocabularyEntry[],
    total: number,
    page: number,
    pageSize: number,
  ) {
    const pages = Math.max(1, Math.ceil(total / pageSize))
    return {
      entries,
      total: text.total(total),
      position: text.page(page, pages),
      pages,
      hasPrevious: page > 1,
      hasNext: page < pages,
    }
  }

  /** 分頁中沒有項目：還沒有內容（附說明），或有條件而沒有符合的項目（可以清除條件）。 */
  showEmptyTab(
    entryType: VocabularyType,
    filtered: boolean,
  ): { readonly title: string; readonly detail: string | null } {
    return filtered
      ? { title: text.noMatch[entryType], detail: null }
      : {
          title: text.sectionEmpty[entryType],
          detail: text.sectionEmptyDetail[entryType],
        }
  }

  // 單字庫：刪除確認

  /**
   * 開啟刪除確認視窗，等使用者按「確認刪除」或「取消」。按下確認後視窗維持開啟並顯示刪除中，
   * 直到 {@link closeConfirmation}，或以 {@link showDeleteFailure} 顯示失敗並再等一次。
   */
  askToConfirm(entry: VocabularyEntry): Promise<boolean> {
    return this.waitForAnswer({ entry, state: { kind: 'idle' } })
  }

  /** 刪除失敗：視窗維持開啟，等使用者按「重試」或「取消」。 */
  showDeleteFailure(entry: VocabularyEntry, reason: string): Promise<boolean> {
    return this.waitForAnswer({ entry, state: { kind: 'failed', reason } })
  }

  /** 使用者按下確認視窗的按鈕。 */
  answer(confirmed: boolean): void {
    const { confirmation } = this.current
    if (confirmation === null) {
      return
    }
    this.update({
      confirmation: confirmed
        ? { ...confirmation, state: { kind: 'busy' } }
        : null,
    })
    this.answerConfirmation?.(confirmed)
  }

  closeConfirmation(): void {
    this.update({ confirmation: null })
  }

  // 首頁的統計與語言設定

  /** 期間的標題、分鐘數與沒有紀錄的說明。 */
  showStatistics(
    period: StatisticsPeriod,
    minutes: number,
    hasRecords: boolean,
  ) {
    return {
      label: labelOf(period, statsStrings.currentPrefix),
      minutes: String(minutes),
      unit: statsStrings.minutes,
      empty: hasRecords ? null : statsStrings.timeEmpty,
    }
  }

  showTotalStudyTime(minutes: number) {
    return { label: statsStrings.totalLabel, time: hoursText(minutes) }
  }

  showVocabularySize(size: VocabularySize) {
    return {
      total: { label: statsStrings.countTotal, count: size.total() },
      memorizing: {
        label: statsStrings.countMemorizing,
        count: size.learningCount(),
      },
      mastered: {
        label: statsStrings.countMastered,
        count: size.masteredCount(),
      },
    }
  }

  /** 尚未選擇學習語言的提示：說明為什麼沒有內容，並連到設定頁。 */
  showChooseLanguagePrompt(area: 'time' | 'count' | 'vocabulary') {
    const details = {
      time: statsStrings.timeNoLearningDetail,
      count: statsStrings.countNoLearningDetail,
      vocabulary: text.noLearningDetail,
    }
    return {
      title: statsStrings.noLearningTitle,
      detail: details[area],
      linkLabel: statsStrings.openSettings,
    }
  }

  // 錯誤

  /** 母語與學習語言相同，設定沒有更改；`detail` 說明是哪一個語言。 */
  showSameLanguageError(detail: string): ErrorNotice {
    return { title: settingsStrings.conflictTitle, detail }
  }

  /** 輸入的內容不能使用；`message` 說明原因。 */
  showError(message: string): ErrorNotice {
    return { title: message, detail: text.blankTranslationDetail }
  }

  /** 操作失敗，可以重試；`title` 為失敗的操作，`reason` 為原因。 */
  showFailure(title: string, reason: string): ErrorNotice {
    return { title, detail: reason }
  }

  // 解釋區

  showPanel(selection: Selection, nativeLanguage: string | null): void {
    const { explanation } = this.current
    this.update({
      explanation:
        explanation?.selection === selection
          ? { ...explanation, nativeLanguage }
          : {
              selection,
              nativeLanguage,
              lookup: { kind: 'loading' },
              baseForm: null,
              translation: { kind: 'none' },
              canAskAi: false,
              ai: { kind: 'idle' },
            },
    })
  }

  closePanel(): void {
    this.update({ explanation: null })
  }

  showSetNativeLanguagePrompt(): void {
    this.updateExplanation({ lookup: { kind: 'noNative' } })
  }

  showAskAi(): void {
    this.updateExplanation({ canAskAi: true })
  }

  /** 接下來請 AI 解釋依據的例句。 */
  showAiSentence(sentence: string): void {
    this.aiSentence = sentence
  }

  showLoading(area: LoadingArea): void {
    if (area === 'dictionary') {
      this.updateExplanation({
        lookup: { kind: 'loading' },
        baseForm: null,
        translation: { kind: 'none' },
      })
    } else if (area === 'translation') {
      this.updateExplanation({ translation: { kind: 'loading' } })
    } else if (area === 'ai') {
      this.updateExplanation({
        ai: { kind: 'loading', sentence: this.aiSentence },
      })
    }
  }

  showDictionaryExplanation(explanation: DictionaryExplanation): void {
    this.updateExplanation({
      lookup: { kind: 'done', dictionary: explanation.getResult() },
    })
  }

  showNotInDictionary(explanation: DictionaryExplanation): void {
    this.updateExplanation({
      lookup: { kind: 'done', dictionary: explanation.getResult() },
    })
  }

  showBaseForm(baseForm: string): void {
    this.updateExplanation({ baseForm })
  }

  showLookUpFailure(reason: 'unreachable' | 'error', message?: string): void {
    this.updateExplanation({
      lookup: {
        kind: 'failed',
        reason:
          message ??
          (reason === 'unreachable'
            ? serviceMessages.unreachable
            : serviceMessages.serviceError),
      },
    })
  }

  showMachineTranslation(translation: string): void {
    this.updateExplanation({ translation: { kind: 'text', text: translation } })
  }

  showUntranslatable(): void {
    this.updateExplanation({ translation: { kind: 'unavailable' } })
  }

  showAiExplanation(explanation: AiExplanation): void {
    this.updateExplanation({
      ai: {
        kind: 'result',
        sentence: this.aiSentence,
        explanation: explanation.getText(),
      },
    })
  }

  showAiFailure(): void {
    this.updateExplanation({
      ai: { kind: 'failed', sentence: this.aiSentence },
    })
  }

  private waitForAnswer(confirmation: Confirmation): Promise<boolean> {
    this.update({ confirmation })
    return new Promise((resolve) => {
      this.answerConfirmation = resolve
    })
  }

  private updateExplanation(change: Partial<ExplanationArea>): void {
    const { explanation } = this.current
    if (explanation !== null) {
      this.update({ explanation: { ...explanation, ...change } })
    }
  }

  private update(change: Partial<WebsiteView>): void {
    this.current = { ...this.current, ...change }
    for (const listener of this.listeners) {
      listener()
    }
  }
}

/** 讀取畫面中會改變的內容，改變時重新渲染。 */
export function useWebsiteView(website: Website): WebsiteView {
  return useSyncExternalStore(website.subscribe, () => website.view())
}

/** 一個頁面的畫面；頁面存在期間是同一個。 */
export function useWebsite(tab?: VocabularyType): Website {
  return useState(() => new Website(tab))[0]
}
