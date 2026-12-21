import { useSyncExternalStore } from 'react'
import {
  Word,
  type AddUnavailableReason,
  type AiExplanation,
  type AiState,
  type DictionaryExplanation,
  type ExplanationDisplay,
  type LoadingArea,
  type LookupState,
  type MasteryStatus,
  type PanelDisplay,
  type PointerPosition,
  type PointerTarget,
  type SaveCompletion,
  type SaveOperation,
  type Selection,
  type TranslationState,
  type VocabularyActionDisplay,
  type VocabularyStatus,
} from 'core'
import type { MarkScreen } from '../application/port/MarkScreen'
import type {
  ServiceNotice,
  ShownSentence,
  SubtitleNotice,
  SubtitleScreen,
  TranslationView,
} from '../application/port/SubtitleScreen'
import type { WordRange } from '../application/selectWord'
import type { HighlightMark, HighlightRange } from '../domain/highlightMatcher'

/** 畫面上的顯示句，連同翻譯列與單字庫的標示。 */
export interface SubtitleView extends ShownSentence {
  readonly translation: TranslationView | { readonly kind: 'noSettings' }
  /** 依單字庫標示的單字與片語。 */
  readonly marks: readonly HighlightMark[]
}

/** 解釋面板的加入區。 */
export interface AddAreaView {
  readonly reasons: readonly AddUnavailableReason[]
  /** 選取的內容在單字庫中的狀態；不在單字庫時為 null。 */
  readonly status: VocabularyStatus | null
  /** 提供「記憶中」「已熟練」兩個按鈕。 */
  readonly canChoose: boolean
  /** 將存的翻譯；還在查詢時為 null。 */
  readonly translationToSave: string | null
}

/** 加入或切換狀態的進度。 */
export type SaveState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'saving' }
  | {
      readonly kind: 'failed'
      readonly operation: SaveOperation
      readonly reason: 'unreachable' | 'error'
      /** 服務回覆的錯誤代碼。 */
      readonly code?: string
    }

/** 解釋面板的畫面內容（UI-03）。 */
export interface PanelView {
  readonly selection: Selection
  readonly nativeLanguage: string | null
  readonly lookup: LookupState
  /** 查詢所用的原形；與選取的內容相同或沒有查到時為 null。 */
  readonly baseForm: string | null
  readonly translation: TranslationState
  readonly ai: AiState
  /** 是否提供「請 AI 解釋」：尚未設定母語或從未取得過設定時不提供。 */
  readonly canAskAi: boolean
  readonly add: AddAreaView
  readonly save: SaveState
  /** 剛完成的加入或切換，供播報；沒有時為 null。 */
  readonly completion: {
    readonly kind: SaveCompletion
    readonly status: VocabularyStatus
  } | null
}

/** 插件在影片頁的整個畫面。 */
export interface PluginView {
  readonly switchOn: boolean
  readonly settingsButtonShown: boolean
  /** 設定面板；沒有打開時為 null。 */
  readonly settingsPanel: { readonly showTranslation: boolean } | null
  readonly notice: SubtitleNotice | null
  readonly serviceNotice: ServiceNotice | null
  readonly subtitle: SubtitleView | null
  /** 拖曳中涵蓋的詞；沒有在拖曳時為 null。 */
  readonly dragSelection: WordRange | null
  /** 插件的字幕取代 YouTube 原本的字幕。 */
  readonly replacesOriginalCaption: boolean
  readonly panel: PanelView | null
}

/** 滑鼠在畫面上的位置；詞以它在顯示句片段清單中的序號表示。 */
export type ScreenPosition =
  | { readonly kind: 'word'; readonly index: number }
  | { readonly kind: 'subtitle' | 'panel' | 'outside' }

const EMPTY_ADD_AREA: AddAreaView = {
  reasons: [],
  status: null,
  canChoose: false,
  translationToSave: null,
}

/**
 * 插件在影片頁的畫面：控制列的開關與設定按鈕、設定面板、字幕與標示、拖曳中的選取、解釋面板。
 * 持有目前的畫面內容，React 元件以 {@link usePluginView} 讀取並在改變時重新渲染。
 */
export class PluginUi
  implements
    SubtitleScreen,
    MarkScreen,
    PanelDisplay,
    ExplanationDisplay,
    VocabularyActionDisplay,
    PointerPosition
{
  private current: PluginView = {
    switchOn: false,
    settingsButtonShown: false,
    settingsPanel: null,
    notice: null,
    serviceNotice: null,
    subtitle: null,
    dragSelection: null,
    replacesOriginalCaption: false,
    panel: null,
  }
  private readonly listeners = new Set<() => void>()
  /** 目前顯示句的詞，序號與片段清單相同；換成另一條顯示句後是另一批詞。 */
  private words: readonly Word[] = []
  /** 滑鼠目前所在。 */
  private pointer: PointerTarget = { kind: 'outside' }

  view(): PluginView {
    return this.current
  }

  /** 訂閱畫面內容的改變；回傳取消訂閱的函式。 */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  // 控制列與設定面板

  showSwitch(enabled: boolean): void {
    this.update({ switchOn: enabled })
  }

  /** 控制列掛上播放器後，在開關右邊顯示設定按鈕。 */
  showSettingsButton(): void {
    this.update({ settingsButtonShown: true })
  }

  showSettingsPanel(showTranslation: boolean): void {
    this.update({ settingsPanel: { showTranslation } })
  }

  closeSettingsPanel(): void {
    this.update({ settingsPanel: null })
  }

  showTranslationSetting(showTranslation: boolean): void {
    if (this.current.settingsPanel !== null) {
      this.showSettingsPanel(showTranslation)
    }
  }

  // 字幕、提示與標示

  showNotice(notice: SubtitleNotice | null): void {
    this.update({ notice })
  }

  showServiceNotRunning(reason: ServiceNotice | null): void {
    this.update({ serviceNotice: reason })
  }

  replaceOriginalCaption(replaced: boolean): void {
    this.update({ replacesOriginalCaption: replaced })
  }

  showSubtitle(
    sentence: ShownSentence | null,
    translation: TranslationView,
  ): void {
    const shown = this.current.subtitle
    // 滑鼠下的詞以顯示句目前提供的詞為準（顯示句重建後也跟著換）
    this.words = sentence?.parts ?? []
    if (
      shown?.original !== sentence?.original ||
      shown?.language !== sentence?.language ||
      JSON.stringify(shown?.segments) !== JSON.stringify(sentence?.segments)
    ) {
      // 換成另一條顯示句：原本的詞不在畫面上了，拖曳中的選取也取消
      this.update({ dragSelection: null })
    }
    this.update({
      subtitle:
        sentence === null ? null : { ...sentence, translation, marks: [] },
    })
  }

  showSettingsUnreadable(): void {
    const { subtitle } = this.current
    if (subtitle !== null) {
      this.update({
        subtitle: { ...subtitle, translation: { kind: 'noSettings' } },
      })
    }
  }

  mark(
    _text: string,
    masteryStatus: MasteryStatus,
    range: HighlightRange,
  ): void {
    const { subtitle } = this.current
    if (subtitle !== null) {
      this.update({
        subtitle: {
          ...subtitle,
          marks: [...subtitle.marks, { ...range, status: masteryStatus }],
        },
      })
    }
  }

  /** 標示拖曳中涵蓋的詞：從按下的詞 `from` 到滑鼠所在的詞 `to`（不分先後）。 */
  showDragSelection(from: number, to: number): void {
    this.update({
      dragSelection: { first: Math.min(from, to), last: Math.max(from, to) },
    })
  }

  /** 放開滑鼠：拖曳的標示消失；拖曳中換成另一條顯示句而取消時回傳 null。 */
  endDragSelection(): WordRange | null {
    const { dragSelection } = this.current
    this.update({ dragSelection: null })
    return dragSelection
  }

  // 滑鼠的位置

  /** 記下滑鼠所在，回傳它在目前畫面上指的詞或區域。 */
  pointerAt(position: ScreenPosition): PointerTarget {
    if (position.kind === 'word') {
      const { index } = position
      const word = this.words.at(index)
      this.pointer =
        word === undefined
          ? { kind: 'subtitle' }
          : { kind: 'word', word, index }
    } else {
      this.pointer = { kind: position.kind }
    }
    return this.pointer
  }

  isPointerOnSelectionOrPanel(selection: Selection): boolean {
    const { pointer } = this
    if (pointer.kind === 'panel') {
      return this.current.panel !== null
    }
    const { subtitle } = this.current
    return (
      pointer.kind === 'word' &&
      this.isPointerOnWord(pointer.word) &&
      subtitle !== null &&
      subtitle.original === selection.sentence &&
      subtitle.selected !== null &&
      pointer.index >= subtitle.selected.first &&
      pointer.index <= subtitle.selected.last
    )
  }

  isPointerOnWord(word: Word): boolean {
    const { pointer } = this
    return (
      pointer.kind === 'word' &&
      pointer.word === word &&
      this.words[pointer.index] === word
    )
  }

  // 解釋面板

  showPanel(selection: Selection, nativeLanguage: string | null): void {
    const { panel } = this.current
    this.update({
      panel:
        panel?.selection === selection
          ? { ...panel, nativeLanguage }
          : {
              selection,
              nativeLanguage,
              lookup: { kind: 'skipped' },
              baseForm: null,
              translation: { kind: 'none' },
              ai: { kind: 'idle' },
              canAskAi: false,
              add: EMPTY_ADD_AREA,
              save: { kind: 'idle' },
              completion: null,
            },
    })
  }

  closePanel(): void {
    this.update({ panel: null })
  }

  showSetNativeLanguagePrompt(): void {
    this.updatePanel({ lookup: { kind: 'noNative' } })
  }

  showLoading(area: LoadingArea): void {
    switch (area) {
      case 'dictionary':
        this.updatePanel({
          lookup: { kind: 'loading' },
          baseForm: null,
          translation: { kind: 'none' },
        })
        break
      case 'translation':
        this.updatePanel({ translation: { kind: 'loading' } })
        break
      case 'ai':
        this.updatePanel({ ai: { kind: 'loading' } })
        break
      case 'save':
        this.updatePanel({ save: { kind: 'saving' }, completion: null })
        break
    }
  }

  showDictionaryExplanation(explanation: DictionaryExplanation): void {
    this.updatePanel({
      lookup: { kind: 'done', dictionary: explanation.getResult() },
    })
  }

  showNotInDictionary(explanation: DictionaryExplanation): void {
    this.updatePanel({
      lookup: { kind: 'done', dictionary: explanation.getResult() },
    })
  }

  showBaseForm(baseForm: string): void {
    this.updatePanel({ baseForm })
  }

  showLookUpFailure(reason: 'unreachable' | 'error'): void {
    this.updatePanel({ lookup: { kind: 'failed', reason } })
  }

  showMachineTranslation(translation: string): void {
    this.updatePanel({ translation: { kind: 'text', text: translation } })
  }

  showUntranslatable(): void {
    this.updatePanel({ translation: { kind: 'unavailable' } })
  }

  showAskAi(): void {
    this.updatePanel({ canAskAi: true })
  }

  showAiExplanation(explanation: AiExplanation): void {
    this.updatePanel({ ai: { kind: 'result', text: explanation.getText() } })
  }

  showAiFailure(): void {
    this.updatePanel({ ai: { kind: 'failed' } })
  }

  // 解釋面板的加入區

  showAddUnavailable(reasons: readonly AddUnavailableReason[]): void {
    this.updatePanel({ add: { ...EMPTY_ADD_AREA, reasons } })
  }

  showTranslationToSave(translation: string | null): void {
    this.updateAddArea({ canChoose: true, translationToSave: translation })
  }

  showEntryStatus(status: VocabularyStatus, completion?: SaveCompletion): void {
    this.updateAddArea({ canChoose: true, status })
    if (completion !== undefined) {
      this.updatePanel({
        save: { kind: 'idle' },
        completion: { kind: completion, status },
      })
    }
  }

  showSaveFailure(
    operation: SaveOperation,
    reason: 'unreachable' | 'error',
    code?: string,
  ): void {
    this.updatePanel({ save: { kind: 'failed', operation, reason, code } })
  }

  private updateAddArea(change: Partial<AddAreaView>): void {
    const { panel } = this.current
    if (panel !== null) {
      this.updatePanel({ add: { ...panel.add, ...change } })
    }
  }

  private updatePanel(change: Partial<PanelView>): void {
    const { panel } = this.current
    if (panel !== null) {
      this.update({ panel: { ...panel, ...change } })
    }
  }

  private update(change: Partial<PluginView>): void {
    this.current = { ...this.current, ...change }
    for (const listener of this.listeners) {
      listener()
    }
  }
}

/** 讀取插件的畫面內容，改變時重新渲染。 */
export function usePluginView(ui: PluginUi): PluginView {
  return useSyncExternalStore(ui.subscribe, () => ui.view())
}
