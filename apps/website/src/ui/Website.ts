import { useState, useSyncExternalStore } from 'react'
import {
  ExplanationQuery,
  ExplanationView,
  Language,
  PronunciationResult,
  VoiceChoice,
  type Pronunciation,
  type Transcription,
  type Voice,
  remainingCount,
  Selection,
  Settings,
  SpeakerChangeMark,
  type VocabularyType,
  type AiExplanation,
  type DictionaryExplanation,
  type DictionaryResult,
  type ExplanationDisplay,
  type InterfaceTextCode,
  type InterfaceTextKeeper,
  type LanguageSettings,
  type LoadingArea,
  type PanelDisplay,
  type Phrase,
  type ReviewCard,
  type ReviewSession,
  type ReviewStatus,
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
import { settingsApi, type SettingsReply } from '../adapter/api/settingsApi'
import { ChromeTranslator } from '../adapter/translator/chrome/ChromeTranslator'
import { showDueCount } from './dueCount'
import { failureDetail } from './failures'
import { useInterfaceTextKeeper } from './interfaceTexts'
import { labelOf } from './period'
import { voicePreference } from './pronunciation'

/** 選單上的語音代表的選擇；null 是「自動」。 */
const choiceOf = (voice: Voice | null): VoiceChoice =>
  voice === null
    ? VoiceChoice.automatic()
    : new VoiceChoice(voice.getId(), voice.getName())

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
  /** 單字庫項目本身的標音；還沒取得或沒有時為 null。 */
  readonly transcription: Transcription | null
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

/** 一次選擇的保存進度。 */
export type ReviewSave =
  | { readonly kind: 'idle' }
  | { readonly kind: 'saving'; readonly remembered: boolean }
  | {
      readonly kind: 'failed'
      readonly remembered: boolean
      readonly reason: string
    }

/** 詢問改成已熟練時的回答；`stop` 為「今天先到這裡」。 */
export type MasterChoice = 'master' | 'keep' | 'stop'

/** 複習頁中卡片所在的區域（20261225-153844/UI-02）。 */
export type ReviewView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'loadFailed'; readonly reason: string }
  | { readonly kind: 'noLearning' | 'empty' | 'nothingToday' }
  | {
      readonly kind: 'card'
      readonly card: ReviewCard
      readonly side: 'front' | 'back'
      readonly save: ReviewSave
    }
  | {
      readonly kind: 'ask'
      readonly card: ReviewCard
      readonly streak: number
      readonly state:
        | { readonly kind: 'idle' | 'busy' }
        | { readonly kind: 'failed'; readonly reason: string }
    }
  | {
      readonly kind: 'result'
      readonly reviewed: number
      readonly forgotten: number
      readonly remaining: number
    }

/** 會隨操作改變的畫面內容。 */
export interface WebsiteView {
  readonly tab: VocabularyType
  readonly explanation: ExplanationArea | null
  readonly confirmation: Confirmation | null
  readonly review: ReviewView
  /** 最近一次取得的複習張數與學習語言；還沒取得時為 null。 */
  readonly reviewStatus: ReviewStatus | null
  /** 最近一次發音沒有念成的原因；沒有時為 null。 */
  readonly speechError:
    PronunciationResult.OFFLINE | PronunciationResult.FAILED | null
}

/** 錯誤的標題與說明。 */
export interface ErrorNotice {
  readonly title: Phrase
  readonly detail: Phrase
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
      readonly message: Phrase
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
  readonly unit: Phrase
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
      unit: {
        code: 'website.home.total.hoursUnit',
        values: { count: hours },
      },
    })
  }
  if (rest > 0 || hours === 0) {
    parts.push({
      kind: 'minutes',
      value: String(rest),
      unit: {
        code: 'website.home.total.minutesUnit',
        values: { count: rest },
      },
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
  private answerAsk: ((choice: MasterChoice) => void) | undefined
  /** 取得的母語與學習語言。 */
  private readonly settings = new Settings()
  /** 展開中的單字解釋；沒有展開時為 null。 */
  private entryExplanation: ExplanationView | null = null

  constructor(
    private readonly interfaceTexts: InterfaceTextKeeper,
    tab: VocabularyType = 'word',
  ) {
    this.current = {
      tab,
      explanation: null,
      confirmation: null,
      review: { kind: 'loading' },
      reviewStatus: null,
      speechError: null,
    }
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
    readonly label: Phrase
    readonly count: number
  }> {
    return [
      {
        type: 'word',
        label: { code: 'website.vocabulary.tabs.word' },
        count: wordCount,
      },
      {
        type: 'phrase',
        label: { code: 'website.vocabulary.tabs.phrase' },
        count: phraseCount,
      },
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
      total: {
        code: 'website.vocabulary.list.total',
        values: { count: total },
      } satisfies Phrase,
      position: {
        code: 'website.vocabulary.paging.position',
        values: { page, pages },
      } satisfies Phrase,
      pages,
      hasPrevious: page > 1,
      hasNext: page < pages,
    }
  }

  /** 分頁中沒有項目：還沒有內容（附說明），或有條件而沒有符合的項目（可以清除條件）。 */
  showEmptyTab(
    entryType: VocabularyType,
    filtered: boolean,
  ): { readonly title: Phrase; readonly detail: Phrase | null } {
    return filtered
      ? {
          title: { code: `website.vocabulary.${entryType}NoMatch` },
          detail: null,
        }
      : {
          title: { code: `website.vocabulary.${entryType}Empty.title` },
          detail: { code: `website.vocabulary.${entryType}Empty.detail` },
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

  // 複習

  showReviewLoading(): void {
    this.update({ review: { kind: 'loading' } })
  }

  showReviewLoadFailure(reason: string): void {
    this.update({
      review: { kind: 'loadFailed', reason },
      reviewStatus: null,
    })
    showDueCount(null)
  }

  /** 取得的張數：進度列、頁首的學習語言與側邊選單的到期張數。 */
  showReviewStatus(status: ReviewStatus): void {
    this.update({ reviewStatus: status })
    showDueCount(status)
  }

  showReviewFront(card: ReviewCard): void {
    this.update({
      review: { kind: 'card', card, side: 'front', save: { kind: 'idle' } },
    })
  }

  showReviewBack(): void {
    const { review } = this.current
    if (review.kind === 'card' && review.side === 'front') {
      this.update({ review: { ...review, side: 'back' } })
    }
  }

  showReviewSave(save: ReviewSave): void {
    const { review } = this.current
    if (review.kind === 'card') {
      this.update({ review: { ...review, save } })
    }
  }

  /** 填寫的翻譯儲存成功；已換到別張時不更新。 */
  showReviewTranslation(
    entryId: number,
    translation: string | null,
    translationLanguage: string | null,
  ): void {
    const { review } = this.current
    if (review.kind === 'card' && review.card.entry.id === entryId) {
      const entry = { ...review.card.entry, translation, translationLanguage }
      this.update({ review: { ...review, card: { ...review.card, entry } } })
    }
  }

  /** 進入複習時就沒有卡片：依序判斷，只顯示一種說明。 */
  showNothingToReview(status: ReviewStatus): void {
    this.update({
      review: {
        kind:
          status.language === null
            ? 'noLearning'
            : status.hasMemorizingEntries
              ? 'nothingToday'
              : 'empty',
      },
    })
  }

  /** 詢問要不要改成已熟練，等使用者選擇。 */
  askToMaster(card: ReviewCard, streak: number): Promise<MasterChoice> {
    return this.waitForChoice({
      kind: 'ask',
      card,
      streak,
      state: { kind: 'idle' },
    })
  }

  /** 改成已熟練失敗：停在詢問，等使用者按「重試」或「繼續複習」。 */
  showMasterFailure(reason: string): Promise<MasterChoice> {
    const { review } = this.current
    return review.kind === 'ask'
      ? this.waitForChoice({ ...review, state: { kind: 'failed', reason } })
      : Promise.resolve('keep')
  }

  /** 使用者在詢問中按下按鈕。 */
  chooseMaster(choice: MasterChoice): void {
    const { review } = this.current
    if (review.kind !== 'ask' || review.state.kind === 'busy') {
      return
    }
    if (choice === 'master') {
      this.update({ review: { ...review, state: { kind: 'busy' } } })
    }
    this.answerAsk?.(choice)
  }

  showReviewSummary(session: ReviewSession, status: ReviewStatus): void {
    this.update({
      review: {
        kind: 'result',
        reviewed: session.reviewedCount(),
        forgotten: session.forgottenCount(),
        remaining: remainingCount(status),
      },
    })
  }

  /** 發音的結果：沒有連上網路與失敗時說明原因，其他結果移除說明。 */
  showPronunciation(result: PronunciationResult | null): void {
    this.update({
      speechError:
        result === PronunciationResult.OFFLINE ||
        result === PronunciationResult.FAILED
          ? result
          : null,
    })
  }

  private waitForChoice(review: ReviewView): Promise<MasterChoice> {
    this.update({ review })
    return new Promise((resolve) => {
      this.answerAsk = resolve
    })
  }

  // 首頁的統計與語言設定

  /** 期間的標題（分成可以換行的幾段）、一種語言在這段期間的學習時間與沒有紀錄的說明。 */
  showStatistics(
    period: StatisticsPeriod,
    records: readonly StudyTimeEntry[],
    language: string,
    hasRecords: boolean,
  ) {
    return {
      label: labelOf(period, this.interfaceTexts.currentTexts()),
      time: {
        label: { code: 'website.home.period.timeLabel' },
        value: {
          code: 'website.home.period.minutes',
          values: { count: period.totalMinutes(records, language) },
        },
      },
      empty: hasRecords ? null : { code: 'website.home.time.empty' },
    } satisfies {
      label: readonly string[]
      time: { label: Phrase; value: Phrase }
      empty: Phrase | null
    }
  }

  /** 一種語言在這段期間的跟讀句數。 */
  showShadowingCount(
    period: StatisticsPeriod,
    history: ShadowingHistory,
    language: string,
  ) {
    return {
      label: { code: 'website.home.period.shadowingLabel' },
      value: {
        code: 'website.home.period.sentences',
        values: { count: history.countIn(period, language) },
      },
    } satisfies { label: Phrase; value: Phrase }
  }

  /** 一種語言的總學習時數，不受查看的期間影響。 */
  showTotalStudyTime(history: StudyTimeHistory, language: string) {
    return {
      label: { code: 'website.home.total.time' } satisfies Phrase,
      parts: totalTimeParts(history.totalMinutes(language)),
    }
  }

  /** 一種語言的總跟讀句數，不受查看的期間影響。 */
  showTotalShadowingCount(history: ShadowingHistory, language: string) {
    const count = history.totalCount(language)
    return {
      label: { code: 'website.home.total.shadowing' } satisfies Phrase,
      count: String(count),
      unit: {
        code: 'website.home.total.sentencesUnit',
        values: { count },
      } satisfies Phrase,
    }
  }

  showVocabularySize(size: VocabularySize) {
    return {
      total: {
        label: { code: 'website.home.count.total' },
        count: size.total(),
      },
      memorizing: {
        label: { code: 'common.status.memorizing' },
        count: size.learningCount(),
      },
      mastered: {
        label: { code: 'common.status.mastered' },
        count: size.masteredCount(),
      },
    } satisfies Record<string, { label: Phrase; count: number }>
  }

  /** 尚未選擇學習語言的提示：說明為什麼沒有內容，並連到設定頁。 */
  showChooseLanguagePrompt(area: 'time' | 'count' | 'vocabulary') {
    const details: Record<typeof area, InterfaceTextCode> = {
      time: 'website.home.time.noLearningDetail',
      count: 'website.home.count.noLearningDetail',
      vocabulary: 'website.vocabulary.noLearningDetail',
    }
    return {
      title: { code: 'website.chooseLearning.title' },
      detail: { code: details[area] },
      linkLabel: { code: 'website.openSettings' },
    } satisfies Record<string, Phrase>
  }

  // 語言設定

  /** 套用取得的設定：單字以其中的母語解釋。 */
  applySettings(settings: LanguageSettings): void {
    this.settings.apply(settings)
    voicePreference.apply(settings)
  }

  /** 儲存母語並換上新的介面語言；和目前的學習語言相同時不更改。 */
  async saveNativeLanguage(language: string): Promise<SaveOutcome> {
    const reply = await settingsApi.setNativeLanguage(language)
    if (reply.status !== 'ok') {
      return this.saveFailed(
        reply,
        language,
        'website.settings.native.conflictDetail',
        this.settings.getLearningLanguage(),
      )
    }
    this.applySettings(reply.settings)
    const updated = await this.interfaceTexts.refresh()
    return {
      status: 'saved',
      settings: reply.settings,
      message: updated
        ? this.showNativeLanguageSaved(
            new Language(language),
            this.interfaceTexts.currentTexts().interfaceLanguage().getTag() ===
              language,
          )
        : this.showInterfaceNotUpdated(language),
    }
  }

  /** 母語已更改；沒有這種語言的介面時說明先以英文顯示。 */
  private showNativeLanguageSaved(
    language: Language,
    interfaceAvailable: boolean,
  ): Phrase {
    return this.withLanguage(
      interfaceAvailable
        ? 'website.settings.native.changed'
        : 'website.settings.native.changedWithoutInterface',
      language.getTag(),
    )
  }

  /** 母語已更改，但介面文字無法更新，維持原本的介面語言。 */
  private showInterfaceNotUpdated(language: string): Phrase {
    return this.withLanguage(
      'website.settings.native.interfaceUpdateFailed',
      language,
    )
  }

  /** 變動內容只有語言名稱的文字，名稱以目前的介面語言寫出。 */
  private withLanguage(
    code: InterfaceTextCode,
    language: string | null,
  ): Phrase {
    const texts = this.interfaceTexts.currentTexts()
    return {
      code,
      values: {
        language: language === null ? '' : texts.languageName(language, code),
      },
    }
  }

  /** 儲存學習語言；和目前的母語相同時不更改。 */
  async saveLearningLanguage(language: string): Promise<SaveOutcome> {
    const switching = this.settings.hasLearningLanguage()
    const reply = await settingsApi.setLearningLanguage(language)
    if (reply.status !== 'ok') {
      return this.saveFailed(
        reply,
        language,
        'website.settings.learning.conflictDetail',
        this.settings.getNativeLanguage(),
      )
    }
    this.applySettings(reply.settings)
    return {
      status: 'saved',
      settings: reply.settings,
      message: this.withLanguage(
        switching
          ? 'website.settings.learning.switched'
          : 'website.settings.learning.chosen',
        language,
      ),
    }
  }

  // 設定頁：語音

  /** 這種學習語言可以選的語音。 */
  voicesFor(pronunciation: Pronunciation, language: string): readonly Voice[] {
    return pronunciation.voicesFor(language)
  }

  /** 以選單上的語音試念，不改變已儲存的選擇。 */
  tryVoice(
    pronunciation: Pronunciation,
    text: string,
    language: string,
    voice: Voice | null,
  ): Promise<PronunciationResult> {
    return pronunciation.tryOut(text, language, choiceOf(voice))
  }

  /** 儲存選的語音；選「自動」時清除。 */
  saveVoice(language: string, voice: Voice | null): Promise<SettingsReply> {
    const choice = choiceOf(voice)
    const id = choice.getVoiceId()
    const name = choice.getVoiceName()
    return settingsApi.setVoice(
      language,
      id === null || name === null ? null : { id, name },
    )
  }

  /** 儲存失敗：和 `conflicting` 是同一種語言時說明是哪一種，其他原因可以重試。 */
  private saveFailed(
    reply: Exclude<SettingsReply, { status: 'ok' }>,
    language: string,
    conflictDetail: InterfaceTextCode,
    conflicting: string | null,
  ): SaveOutcome {
    return {
      status: 'failed',
      error:
        reply.status === 'conflict'
          ? {
              notice: this.showSameLanguageError(
                this.withLanguage(conflictDetail, conflicting),
              ),
              retryLanguage: null,
            }
          : {
              notice: this.showFailure(
                'website.settings.saveFailed',
                reply.reason,
              ),
              retryLanguage: language,
            },
    }
  }

  // 錯誤

  /** 母語與學習語言相同，設定沒有更改；`detail` 說明是哪一個語言。 */
  showSameLanguageError(detail: Phrase): ErrorNotice {
    return { title: { code: 'website.settings.conflict' }, detail }
  }

  /** 輸入的內容不能使用；`title` 說明原因。 */
  showError(title: InterfaceTextCode): ErrorNotice {
    return {
      title: { code: title },
      detail: { code: 'website.vocabulary.translation.blankDetail' },
    }
  }

  /** 操作失敗，可以重試；`title` 為失敗的操作，`reason` 為原因的代碼。 */
  showFailure(title: InterfaceTextCode, reason: string): ErrorNotice {
    return { title: { code: title }, detail: { code: failureDetail(reason) } }
  }

  // 例句

  /** 例句的文字：去掉以前存下的換人說話符號，不修改存的內容（20261230-233539/FR-019）。 */
  showExample(original: string): string {
    return new SpeakerChangeMark().removeFrom(original)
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
        sentence: this.showExample(entry.examples[0]?.original ?? ''),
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
              transcription: null,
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

  showTranscription(transcription: Transcription): void {
    this.updateExplanation({ transcription })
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

  showLookUpFailure(reason: 'unreachable' | 'error', code?: string): void {
    this.updateExplanation({
      lookup: { kind: 'failed', reason: code ?? reason },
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
  const interfaceTexts = useInterfaceTextKeeper()
  return useState(() => new Website(interfaceTexts, tab))[0]
}
