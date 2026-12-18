import {
  lookUpExplanation,
  requestAiExplanation,
  type AiExplainer,
  type AiState,
  type DictionaryLookup,
  type ExplanationView,
  type LookupState,
  type MachineTranslator,
  type Selection,
  type TranslationState,
  type VocabularyItem,
  type VocabularyStatus,
} from 'core'
import { panelMessages } from './messages'
import {
  addAreaOf,
  type AddArea,
  type LibraryState,
} from '../domain/addEligibility'
import { isSameLanguage, primaryLanguage } from '../domain/captionTrack'
import type { VocabularyService } from './port/VocabularyService'

/** 面板查詢時母語的狀況：已取得設定（母語可能尚未設定），或從未取得過設定。 */
export type NativeLanguageState =
  | { readonly kind: 'ready'; readonly nativeLanguage: string | null }
  | { readonly kind: 'none' }
  /** 設定還在取得中。 */
  | { readonly kind: 'loading' }

/** 解釋面板的畫面內容（UI-03）。 */
export interface PanelView {
  readonly selection: Selection
  readonly nativeLanguage: string | null
  readonly lookup: LookupState
  readonly translation: TranslationState
  readonly ai: AiState
  /** 是否提供「請 AI 解釋」：尚未設定母語或從未取得過設定時不提供。 */
  readonly canRequestAi: boolean
  /** 選取當下的字幕是否為自動翻譯。 */
  readonly autoTranslated: boolean
  readonly add: AddArea
  readonly save: SaveState
  /** 完成加入或切換後的播報文字；沒有時為 null。 */
  readonly completion: string | null
}

/** 加入或切換狀態的進度。 */
export type SaveState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'saving' }
  | {
      readonly kind: 'failed'
      readonly operation: 'add' | 'switch'
      readonly reason: 'unreachable' | 'error'
    }

export interface ExplanationPanelPorts {
  readonly dictionary: DictionaryLookup
  readonly aiExplainer: AiExplainer
  readonly translator: MachineTranslator
  readonly nativeLanguage: () => NativeLanguageState
  readonly vocabulary: VocabularyService
  /** 學習語言與單字庫的目前狀況。 */
  readonly library: () => LibraryState
  /** 加入或切換成功後，服務回傳的單字庫項目。 */
  readonly onSaved: (item: VocabularyItem) => void
  /** 面板開啟或關閉。 */
  readonly onOpenChange: (open: boolean) => void
}

/**
 * 解釋面板：選取內容後開啟並查詢辭典，使用者按下才請 AI 解釋；選取其他內容時改為新的內容，
 * 先前還沒回來的結果捨棄；換影片或關閉開關時關閉。
 */
export class ExplanationPanel {
  private current: PanelView | null = null
  /** 選取其他內容、關閉或重試查詢時遞增，先前的查詢結果就捨棄。 */
  private lookupGeneration = 0
  /** 選取其他內容或關閉時遞增，先前的加入或切換結果就不再更新面板（單字庫仍更新）。 */
  private saveGeneration = 0
  private retrySave: (() => void) | null = null
  /** 選取其他內容、關閉或再次請 AI 解釋時遞增，先前的 AI 結果就捨棄。 */
  private aiGeneration = 0
  private readonly listeners = new Set<() => void>()
  private readonly updates: ExplanationView

  constructor(private readonly ports: ExplanationPanelPorts) {
    this.updates = {
      setLookup: (lookup) => this.update({ lookup }),
      setTranslation: (translation) => this.update({ translation }),
      setAi: (ai) => this.update({ ai }),
    }
  }

  view(): PanelView | null {
    return this.current
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  open(selection: Selection, autoTranslated = false): void {
    const wasOpen = this.current !== null
    this.lookupGeneration += 1
    this.aiGeneration += 1
    this.saveGeneration += 1
    this.retrySave = null
    const native = this.ports.nativeLanguage()
    const nativeLanguage =
      native.kind === 'ready' ? native.nativeLanguage : null
    this.current = {
      selection,
      nativeLanguage,
      lookup: { kind: 'loading' },
      translation: { kind: 'none' },
      ai: { kind: 'idle' },
      canRequestAi: nativeLanguage !== null,
      autoTranslated,
      add: addAreaOf(this.ports.library(), selection, autoTranslated),
      save: { kind: 'idle' },
      completion: null,
    }
    this.notify()
    if (!wasOpen) {
      this.ports.onOpenChange(true)
    }
    this.lookUp()
  }

  close(): void {
    if (this.current === null) {
      return
    }
    this.lookupGeneration += 1
    this.aiGeneration += 1
    this.saveGeneration += 1
    this.retrySave = null
    this.current = null
    this.notify()
    this.ports.onOpenChange(false)
  }

  /** 單字庫或學習語言改變（新取得設定、加入或切換成功）：重新判定加入區。 */
  libraryChanged(): void {
    const panel = this.current
    if (panel === null) {
      return
    }
    const add = addAreaOf(
      this.ports.library(),
      panel.selection,
      panel.autoTranslated,
    )
    if (JSON.stringify(add) !== JSON.stringify(panel.add)) {
      this.update({ add })
    }
  }

  /** 以指定的狀態加入（或再次加入）目前選取的內容。 */
  addToVocabulary(status: VocabularyStatus): void {
    const panel = this.current
    if (panel === null || !(panel.add.canAdd || panel.add.canReadd)) {
      return
    }
    const request = {
      text: panel.selection.text,
      type: panel.selection.type,
      language: primaryLanguage(panel.selection.language),
      status,
      example: panel.selection.sentence,
    }
    this.save(
      'add',
      () => this.ports.vocabulary.add(request),
      (item) => panelMessages.added(item.status),
    )
  }

  /** 把目前選取的內容在單字庫中的項目切換為另一種狀態。 */
  toggleStatus(): void {
    const entry = this.current?.add.entry
    if (entry === null || entry === undefined) {
      return
    }
    const status: VocabularyStatus =
      entry.status === 'memorizing' ? 'mastered' : 'memorizing'
    this.save(
      'switch',
      () => this.ports.vocabulary.setStatus(entry.id, status),
      (item) => panelMessages.switched(item.status),
    )
  }

  /** 加入或切換失敗時按「重試」。 */
  retrySaving(): void {
    this.retrySave?.()
  }

  private save(
    operation: 'add' | 'switch',
    run: () => ReturnType<VocabularyService['add']>,
    completion: (item: VocabularyItem) => string,
  ): void {
    const generation = ++this.saveGeneration
    this.retrySave = () => this.save(operation, run, completion)
    this.update({ save: { kind: 'saving' }, completion: null })
    void run()
      .catch((): { status: 'unreachable' } => ({ status: 'unreachable' }))
      .then((outcome) => {
        if (outcome.status === 'ok') {
          // 先前已送出的操作仍會完成並更新標色
          this.ports.onSaved(outcome.value)
        }
        if (generation !== this.saveGeneration || this.current === null) {
          return
        }
        if (outcome.status === 'ok') {
          this.retrySave = null
          this.update({
            save: { kind: 'idle' },
            completion: completion(outcome.value),
            add: addAreaOf(
              this.ports.library(),
              this.current.selection,
              this.current.autoTranslated,
            ),
          })
        } else {
          this.update({
            save: { kind: 'failed', operation, reason: outcome.status },
          })
        }
      })
  }

  /** 設定取得完成（或重新取得）：面板還在等設定時，依新的設定繼續查詢。 */
  settingsChanged(): void {
    const panel = this.current
    if (panel === null) {
      return
    }
    this.libraryChanged()
    if (panel.lookup.kind !== 'loading') {
      return
    }
    const native = this.ports.nativeLanguage()
    if (native.kind === 'loading') {
      return
    }
    const nativeLanguage =
      native.kind === 'ready' ? native.nativeLanguage : null
    this.current = {
      ...(this.current ?? panel),
      nativeLanguage,
      canRequestAi: nativeLanguage !== null,
    }
    this.lookupGeneration += 1
    this.lookUp()
  }

  /** 查詢失敗時按「重試」。 */
  retryLookup(): void {
    if (this.current !== null) {
      this.lookupGeneration += 1
      this.lookUp()
    }
  }

  /** 使用者按下「請 AI 解釋」或「重試」。 */
  requestAi(): void {
    const panel = this.current
    if (panel === null || panel.nativeLanguage === null) {
      return
    }
    const generation = ++this.aiGeneration
    void requestAiExplanation(
      this.ports.aiExplainer,
      panel.selection,
      panel.nativeLanguage,
      this.updates,
      () => generation === this.aiGeneration && this.current !== null,
    )
  }

  private lookUp(): void {
    const panel = this.current
    if (panel === null) {
      return
    }
    const native = this.ports.nativeLanguage()
    if (native.kind === 'loading') {
      // 設定取得後由 settingsChanged 再查詢
      return
    }
    if (native.kind === 'none') {
      this.update({ lookup: { kind: 'failed', reason: 'unreachable' } })
      return
    }
    if (native.nativeLanguage === null) {
      this.update({ lookup: { kind: 'noNative' } })
      return
    }
    if (isSameLanguage(panel.selection.language, native.nativeLanguage)) {
      this.update({ lookup: { kind: 'skipped' } })
      return
    }
    const generation = this.lookupGeneration
    void lookUpExplanation(
      { dictionary: this.ports.dictionary, translator: this.ports.translator },
      panel.selection,
      native.nativeLanguage,
      this.updates,
      () => generation === this.lookupGeneration && this.current !== null,
    )
  }

  private update(
    change: Partial<
      Pick<
        PanelView,
        'lookup' | 'translation' | 'ai' | 'add' | 'save' | 'completion'
      >
    >,
  ): void {
    if (this.current === null) {
      return
    }
    this.current = { ...this.current, ...change }
    this.notify()
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }
}
