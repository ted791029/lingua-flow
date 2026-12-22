import { useState, useSyncExternalStore } from 'react'
import {
  ExplanationQuery,
  ExplanationView,
  Selection,
  Settings,
  type VocabularyType,
  type AiExplanation,
  type DictionaryExplanation,
  type DictionaryResult,
  type ExplanationDisplay,
  type LanguageSettings,
  type LoadingArea,
  type PanelDisplay,
  type ShadowingHistory,
  type ShadowingStatus,
  type StatisticsPeriod,
  type StudyTimeEntry,
  type StudyTimeHistory,
  type TranslationState,
  type VocabularySize,
} from 'core'
import {
  EntryDictionaryLookup,
  ServiceAiExplainer,
} from '../adapter/api/entryExplanation'
import type { VocabularyEntry } from '../adapter/api/vocabularyApi'
import { serviceMessages } from '../adapter/api/serviceMessages'
import { settingsApi, type SettingsReply } from '../adapter/api/settingsApi'
import { ChromeTranslator } from '../adapter/translator/chrome/ChromeTranslator'
import { languageName } from './languages'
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

/** 儲存語言失敗；`retryLanguage` 為可以重試的語言，母語與學習語言相同時為 null。 */
export interface SaveError {
  readonly notice: ErrorNotice
  readonly retryLanguage: string | null
}

/** 儲存母語或學習語言的結果：成功時附上新的設定與說明。 */
export type SaveOutcome =
  | {
      readonly status: 'saved'
      readonly settings: LanguageSettings
      readonly message: string
    }
  | { readonly status: 'failed'; readonly error: SaveError }

/** 整個網站共用一個，已建立的翻譯器可以重用。 */
const translator = new ChromeTranslator()

/** 網站沒有跟讀，永遠是未開啟。 */
const NO_SHADOWING: ShadowingStatus = { isActive: () => false }

/** 總學習時數的一個計數器窗與窗外的單位。 */
export interface TotalTimePart {
  readonly kind: 'hours' | 'minutes'
  readonly value: string
  readonly unit: string
}

/** 總學習時數分成的窗：不足 60 分鐘只有分鐘，剛好整數小時只有小時。 */
function totalTimeParts(minutes: number): readonly TotalTimePart[] {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const parts: TotalTimePart[] = []
  if (hours > 0) {
    parts.push({
      kind: 'hours',
      value: String(hours),
      unit: statsStrings.hoursUnit,
    })
  }
  if (rest > 0 || hours === 0) {
    parts.push({
      kind: 'minutes',
      value: String(rest),
      unit: statsStrings.minutes,
    })
  }
  return parts
}

/**
 * 網站的畫面。分頁、刪除確認與解釋區會隨操作改變，由它持有，元件以 {@link useWebsite} 讀取並在改變時重新渲染；
 * 其餘的 `show` 依資料決定要顯示的內容（文字、頁次、空狀態、錯誤），回傳給頁面渲染。
 * 單字的解釋與語言設定的儲存也由它處理。每個頁面一個。
 */
export class Website implements PanelDisplay, ExplanationDisplay {
  private current: WebsiteView
  private readonly listeners = new Set<() => void>()
  private answerConfirmation: ((confirmed: boolean) => void) | undefined
  private aiSentence = ''
  /** 取得的母語與學習語言。 */
  private readonly settings = new Settings()
  /** 展開中的單字解釋；沒有展開時為 null。 */
  private entryExplanation: ExplanationView | null = null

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

  /** 期間的標題、一種語言在這段期間的學習時間與沒有紀錄的說明。 */
  showStatistics(
    period: StatisticsPeriod,
    records: readonly StudyTimeEntry[],
    language: string,
    hasRecords: boolean,
  ) {
    const minutes = period.totalMinutes(records, language)
    return {
      label: labelOf(period, statsStrings.currentPrefix),
      time: {
        label: statsStrings.timeItemLabel,
        value: `${minutes} ${statsStrings.minutes}`,
      },
      empty: hasRecords ? null : statsStrings.timeEmpty,
    }
  }

  /** 一種語言在這段期間的跟讀句數。 */
  showShadowingCount(
    period: StatisticsPeriod,
    history: ShadowingHistory,
    language: string,
  ) {
    return {
      label: statsStrings.shadowingItemLabel,
      value: `${history.countIn(period, language)} ${statsStrings.sentencesUnit}`,
    }
  }

  /** 一種語言的總學習時數，不受查看的期間影響。 */
  showTotalStudyTime(history: StudyTimeHistory, language: string) {
    return {
      label: statsStrings.totalLabel,
      parts: totalTimeParts(history.totalMinutes(language)),
    }
  }

  /** 一種語言的總跟讀句數，不受查看的期間影響。 */
  showTotalShadowingCount(history: ShadowingHistory, language: string) {
    return {
      label: statsStrings.totalShadowingLabel,
      count: String(history.totalCount(language)),
      unit: statsStrings.sentencesUnit,
    }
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

  // 語言設定

  /** 套用取得的設定：單字以其中的母語解釋。 */
  applySettings(settings: LanguageSettings): void {
    this.settings.apply(settings)
  }

  /** 儲存母語；和目前的學習語言相同時不更改。 */
  async saveNativeLanguage(language: string): Promise<SaveOutcome> {
    return this.saved(
      await settingsApi.setNativeLanguage(language),
      language,
      settingsStrings.nativeChanged(languageName(language)),
      () =>
        settingsStrings.nativeConflictDetail(
          languageName(this.settings.getLearningLanguage() ?? ''),
        ),
    )
  }

  /** 儲存學習語言；和目前的母語相同時不更改。 */
  async saveLearningLanguage(language: string): Promise<SaveOutcome> {
    const message = this.settings.hasLearningLanguage()
      ? settingsStrings.learningSwitched(languageName(language))
      : settingsStrings.learningChosen(languageName(language))
    return this.saved(
      await settingsApi.setLearningLanguage(language),
      language,
      message,
      () =>
        settingsStrings.learningConflictDetail(
          languageName(this.settings.getNativeLanguage() ?? ''),
        ),
    )
  }

  private saved(
    reply: SettingsReply,
    language: string,
    message: string,
    conflictDetail: () => string,
  ): SaveOutcome {
    if (reply.status === 'ok') {
      this.applySettings(reply.settings)
      return { status: 'saved', settings: reply.settings, message }
    }
    return {
      status: 'failed',
      error:
        reply.status === 'conflict'
          ? {
              notice: this.showSameLanguageError(conflictDetail()),
              retryLanguage: null,
            }
          : {
              notice: this.showFailure(
                settingsStrings.saveFailed,
                reply.reason,
              ),
              retryLanguage: language,
            },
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

  /** 展開單字庫一筆內容的解釋：同一時間只展開一筆，先前展開的收起，它的結果捨棄。 */
  openExplanation(entry: VocabularyEntry): void {
    this.closeExplanation()
    this.entryExplanation = new ExplanationView({
      shadowing: NO_SHADOWING,
      query: new ExplanationQuery({
        dictionary: new EntryDictionaryLookup(entry.id),
        translator,
        aiExplainer: new ServiceAiExplainer(),
      }),
      display: this,
      preference: this.settings,
    })
    this.entryExplanation.lookUp(
      new Selection({
        text: entry.text,
        type: entry.type,
        language: entry.language,
        sentence: entry.examples[0]?.original ?? '',
      }),
    )
  }

  /** 收起解釋，還沒回來的結果捨棄。 */
  closeExplanation(): void {
    this.entryExplanation?.close()
    this.entryExplanation = null
  }

  /** 查詢失敗時按「重試」。 */
  retryLookUp(): void {
    this.entryExplanation?.retryLookUp()
  }

  /** 依使用者選的例句請 AI 解釋。 */
  askAi(sentence: string): void {
    this.aiSentence = sentence
    this.entryExplanation?.askAi(sentence)
  }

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
