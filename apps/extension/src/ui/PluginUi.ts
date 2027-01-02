import { useSyncExternalStore } from 'react'
import {
  Word,
  type AddUnavailableReason,
  type AiExplanation,
  type AiState,
  type DictionaryExplanation,
  type ExplanationDisplay,
  type ExplanationView,
  type InterfaceTextCode,
  type InterfaceTextKeeper,
  type LanguagePreference,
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
  type VocabularyCollector,
  type VocabularyStatus,
  PronunciationResult,
  type Transcription,
} from 'core'
import type { BilingualSubtitle } from '../application/BilingualSubtitle'
import type { BackgroundNoise } from '../application/BackgroundNoise'
import type { VideoBlur } from '../application/VideoBlur'
import type { BlurScreen } from '../application/port/BlurScreen'
import type { HoverPause } from '../application/HoverPause'
import type { QuickSwitch } from '../application/QuickSwitch'
import type { CancelTimer, Clock } from '../application/port/Clock'
import type { MarkScreen } from '../application/port/MarkScreen'
import type { NoiseScreen } from '../application/port/NoiseScreen'
import type {
  QuickSwitchScreen,
  SwitchHint,
} from '../application/port/QuickSwitchScreen'
import type { InterferenceSettings } from '../application/port/SettingsStore'
import type { Shadowing } from '../application/Shadowing'
import type {
  ShadowingAnnouncement,
  ShadowingScreen,
} from '../application/port/ShadowingScreen'
import type {
  ServiceNotice,
  ShownSentence,
  SubtitleNotice,
  SubtitleScreen,
  TranslationView,
} from '../application/port/SubtitleScreen'
import type { WordRange } from '../application/selectWord'
import type {
  SaveRequest,
  VocabularyActions,
} from '../application/VocabularyActions'
import type { VocabularyMarker } from '../application/VocabularyMarker'
import type { DisplaySentence } from '../domain/DisplaySentence'
import type { HighlightMark, HighlightRange } from '../domain/highlightMatcher'
import type { ListeningInterference } from '../domain/ListeningInterference'
import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import { RecordingStatus } from '../domain/RecordingStatus'
import type { SelfCheckReason } from '../domain/SelfCheckReason'
import { ShadowingAction } from '../domain/ShadowingAction'
import type {
  ConditionDetail,
  ShadowingCondition,
  UnmetCondition,
} from '../domain/ShadowingCondition'
import type { ShadowingResult } from '../domain/ShadowingResult'
import type { TranslationStatus } from '../domain/TranslationStatus'
import type { KeyMode } from './KeyMode'
import { ShadowingButton } from './ShadowingButton'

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
  /** 選取內容的標音；還沒取得或沒有時為 null。 */
  readonly transcription: Transcription | null
  /** 沒有念成而要說明的結果；沒有時為 null。 */
  readonly speechError:
    PronunciationResult.OFFLINE | PronunciationResult.FAILED | null
  /** 是否提供「請 AI 解釋」：尚未設定母語或從未取得過設定時不提供。 */
  readonly canAskAi: boolean
  readonly add: AddAreaView
  readonly save: SaveState
  /** 當天加入超過建議個數時要提醒的個數；沒有提醒時為 null（20261225-153844/UI-04）。 */
  readonly dailyPace: number | null
  /** 剛完成的加入或切換，供播報；沒有時為 null。 */
  readonly completion: {
    readonly kind: SaveCompletion
    readonly status: VocabularyStatus
  } | null
}

/** 跟讀框：影片因跟讀停下時在字幕的位置（20261221-205519/UI-04）。 */
export interface ShadowingBoxView {
  /** 結果；還沒按「對答案」時為 null，顯示提示。 */
  readonly result: ShadowingResult | null
  /** 結果中翻譯的語言。 */
  readonly nativeLanguage: string | null
  /** 翻譯還不能顯示時的狀況。 */
  readonly translationStatus: {
    readonly status: TranslationStatus
    readonly sourceLanguage: string
    readonly nativeLanguage: string | null
  } | null
  readonly nothingHeard: boolean
  /** 改成自己核對的原因。 */
  readonly selfCheck: {
    readonly reason: SelfCheckReason
    readonly language: string
  } | null
  /** 由左到右的按鈕列。 */
  readonly buttons: readonly ShadowingButton[]
}

/** 插件在影片頁的跟讀畫面。 */
export interface ShadowingView {
  readonly on: boolean
  /** 跟讀關閉且不能使用的原因。 */
  readonly unavailable: UnmetCondition | null
  /** 跟讀暫停作用的原因。 */
  readonly suspended: UnmetCondition | null
  readonly box: ShadowingBoxView | null
  /** 錄音中已錄的秒數；沒有在錄音時為 null。 */
  readonly recordingSeconds: number | null
  /** 供讀螢幕軟體讀出的狀況；還沒有時為 null。 */
  readonly announcement: ShadowingAnnouncement | null
}

const EMPTY_BOX: ShadowingBoxView = {
  result: null,
  nativeLanguage: null,
  translationStatus: null,
  nothingHeard: false,
  selfCheck: null,
  buttons: [],
}

/** 插件在影片頁的整個畫面。 */
export interface PluginView {
  /** 介面文字已經取得（或確定取不到），可以顯示插件自己的文字。 */
  readonly textsReady: boolean
  readonly switchOn: boolean
  readonly settingsButtonShown: boolean
  /** 設定面板；沒有打開時為 null。 */
  readonly settingsPanel: {
    readonly showTranslation: boolean
    readonly quickSwitchEnabled: boolean
    readonly interference: ListeningInterference
    readonly blurLevel: number
    readonly noiseVolume: number
    readonly noiseUnplayable: boolean
    readonly blurUnavailable: boolean
    readonly shadowingEnabled: boolean
  } | null
  /** 快速切換的提示；沒有時為 null。 */
  readonly switchHint: SwitchHint | null
  readonly notice: SubtitleNotice | null
  readonly serviceNotice: ServiceNotice | null
  readonly subtitle: SubtitleView | null
  /** 拖曳中涵蓋的詞；沒有在拖曳時為 null。 */
  readonly dragSelection: WordRange | null
  /** 插件的字幕取代 YouTube 原本的字幕。 */
  readonly replacesOriginalCaption: boolean
  readonly panel: PanelView | null
  readonly shadowing: ShadowingView
}

/** 滑鼠在畫面上的位置；詞以它在顯示句片段清單中的序號表示。 */
export type ScreenPosition =
  | { readonly kind: 'word'; readonly index: number }
  | { readonly kind: 'subtitle' | 'panel' | 'outside' }

/** 快速切換的提示顯示這麼久（設計記號 --duration-hint）。 */
const HINT_DURATION_MS = 1000

const EMPTY_ADD_AREA: AddAreaView = {
  reasons: [],
  status: null,
  canChoose: false,
  translationToSave: null,
}

/** 使用者在畫面上的操作轉達的對象。 */
export interface PluginControls {
  readonly subtitle: BilingualSubtitle
  readonly shadowing: Shadowing
  readonly quickSwitch: QuickSwitch
  readonly pluginSwitch: PluginSwitch
  readonly displaySettings: PluginDisplaySettings
  readonly preference: LanguagePreference
  readonly hover: HoverPause
  readonly explanation: ExplanationView
  readonly collector: VocabularyCollector
  readonly addArea: VocabularyActions
  readonly marker: VocabularyMarker
}

/**
 * 插件在影片頁的畫面：控制列的開關與設定按鈕、設定面板、字幕與標示、拖曳中的選取、解釋面板。
 * 持有目前的畫面內容，React 元件以 {@link usePluginView} 讀取並在改變時重新渲染；
 * 元件上的操作也由它轉達給 {@link PluginControls}。
 */
export class PluginUi
  implements
    SubtitleScreen,
    MarkScreen,
    PanelDisplay,
    ExplanationDisplay,
    VocabularyActionDisplay,
    PointerPosition,
    ShadowingScreen,
    QuickSwitchScreen,
    NoiseScreen,
    BlurScreen
{
  private controls: PluginControls | null = null
  private noise: BackgroundNoise | undefined
  private blur: VideoBlur | undefined
  /** 按鍵由誰處理，跟讀開啟或關閉時更換。 */
  private keyMode: KeyMode | null = null
  /** 這次按下已由插件處理：按住期間影片開始播放或條件改變後，重複的按鍵仍要攔下。 */
  private handledKeyHeld = false
  private current: PluginView = {
    textsReady: false,
    switchOn: false,
    settingsButtonShown: false,
    settingsPanel: null,
    switchHint: null,
    notice: null,
    serviceNotice: null,
    subtitle: null,
    dragSelection: null,
    replacesOriginalCaption: false,
    panel: null,
    shadowing: {
      on: false,
      unavailable: null,
      suspended: null,
      box: null,
      recordingSeconds: null,
      announcement: null,
    },
  }
  private readonly listeners = new Set<() => void>()
  /** 目前顯示句的詞，序號與片段清單相同；換成另一條顯示句後是另一批詞。 */
  private words: readonly Word[] = []
  /** 滑鼠目前所在。 */
  private pointer: PointerTarget = { kind: 'outside' }
  /** 快速切換關閉面板時滑鼠停著的詞（在顯示句中的位置與原文）。 */
  private heldWord: {
    readonly index: number
    readonly original: string | null
  } | null = null
  private subtitleHover: () => boolean = () => false
  private cancelHint: CancelTimer | undefined

  constructor(
    private readonly clock: Clock,
    private readonly interfaceTexts: InterfaceTextKeeper,
  ) {}

  view(): PluginView {
    return this.current
  }

  /** 訂閱畫面內容的改變；回傳取消訂閱的函式。 */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** 給定操作的對象與一開始的按鍵模式；用例需要這個畫面，所以在它們建立之後才給定。 */
  connect(controls: PluginControls, keyMode: KeyMode): void {
    this.controls = controls
    this.keyMode = keyMode
  }

  /** 影片播放時依位置更新目前的字幕。 */
  refresh(): void {
    this.controls?.subtitle.refresh()
  }

  /** 使用者在頁面上點擊或按鍵：等使用者操作的翻譯與背景噪音可以開始。 */
  userActed(): void {
    this.controls?.subtitle.userActed()
    this.allowNoise()
  }

  /**
   * 載入影片頁、換影片與打開插件開關時取得最新的介面文字，整批換上；取不到時維持目前的文字。
   * 字幕、翻譯與標色不等它；第一次取得之前不顯示插件自己的文字。
   */
  async refreshInterfaceTexts(): Promise<void> {
    await this.interfaceTexts.refresh()
    if (!this.current.textsReady) {
      this.update({ textsReady: true })
    }
  }

  // 按鍵

  /**
   * 處理一次按鍵，回傳是否不再交給 YouTube（20261221-205519/R-06、20261223-190509/R-01）：
   * 由目前的按鍵模式決定要不要處理；按住不放時不重複執行，正在輸入文字或按著修飾鍵時照原本的用途。
   */
  pressKey(
    key: string,
    typing: boolean,
    modifierDown: boolean,
    repeated: boolean,
  ): boolean {
    if (this.keyMode === null) {
      return false
    }
    const passThrough = typing || modifierDown
    const canPress = !passThrough && this.keyMode.canPress(key)
    if (repeated) {
      return canPress || (!passThrough && this.handledKeyHeld)
    }
    this.handledKeyHeld = canPress
    if (canPress) {
      this.keyMode.press(key)
    }
    return canPress
  }

  // 控制列與設定面板

  /** 按下插件開關：立即套用並存下，打開時取得設定。 */
  async toggleSwitch(): Promise<void> {
    if (this.controls === null) {
      return
    }
    const { pluginSwitch, subtitle } = this.controls
    const on = !pluginSwitch.isEnabled()
    const saved = on ? pluginSwitch.turnOn() : pluginSwitch.turnOff()
    subtitle.switchChanged()
    await saved
    if (on) {
      await Promise.all([subtitle.syncSettings(), this.refreshInterfaceTexts()])
    }
  }

  /** 按下「跟讀」。 */
  toggleShadowing(): void {
    this.controls?.shadowing.toggle()
  }

  /** 按下設定按鈕：打開或關閉設定面板。 */
  toggleSettingsPanel(): void {
    if (this.controls === null) {
      return
    }
    if (this.current.settingsPanel === null) {
      this.showSettingsPanel(
        this.controls.displaySettings,
        this.isNoiseUnplayable(),
        this.blur?.isUnavailable() ?? false,
        this.controls.shadowing.isEnabled(),
      )
    } else {
      this.closeSettingsPanel()
    }
  }

  /** 切換「顯示字幕翻譯」：立即套用並存下，所有分頁同步。 */
  async setShowTranslation(on: boolean): Promise<void> {
    if (this.controls === null) {
      return
    }
    const { displaySettings, subtitle } = this.controls
    displaySettings.setShowTranslation(on)
    subtitle.applyDisplaySettings()
    await displaySettings.remember()
  }

  /** 切換「快速切換」：立即套用並存下，所有分頁同步。 */
  async setQuickSwitchEnabled(on: boolean): Promise<void> {
    if (this.controls === null) {
      return
    }
    const { displaySettings, subtitle } = this.controls
    subtitle.applyQuickSwitchSetting(on)
    await displaySettings.remember()
  }

  /** 更換聽力干擾：立即套用並存下，所有分頁同步；選到目前的選項時什麼都不變。 */
  async chooseInterference(interference: ListeningInterference): Promise<void> {
    if (this.controls === null) {
      return
    }
    const { displaySettings, subtitle } = this.controls
    if (interference === displaySettings.getListeningInterference()) {
      return
    }
    subtitle.applyInterferenceSettings({ interference })
    await displaySettings.rememberInterference()
  }

  /** 調整模糊程度：立即套用並存下，所有分頁同步。 */
  setBlurLevel(blurLevel: number): Promise<void> {
    return this.adjustInterference({ blurLevel })
  }

  /** 調整噪音音量：立即套用並存下，所有分頁同步。 */
  setNoiseVolume(volume: number): Promise<void> {
    return this.adjustInterference({ volume })
  }

  private async adjustInterference(
    changed: Partial<InterferenceSettings>,
  ): Promise<void> {
    if (this.controls === null) {
      return
    }
    const { displaySettings, subtitle } = this.controls
    subtitle.applyInterferenceSettings(changed)
    await displaySettings.remember()
  }

  showSwitch(enabled: boolean): void {
    this.update({ switchOn: enabled })
    if (!enabled) {
      this.clearSwitchHint()
    }
  }

  // 背景噪音

  useBackgroundNoise(noise: BackgroundNoise): void {
    this.noise = noise
  }

  /** 影片、音量、開關或設定改變。 */
  refreshNoise(): void {
    void this.noise?.refresh()
  }

  /** 使用者點擊或按鍵：瀏覽器原本不准發出聲音時，從這次起播放；顯示無法播放時只由「重試」等重新嘗試。 */
  allowNoise(): void {
    if (this.noise?.isUnplayable() === false) {
      this.refreshNoise()
    }
  }

  retryNoise(): void {
    void this.noise?.retry()
  }

  isNoiseUnplayable(): boolean {
    return this.noise?.isUnplayable() ?? false
  }

  showNoiseFailure(): void {
    this.updateSettingsPanel({ noiseUnplayable: true })
  }

  clearNoiseFailure(): void {
    this.updateSettingsPanel({ noiseUnplayable: false })
  }

  showInterferenceSettings(changed: Partial<InterferenceSettings>): void {
    this.updateSettingsPanel({
      ...(changed.interference === undefined
        ? {}
        : { interference: changed.interference }),
      ...(changed.blurLevel === undefined
        ? {}
        : { blurLevel: changed.blurLevel }),
      ...(changed.volume === undefined ? {} : { noiseVolume: changed.volume }),
    })
  }

  // 高斯模糊

  useVideoBlur(blur: VideoBlur): void {
    this.blur = blur
  }

  /** 選項、插件開關、廣告、跟讀的開關或影片改變。 */
  refreshBlur(): void {
    void this.blur?.refresh()
  }

  retryBlur(): void {
    void this.blur?.retry()
  }

  showBlurFailure(): void {
    this.updateSettingsPanel({ blurUnavailable: true })
  }

  clearBlurFailure(): void {
    this.updateSettingsPanel({ blurUnavailable: false })
  }

  // 快速切換

  /** 快速切換關閉面板：滑鼠停在詞上時記下它，離開該詞再停留才會再開啟。 */
  closePanelForSwitch(): void {
    const { pointer } = this
    this.heldWord =
      pointer.kind === 'word'
        ? { index: pointer.index, original: this.shownOriginal() }
        : null
    this.controls?.explanation.close()
  }

  /** 切換後提早播放、還沒到切換到的句子出現的期間。 */
  private isLeadingIn(): boolean {
    return this.controls?.quickSwitch.isLeadingIn() === true
  }

  /** 畫面上目前顯示的顯示句原文；沒有字幕時為 null。 */
  private shownOriginal(): string | null {
    return this.current.subtitle?.original ?? null
  }

  /** 由畫面提供判斷滑鼠是否停在字幕框上的方法。 */
  watchSubtitleHover(probe: () => boolean): void {
    this.subtitleHover = probe
  }

  isPointerOnSubtitle(): boolean {
    return this.subtitleHover()
  }

  showSwitchHint(message: SwitchHint): void {
    this.cancelHint?.()
    this.update({ switchHint: message })
    this.cancelHint = this.clock.setTimeout(
      () => this.clearSwitchHint(),
      HINT_DURATION_MS,
    )
  }

  /** 提示到時、插件開關關閉、換影片或廣告開始時收起。 */
  clearSwitchHint(): void {
    this.cancelHint?.()
    this.cancelHint = undefined
    if (this.current.switchHint !== null) {
      this.update({ switchHint: null })
    }
  }

  /** 控制列掛上播放器後，在開關右邊顯示設定按鈕。 */
  showSettingsButton(): void {
    this.update({ settingsButtonShown: true })
  }

  showSettingsPanel(
    settings: PluginDisplaySettings,
    noiseUnplayable: boolean,
    blurUnavailable: boolean,
    shadowingEnabled: boolean,
  ): void {
    this.noise?.preload()
    this.update({
      settingsPanel: {
        showTranslation: settings.isTranslationShown(),
        quickSwitchEnabled: settings.isQuickSwitchEnabled(),
        interference: settings.getListeningInterference(),
        blurLevel: settings.getBlurLevel(),
        noiseVolume: settings.getNoiseVolume(),
        noiseUnplayable,
        blurUnavailable,
        shadowingEnabled,
      },
    })
  }

  closeSettingsPanel(): void {
    this.update({ settingsPanel: null })
  }

  showTranslationSetting(showTranslation: boolean): void {
    this.updateSettingsPanel({ showTranslation })
    // 顯示結果期間，跟讀的翻譯跟著新設定更新
    this.controls?.shadowing.applyDisplaySettings()
  }

  showQuickSwitchSetting(quickSwitchEnabled: boolean): void {
    this.updateSettingsPanel({ quickSwitchEnabled })
  }

  private updateSettingsPanel(
    change: Partial<NonNullable<PluginView['settingsPanel']>>,
  ): void {
    const { settingsPanel } = this.current
    if (
      settingsPanel !== null &&
      Object.entries(change).some(
        ([key, value]) =>
          settingsPanel[key as keyof typeof settingsPanel] !== value,
      )
    ) {
      this.update({ settingsPanel: { ...settingsPanel, ...change } })
    }
  }

  // 字幕、提示與標示

  showNotice(notice: SubtitleNotice | null): void {
    this.update({ notice })
  }

  showServiceNotRunning(reason: ServiceNotice | null): void {
    this.update({ serviceNotice: reason })
  }

  /** 按下服務提示的關閉鈕。 */
  dismissServiceNotice(): void {
    this.controls?.subtitle.dismissServiceNotice()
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

  /** 藏住畫面上的原文與翻譯（跟讀作用中）。 */
  hideSubtitle(): void {
    this.showSubtitle(null, { kind: 'none' })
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

  /** 拖曳到片段清單中第 `to` 個的詞；`from` 為按下的詞。 */
  dragOver(from: number, to: number): void {
    const display = this.controls?.subtitle.shownDisplay()
    const first = display?.partAt(from)
    const last = display?.partAt(to)
    if (display != null && first !== undefined && last !== undefined) {
      this.showDragSelection(display, first, last)
    }
  }

  /** 標示拖曳中涵蓋的詞：從按下的詞 `from` 到滑鼠所在的詞 `to`（不分先後）。 */
  showDragSelection(
    displaySentence: DisplaySentence,
    from: Word,
    to: Word,
  ): void {
    // 等 AI 解釋時面板固定，拖曳也不出現新的選取（20261230-233556/R-05）
    if (this.controls?.explanation.isWaitingForAi() === true) {
      return
    }
    const words = displaySentence.wordsBetween(from, to)
    const first = words.at(0)
    const last = words.at(-1)
    if (first !== undefined && last !== undefined) {
      this.update({
        dragSelection: {
          first: displaySentence.partIndex(first),
          last: displaySentence.partIndex(last),
        },
      })
    }
  }

  /** 放開滑鼠：拖曳的標示消失，選取涵蓋的詞；拖曳中換成另一條顯示句時已取消，不選取。 */
  endDragSelection(): void {
    const { dragSelection } = this.current
    this.update({ dragSelection: null })
    if (dragSelection === null || this.controls === null) {
      return
    }
    const { explanation, pluginSwitch, subtitle } = this.controls
    const display = subtitle.shownDisplay()
    const first = display?.partAt(dragSelection.first)
    const last = display?.partAt(dragSelection.last)
    if (
      pluginSwitch.isEnabled() &&
      display !== null &&
      first !== undefined &&
      last !== undefined
    ) {
      explanation.selectPhrase(display, first, last)
    }
  }

  // 滑鼠的位置

  /**
   * 滑鼠移動後所在的位置：影片暫停依字幕框內外判斷；位置有改變（座標改變）時另依停留與離開處理解釋面板。
   * 停在單字上達時限就開啟或改以該單字為對象；離開選取的內容與面板達時限就自動關閉。
   */
  pointerMoved(
    position: ScreenPosition,
    pressed: boolean,
    moved: boolean,
  ): void {
    const target = this.pointerAt(position)
    if (this.controls === null || !this.controls.pluginSwitch.isEnabled()) {
      return
    }
    const { explanation, hover } = this.controls
    if (this.isPointerInSubtitle()) {
      hover.pointerEntered(moved)
    } else if (!(this.isLeadingIn() && hover.hasTakenOver())) {
      // 切換後提早播放的期間沒有字幕框（或框變小），使用者接手時不算移出
      hover.pointerLeft(explanation.isOpen())
    }
    if (this.heldWord !== null) {
      if (target.kind !== 'word' && this.isLeadingIn()) {
        return
      }
      if (
        target.kind === 'word' &&
        target.index === this.heldWord.index &&
        this.shownOriginal() === this.heldWord.original
      ) {
        explanation.pointerMoved(target, pressed, false)
        return
      }
      this.heldWord = null
    }
    explanation.pointerMoved(target, pressed, moved)
  }

  /** 滑鼠離開頁面：視為在字幕與面板以外。 */
  pointerLeft(): void {
    this.pointerMoved({ kind: 'outside' }, false, true)
  }

  /** 滑鼠在字幕框內；在解釋面板上不算，面板開啟期間影片本來就維持暫停。 */
  private isPointerInSubtitle(): boolean {
    return this.pointer.kind === 'word' || this.pointer.kind === 'subtitle'
  }

  /** 記下滑鼠所在，回傳它在目前畫面上指的詞或區域。 */
  private pointerAt(position: ScreenPosition): PointerTarget {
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
              transcription: null,
              speechError: null,
              canAskAi: false,
              add: EMPTY_ADD_AREA,
              save: { kind: 'idle' },
              dailyPace: null,
              completion: null,
            },
    })
    if (panel === null) {
      this.controls?.hover.panelOpened()
    }
  }

  closePanel(): void {
    this.update({ panel: null })
    this.controls?.hover.panelClosed(this.isPointerInSubtitle())
  }

  /** 按下面板的關閉鈕。 */
  dismissPanel(): void {
    this.controls?.explanation.close()
  }

  /** 查詢失敗時按「重試」；從未取得過設定時先重新取得，取得後依新的設定查詢。 */
  retryLookUp(): void {
    if (this.controls === null) {
      return
    }
    const { explanation, subtitle } = this.controls
    if (subtitle.hasSettings()) {
      explanation.retryLookUp()
    } else {
      void subtitle.syncSettings()
    }
  }

  /** 按發音按鈕。 */
  pronounce(): void {
    this.controls?.explanation.pronounce()
  }

  canPronounce(): boolean {
    return this.controls?.explanation.canPronounce() ?? false
  }

  readonly subscribeVoices = (listener: () => void): (() => void) =>
    this.controls?.explanation.subscribeVoices(listener) ?? (() => {})

  showPronunciation(result: PronunciationResult | null): void {
    this.updatePanel({
      speechError:
        result === PronunciationResult.OFFLINE ||
        result === PronunciationResult.FAILED
          ? result
          : null,
    })
  }

  showTranscription(transcription: Transcription): void {
    this.updatePanel({ transcription })
  }

  /** 按「請 AI 解釋」或「重試」。 */
  askAi(): void {
    this.controls?.explanation.askAi()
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

  /** 按下「記憶中」或「已熟練」。 */
  chooseStatus(status: VocabularyStatus): void {
    void this.save(this.controls?.addArea.choose(status) ?? null)
  }

  /** 加入或切換失敗時按「重試」。 */
  retrySaving(): void {
    void this.save(this.controls?.addArea.retry() ?? null)
  }

  /** 加入或切換；成功時字幕立即依服務回傳的項目重新標示，面板已關閉時也一樣。 */
  private async save(request: SaveRequest | null): Promise<void> {
    if (this.controls === null || request === null) {
      return
    }
    const { collector, marker, subtitle } = this.controls
    this.showLoading('save')
    const outcome = await (request.existing
      ? collector.switchStatus(request.status, request.isCurrent)
      : collector.add(request.status, request.isCurrent))
    if (outcome.status === 'ok') {
      marker.update(outcome.value)
      subtitle.vocabularyChanged()
    }
  }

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
        // 在面板中改成已熟練後不再提醒；切回記憶中也不再出現
        ...(completion === 'switched' && status === 'mastered'
          ? { dailyPace: null }
          : {}),
      })
    }
  }

  suggestDailyPace(addedToday: number): void {
    this.updatePanel({ dailyPace: addedToday })
  }

  showSaveFailure(
    operation: SaveOperation,
    reason: 'unreachable' | 'error',
    code?: string,
  ): void {
    this.updatePanel({ save: { kind: 'failed', operation, reason, code } })
  }

  // 跟讀

  showShadowingSwitch(enabled: boolean): void {
    this.keyMode = this.keyMode?.shadowingSwitched(enabled) ?? null
    this.updateShadowing({ on: enabled })
    this.updateSettingsPanel({ shadowingEnabled: enabled })
    this.refreshBlur()
    this.refreshNoise()
  }

  showShadowingAvailable(): void {
    this.updateShadowing({ unavailable: null })
  }

  showShadowingUnavailable(
    condition: ShadowingCondition,
    detail: ConditionDetail,
  ): void {
    this.updateShadowing({ unavailable: { ...detail, condition } })
  }

  showShadowingSuspended(
    condition: ShadowingCondition,
    detail: ConditionDetail,
  ): void {
    this.updateShadowing({ suspended: { ...detail, condition }, box: null })
  }

  /** 停下時的提示：清掉結果與說明，按鈕維持原本的狀態。 */
  showShadowingPrompt(): void {
    this.showBox({
      result: null,
      translationStatus: null,
      nothingHeard: false,
      selfCheck: null,
    })
  }

  showShadowingActions(
    available: readonly ShadowingAction[],
    recordingStatus: RecordingStatus,
    answerShown: boolean,
  ): void {
    this.updateBox({
      buttons: this.shadowingButtons(available, recordingStatus, answerShown),
    })
  }

  /** 按下跟讀框的按鈕。 */
  pressShadowingButton(button: ShadowingButton): void {
    if (this.controls !== null) {
      button.press(this.controls.shadowing)
    }
  }

  /** 目前顯示的整排跟讀按鈕；畫面還沒有按鈕時是全部不能按的一排。 */
  shownShadowingButtons(): readonly ShadowingButton[] {
    const shown = this.current.shadowing.box?.buttons ?? []
    return shown.length > 0
      ? shown
      : this.shadowingButtons([], RecordingStatus.NOT_STARTED, false)
  }

  private shadowingButtons(
    available: readonly ShadowingAction[],
    recordingStatus: RecordingStatus,
    answerShown: boolean,
  ): ShadowingButton[] {
    const button = (
      action: ShadowingAction,
      label: InterfaceTextCode,
      key: string,
    ) => new ShadowingButton(action, label, key, available.includes(action))
    const record =
      recordingStatus === RecordingStatus.RECORDING
        ? button(
            ShadowingAction.STOP_RECORDING,
            'extension.shadowing.stopRecording',
            'Q',
          )
        : button(
            ShadowingAction.START_RECORDING,
            recordingStatus === RecordingStatus.RECORDED
              ? 'extension.shadowing.recordAgain'
              : 'extension.shadowing.startRecording',
            'Q',
          )
    return [
      button(ShadowingAction.REPLAY, 'extension.shadowing.replay', 'Space'),
      record,
      button(ShadowingAction.SHOW_ANSWER, 'extension.shadowing.check', 'R'),
      button(ShadowingAction.MERGE_NEXT, 'extension.shadowing.merge', 'E'),
      button(
        ShadowingAction.GO_TO_NEXT,
        answerShown ? 'extension.shadowing.next' : 'extension.shadowing.skip',
        'S',
      ),
    ]
  }

  showShadowingResult(result: ShadowingResult): void {
    this.showBox({
      result,
      nativeLanguage: this.controls?.preference.getNativeLanguage() ?? null,
      translationStatus: null,
      nothingHeard: false,
      selfCheck: null,
    })
  }

  hideShadowingResult(): void {
    this.updateBox({ result: null, translationStatus: null })
  }

  hideShadowing(): void {
    this.updateShadowing({ box: null, suspended: null })
  }

  showRecordingTime(seconds: number): void {
    this.updateShadowing({ recordingSeconds: seconds })
  }

  hideRecordingTime(): void {
    this.updateShadowing({ recordingSeconds: null })
  }

  showNothingHeard(): void {
    this.updateBox({ nothingHeard: true })
  }

  showSelfCheckReason(reason: SelfCheckReason, language: string): void {
    this.updateBox({ selfCheck: { reason, language } })
  }

  showTranslationStatus(
    status: TranslationStatus,
    sourceLanguage: string,
    nativeLanguage: string | null,
  ): void {
    this.updateBox({
      translationStatus: { status, sourceLanguage, nativeLanguage },
    })
  }

  announceShadowing(announcement: ShadowingAnnouncement): void {
    this.updateShadowing({ announcement })
  }

  private showBox(change: Partial<ShadowingBoxView>): void {
    this.updateShadowing({
      box: { ...(this.current.shadowing.box ?? EMPTY_BOX), ...change },
    })
  }

  private updateBox(change: Partial<ShadowingBoxView>): void {
    if (this.current.shadowing.box !== null) {
      this.showBox(change)
    }
  }

  private updateShadowing(change: Partial<ShadowingView>): void {
    this.update({ shadowing: { ...this.current.shadowing, ...change } })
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
