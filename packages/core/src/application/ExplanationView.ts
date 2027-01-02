import type { ShadowingStatus } from './port/ShadowingStatus'
import type {
  AiExplanation,
  DictionaryExplanation,
} from '../domain/explanation'
import type { DisplaySentence } from '../domain/DisplaySentence'
import type { ExplanationContext } from '../domain/ExplanationContext'
import { Selection } from '../domain/selection'
import type { Word } from '../domain/Word'
import type { ExplanationQuery } from './ExplanationQuery'
import type { Pronunciation } from './Pronunciation'
import type { ExplanationDisplay } from './port/ExplanationDisplay'
import type { LanguagePreference } from './port/LanguagePreference'
import type { ExplanationPanel } from './port/ExplanationPanel'
import type { PanelDisplay } from './port/PanelDisplay'
import type { PointerPosition } from './port/PointerPosition'

/** 滑鼠目前所在：字幕的某個詞、字幕框內沒有詞的地方、解釋面板，或這些以外。 */
export type PointerTarget =
  /** `word` 是畫面上的那個詞；字幕換成下一條後，同一個位置是另一個詞。`index` 為在字幕片段中的序號。 */
  | { readonly kind: 'word'; readonly word: Word; readonly index: number }
  | { readonly kind: 'subtitle' }
  | { readonly kind: 'panel' }
  | { readonly kind: 'outside' }

/** 取消排程的函式。 */
export type CancelTimer = () => void

/** 停留與離開計時需要的時鐘（extension 的 Clock 符合它）。 */
export interface ExplanationTimer {
  setTimeout(callback: () => void, delayMs: number): CancelTimer
}

export interface ExplanationViewPorts {
  /** 跟讀開啟時不能開啟面板（20261221-205519/FR-013）；沒有跟讀的畫面省略。 */
  readonly shadowing?: ShadowingStatus
  readonly query: ExplanationQuery
  readonly display: PanelDisplay & ExplanationDisplay
  /** 以母語解釋：設定還在取得、從未取得過，或已取得（母語可能尚未設定）。 */
  readonly preference: LanguagePreference
  /** 面板上的發音；沒有發音按鈕的畫面（網站的單字庫）省略。 */
  readonly pronunciation?: Pronunciation
  /** 面板由關閉變成開啟，或由開啟變成關閉。 */
  readonly onOpenChange?: (open: boolean) => void
  /** 查到辭典的結果（沒有收錄也算）；不必查詢時為 null。 */
  readonly onLookedUp?: (explanation: DictionaryExplanation | null) => void
  /** 以滑鼠停留開啟與離開自動關閉；沒有字幕的畫面（網站的單字庫）省略。 */
  readonly pointer?: {
    readonly clock: ExplanationTimer
    readonly position: PointerPosition
    /** 目前畫面上的顯示句；沒有字幕時為 null。 */
    readonly displaySentence: () => DisplaySentence | null
    /**
     * 選取的內容確定、開啟面板之前：畫面端記住選取的範圍並改以它為對象，回傳請 AI 解釋用的上下文；
     * 已經開著同一個選取（或不能選取）時回傳 null，不再開啟。
     */
    readonly select: (
      selection: Selection,
      displaySentence: DisplaySentence,
      from: Word,
      to: Word,
    ) => { readonly context?: ExplanationContext } | null
    /** 面板開啟（或改以新的內容為對象）之後。 */
    readonly opened?: () => void
  }
}

/** 停在單字上超過這麼久，解釋面板就以該單字開啟或改以該單字為對象。 */
const DWELL_MS = 300
/** 滑鼠離開選取的內容與解釋面板超過這麼久，解釋面板自動關閉。 */
const AUTO_CLOSE_MS = 300

/**
 * 解釋面板：以選取的內容開啟並查詢、請 AI 解釋、關閉，以及滑鼠的停留與離開：
 * 停在單字上達時限就開啟或換詞；離開選取的內容與面板達時限就自動關閉。
 * 改以其他內容為對象或關閉時，先前還沒回來的結果捨棄。
 * 等待 AI 解釋時面板固定：滑鼠的停留、點選、拖曳與離開都不關閉也不換對象（20261230-233556/R-05）。
 */
export class ExplanationView implements ExplanationPanel {
  private selection: Selection | null = null
  /** 選取內容所屬的字幕句與前後各一句，請 AI 解釋時一併送出。 */
  private context: ExplanationContext | undefined
  /** 目前內容的 AI 解釋；還沒請過、還沒回來或失敗時為 null。 */
  private aiExplanation: AiExplanation | null = null
  /** 辭典的結果還沒回來，或設定還在取得中而還沒查詢：設定改變時由 settingsChanged 重新查詢。 */
  private lookingUp = false
  /** 上一次查詢因為設定從未取得過而失敗；設定取得後要重新查詢。 */
  private settingsFailed = false
  /** 選取其他內容、關閉或重試查詢時遞增，先前的查詢結果就捨棄。 */
  private lookUpGeneration = 0
  /** 選取其他內容、關閉或再次請 AI 解釋時遞增，先前的 AI 結果就捨棄。 */
  private aiGeneration = 0
  /** 滑鼠上次所在：同一個詞或同一個區域只計時一次。 */
  private hovered: Word | 'subtitle' | 'panel' | 'outside' | null = null
  private cancelDwell: CancelTimer | undefined
  private cancelAutoClose: CancelTimer | undefined
  /** 離開選取的內容與面板已滿時限，但當時滑鼠停在另一個詞上而先不關閉：離開到沒有詞的地方就立即關閉。 */
  private autoCloseExpired = false
  /** AI 解釋送出後還沒回來。 */
  private waitingForAi = false
  /** AI 解釋回來時滑鼠不在選取的內容與面板上：滑鼠回到上面或改開另一個詞之前不自動關閉。 */
  private held = false
  /** 每次取得標音、改以其他內容為對象或關閉時遞增，只採用最後一次取得的結果。 */
  private transcriptionGeneration = 0
  /** 目前內容的標音取得失敗：重新查詢時一併再取得（20261230-233556/R-02）。 */
  private transcriptionFailed = false
  /** 重新發音、換對象或關閉時遞增，先前那次發音的結果捨棄。 */
  private speechGeneration = 0

  constructor(private readonly ports: ExplanationViewPorts) {}

  isOpen(): boolean {
    return this.selection !== null
  }

  /** 是否正在等 AI 解釋回來。 */
  isWaitingForAi(): boolean {
    return this.waitingForAi
  }

  /** 面板目前以哪個內容為對象；沒有開啟時為 null。 */
  getSelection(): Selection | null {
    return this.selection
  }

  /** 以選取的內容開啟面板（已開啟時改以它為對象）並查詢辭典；尚未設定母語時只提示到網站設定母語。 */
  lookUp(selection: Selection, context?: ExplanationContext): void {
    if (this.ports.shadowing?.isActive() === true) {
      return
    }
    const wasOpen = this.isOpen()
    this.cancelTimers()
    this.selection = selection
    this.context = context
    this.held = false
    this.discardAiExplanation()
    this.silence()
    this.ports.display.showPanel(
      selection,
      this.ports.preference.getNativeLanguage(),
    )
    if (!wasOpen) {
      this.ports.onOpenChange?.(true)
    }
    this.transcriptionFailed = false
    this.findTranscription(selection)
    this.query()
  }

  /** 能不能念目前的內容。 */
  canPronounce(): boolean {
    return (
      this.selection !== null &&
      this.ports.pronunciation?.isAvailable(this.selection.language) === true
    )
  }

  /** 語音清單改變時通知，重新判斷 `canPronounce`。 */
  readonly subscribeVoices = (listener: () => void): (() => void) =>
    this.ports.pronunciation?.subscribe(listener) ?? (() => {})

  /** 按發音按鈕：念出目前的內容。 */
  pronounce(): void {
    const { selection } = this
    const { pronunciation, display } = this.ports
    if (
      selection === null ||
      pronunciation === undefined ||
      !this.canPronounce()
    ) {
      return
    }
    this.speechGeneration += 1
    const generation = this.speechGeneration
    display.showPronunciation(null)
    void pronunciation
      .pronounce(selection.text, selection.language)
      .then((result) => {
        if (generation === this.speechGeneration) {
          display.showPronunciation(result)
        }
      })
  }

  /** 使用者自己播放影片：正在等 AI 解釋時立刻關閉面板。 */
  playbackStarted(): void {
    if (this.waitingForAi) {
      this.close()
    }
  }

  /** 查詢失敗時按「重試」。 */
  retryLookUp(): void {
    this.queryAgain()
  }

  /** 設定取得完成（或重新取得）：還沒查到時，依新的設定查詢。 */
  settingsChanged(): void {
    if (this.lookingUp || this.settingsFailed) {
      this.queryAgain()
    }
  }

  /** 使用者按下「請 AI 解釋」或「重試」；單字庫依使用者選的例句（`sentence`）。 */
  askAi(sentence?: string): void {
    const native = this.ports.preference.getNativeLanguage()
    if (this.selection === null || native === null) {
      return
    }
    this.discardAiExplanation()
    const generation = this.aiGeneration
    this.waitingForAi = true
    this.held = false
    this.cancelTimers()
    void this.ports.query
      .askAi(
        sentence === undefined
          ? this.selection
          : new Selection({ ...this.selection, sentence }),
        native,
        this.ports.display,
        () => generation === this.aiGeneration,
        this.context,
      )
      .then((explanation) => {
        if (generation !== this.aiGeneration) {
          return
        }
        if (explanation !== null) {
          this.aiExplanation = explanation
          this.ports.display.showAiExplanation(this.aiExplanation)
        }
        this.aiFinished()
      })
  }

  /** 按關閉鈕、換影片或關閉開關時關閉。 */
  close(): void {
    if (this.selection === null) {
      return
    }
    this.selection = null
    this.context = undefined
    this.lookingUp = false
    this.lookUpGeneration += 1
    this.transcriptionGeneration += 1
    this.transcriptionFailed = false
    this.held = false
    this.discardAiExplanation()
    this.silence()
    this.cancelTimers()
    this.ports.display.closePanel()
    this.ports.onOpenChange?.(false)
  }

  /**
   * 放開滑鼠時把 `displaySentence.wordsBetween(from, to)` 選為片語並開啟面板（由左往右或由右往左都可以）；
   * 起點與終點是同一個詞時視為點選該詞。
   */
  selectPhrase(displaySentence: DisplaySentence, from: Word, to: Word): void {
    const pointer = this.ports.pointer
    const words = displaySentence.wordsBetween(from, to)
    if (
      pointer === undefined ||
      this.waitingForAi ||
      words.length === 0 ||
      this.ports.shadowing?.isActive() === true
    ) {
      return
    }
    const single = from === to
    const selection = new Selection({
      text: words.map((word) => word.getText()).join(''),
      type: single ? 'word' : 'phrase',
      language: displaySentence.getLanguageTag(),
      sentence: displaySentence.getOriginal(),
    })
    const opening = pointer.select(selection, displaySentence, from, to)
    if (opening === null) {
      return
    }
    this.lookUp(selection, opening.context)
    pointer.opened?.()
    // 拖到字幕框外放開時，滑鼠已在選取的內容與面板以外：照常計時自動關閉
    if (typeof this.hovered !== 'object' && !this.isPointerOnPanel()) {
      this.startAutoClose()
    }
  }

  /**
   * 畫面上的顯示句換了（例如使用者手動播放而滑鼠沒有移動）：原本的停留計時作廢，
   * 選取的詞已不在畫面上，視為滑鼠不在選取的內容上，照常計時自動關閉。
   */
  displayChanged(): void {
    this.cancelDwellTimer()
    this.hovered = null
    if (
      this.isOpen() &&
      !this.waitingForAi &&
      !this.held &&
      !this.isPointerOnPanel()
    ) {
      this.startAutoClose()
    }
  }

  /**
   * 滑鼠移動後所在的位置。`pressed` 為按住左鍵（拖曳選取）；`moved` 為座標有改變
   * （版面改變產生的座標沒變的移動不計停留）。
   */
  pointerMoved(target: PointerTarget, pressed: boolean, moved: boolean): void {
    const at = target.kind === 'word' ? target.word : target.kind
    const changed = moved && at !== this.hovered
    this.hovered = at
    if (this.waitingForAi) {
      return
    }
    if (pressed) {
      // 按住左鍵（拖曳選取）時不計停留，也不自動關閉
      this.cancelTimers()
      return
    }
    if (!changed) {
      return
    }
    this.cancelDwellTimer()
    if (target.kind === 'word') {
      if (this.isPointerOnPanel()) {
        // 在選取的內容上：不計時
        this.held = false
        this.cancelAutoCloseTimer()
      } else {
        // 離開選取的內容與面板的計時照常進行；停在另一個詞上滿時限就改以該詞為對象
        this.startDwell(target.word)
        if (!this.held) {
          this.startAutoClose()
        }
      }
    } else if (target.kind === 'panel') {
      this.held = false
      this.cancelAutoCloseTimer()
    } else if (this.autoCloseExpired) {
      // 離開的時限已滿，只是當時停在另一個詞上：現在離開到沒有詞的地方，立即關閉
      this.cancelAutoCloseTimer()
      this.autoClose()
    } else if (!this.held) {
      this.startAutoClose()
    }
  }

  /** 開啟、換詞或關閉面板、換影片：進行中的計時都作廢。 */
  cancelTimers(): void {
    this.cancelDwellTimer()
    this.cancelAutoCloseTimer()
  }

  /** 換影片：連同滑鼠所在的記憶一起清掉。 */
  reset(): void {
    this.hovered = null
    this.cancelTimers()
  }

  /** 離開選取的內容與面板達時限：滑鼠仍不在選取的內容與面板上時自動關閉。 */
  autoClose(): void {
    if (!this.waitingForAi && !this.isPointerOnPanel()) {
      this.close()
    }
  }

  /** 重新查詢；標音取得失敗過時也再取得一次，已經取得過（包括沒有標音）的不再取。 */
  private queryAgain(): void {
    if (this.selection !== null && this.transcriptionFailed) {
      this.findTranscription(this.selection)
    }
    this.query()
  }

  /** 和辭典的查詢分開進行，失敗不影響辭典、翻譯與 AI 解釋。 */
  private findTranscription(selection: Selection): void {
    this.transcriptionGeneration += 1
    const generation = this.transcriptionGeneration
    const isCurrent = () => generation === this.transcriptionGeneration
    void this.ports.query
      .findTranscription(selection, this.ports.display, isCurrent)
      .then((obtained) => {
        if (isCurrent()) {
          this.transcriptionFailed = !obtained
        }
      })
  }

  private query(): void {
    const { selection } = this
    if (selection === null) {
      return
    }
    const { display, preference } = this.ports
    const loading = !preference.isLoaded()
    this.lookUpGeneration += 1
    this.lookingUp = loading
    this.settingsFailed = !loading && !preference.isAvailable()
    if (loading) {
      display.showLoading('dictionary')
      return
    }
    if (this.settingsFailed) {
      display.showLookUpFailure('unreachable')
      return
    }
    const native = preference.getNativeLanguage()
    display.showPanel(selection, native)
    if (native === null) {
      display.showSetNativeLanguagePrompt()
      this.ports.onLookedUp?.(null)
      return
    }
    const generation = this.lookUpGeneration
    this.lookingUp = true
    void this.ports.query
      .lookUp(
        selection,
        native,
        display,
        () => generation === this.lookUpGeneration,
      )
      .then((outcome) => {
        if (generation !== this.lookUpGeneration) {
          return
        }
        this.lookingUp = false
        if (outcome.kind === 'explained') {
          this.ports.onLookedUp?.(outcome.explanation)
        } else if (outcome.kind === 'skipped') {
          // 字幕語言與母語相同：不查詢，將存的翻譯為空
          this.ports.onLookedUp?.(null)
        }
      })
  }

  /** 目前的 AI 解釋與還沒回來的結果都不再使用。 */
  private discardAiExplanation(): void {
    this.aiGeneration += 1
    this.aiExplanation = null
    this.waitingForAi = false
  }

  /** AI 回來、失敗或逾時：恢復原本的規則。 */
  private aiFinished(): void {
    this.waitingForAi = false
    this.held = !this.isPointerOnPanel()
  }

  /** 換對象或關閉：停止念先前的內容。 */
  private silence(): void {
    this.speechGeneration += 1
    this.ports.pronunciation?.stop()
  }

  private isPointerOnPanel(): boolean {
    return (
      this.selection !== null &&
      this.ports.pointer?.position.isPointerOnSelectionOrPanel(
        this.selection,
      ) === true
    )
  }

  private startDwell(word: Word): void {
    this.cancelDwell = this.ports.pointer?.clock.setTimeout(() => {
      this.cancelDwell = undefined
      this.openDwelledWord(word)
    }, DWELL_MS)
  }

  /** 停留達時限：滑鼠還在這個詞上才以它為對象；字幕換成下一條後下面已經不是這個詞，不開啟。 */
  private openDwelledWord(word: Word): void {
    const pointer = this.ports.pointer
    const displaySentence = pointer?.displaySentence()
    if (
      displaySentence !== null &&
      displaySentence !== undefined &&
      pointer?.position.isPointerOnWord(word) === true
    ) {
      this.selectPhrase(displaySentence, word, word)
    }
  }

  private startAutoClose(): void {
    if (
      !this.isOpen() ||
      this.cancelAutoClose !== undefined ||
      this.autoCloseExpired
    ) {
      return
    }
    this.cancelAutoClose = this.ports.pointer?.clock.setTimeout(() => {
      this.cancelAutoClose = undefined
      if (typeof this.hovered === 'object' && this.hovered !== null) {
        // 計時結束時停在另一個詞上：先不關閉，改由停留決定
        this.autoCloseExpired = true
        return
      }
      this.autoClose()
    }, AUTO_CLOSE_MS)
  }

  private cancelDwellTimer(): void {
    this.cancelDwell?.()
    this.cancelDwell = undefined
  }

  private cancelAutoCloseTimer(): void {
    this.cancelAutoClose?.()
    this.cancelAutoClose = undefined
    this.autoCloseExpired = false
  }
}
