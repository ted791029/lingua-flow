import {
  ExplanationQuery,
  ExplanationView,
  Language,
  VocabularyCollector,
  type AiExplainer,
  type DictionaryLookup,
  type LanguageSettings,
  type Pronunciation,
  type ExplanationDisplay,
  type MachineTranslator,
  type PanelDisplay,
  type PointerPosition,
  type Selection,
  type ShadowingStatus,
  type VocabularyActionDisplay,
  type VocabularyItem,
  type Word,
} from 'core'
import { addAreaOf, type LearningLanguageState } from '../domain/addEligibility'
import {
  isSameLanguage,
  lastStartedBy,
  sentenceAt,
} from '../domain/captionTrack'
import type { DisplaySentence } from '../domain/DisplaySentence'
import { ExplanationContext } from '../domain/ExplanationContext'
import type { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { SubtitleTrack } from '../domain/SubtitleTrack'
import type { SubtitleSentence } from '../domain/SubtitleSentence'
import type { TextSegment } from '../domain/textSegment'
import { TranslationStatus } from '../domain/TranslationStatus'
import type { HoverPause } from './HoverPause'
import type { QuickSwitch } from './QuickSwitch'
import type {
  SentenceTranslation,
  ShadowingContent,
  ShadowingSubtitles,
} from './Shadowing'
import { VocabularyActions } from './VocabularyActions'
import type { VocabularyMarker } from './VocabularyMarker'
import type { CaptionFeed } from './port/CaptionFeed'
import type { Clock } from './port/Clock'
import type { LanguagePreference } from './port/LanguagePreference'
import type { JapaneseTokenizer } from './port/JapaneseTokenizer'
import type { MarkedWords } from './port/MarkedWords'
import type { MarkScreen } from './port/MarkScreen'
import type { Playback } from './port/Playback'
import type { ServiceStatus } from './port/ServiceStatus'
import type { VocabularyService } from './port/VocabularyService'
import type {
  DisplaySettingsStore,
  InterferenceSettings,
  StoredInterferenceSettings,
  SettingsResult,
  SettingsSync,
  SwitchStore,
} from './port/SettingsStore'
import type { SubtitleSource } from './port/SubtitleSource'
import type {
  ServiceNotice,
  ShownSentence,
  SubtitleNotice,
  SubtitleScreen,
  TranslationView,
} from './port/SubtitleScreen'
import type { WordRange } from './selectWord'
import { SubtitleTranslation, textsToTranslate } from './subtitleTranslation'

/** 字幕已打開但沒有取得該語言的內容時，等這麼久才提示沒有字幕內容（UI-02「空狀態」）。 */
const NO_CONTENT_WAIT_MS = 5000
/** 影片位置在這個差距內視為沒有移動（毫秒）。 */
const HELD_TOLERANCE_MS = 50

/** 影片頁的畫面：字幕與標示、解釋面板，以及滑鼠所在的位置。 */
export type VideoPageScreen = SubtitleScreen &
  MarkScreen &
  PanelDisplay &
  ExplanationDisplay &
  VocabularyActionDisplay &
  PointerPosition

/** 沒有依母語翻譯時的翻譯列：已取得設定的情況，或無法讀取設定。 */
type TranslationRow = TranslationView | { readonly kind: 'noSettings' }

/** 目前要顯示的內容；與上一次相同時不重畫。 */
interface SubtitleState {
  readonly switchOn: boolean
  readonly notice: SubtitleNotice | null
  /** 開關為開啟而服務無法使用時的提示。 */
  readonly serviceNotice: ServiceNotice | null
  readonly subtitle:
    | (ShownSentence & {
        readonly translation: TranslationRow
        /** 目前字幕軌是否為自動翻譯。 */
        readonly autoTranslated: boolean
        /** 目前顯示句所屬的字幕句在字幕軌中的順序。 */
        readonly sentenceIndex: number
      })
    | null
  /** 插件已有目前字幕軌的內容時才隱藏 YouTube 原本的字幕。 */
  readonly hideOriginalCaption: boolean
}

export interface BilingualSubtitlePorts {
  readonly screen: VideoPageScreen
  /** 字幕、播放器狀態與換影片的通知；內容由 `captions` 讀取。 */
  readonly source: SubtitleSource
  readonly captions: CaptionFeed
  readonly playback: Playback
  readonly serviceStatus: ServiceStatus
  readonly clock: Clock
  readonly translator: MachineTranslator
  readonly switchStore: SwitchStore
  readonly displaySettingsStore: DisplaySettingsStore
  readonly pluginSwitch: PluginSwitch
  readonly displaySettings: PluginDisplaySettings
  readonly preference: LanguagePreference
  /** 當前學習語言的整份單字庫。 */
  readonly markedWords: MarkedWords
  readonly marker: VocabularyMarker
  readonly hover: HoverPause
  /** 跟讀開啟時不顯示原文與翻譯、不能開解釋面板（20261221-205519/FR-004、FR-013）。 */
  readonly shadowing: ShadowingStatus
  readonly settingsSync: SettingsSync
  readonly dictionary: DictionaryLookup
  /** 解釋面板的發音。 */
  readonly pronunciation: Pronunciation
  readonly aiExplainer: AiExplainer
  readonly tokenizer: JapaneseTokenizer
  readonly vocabularyService: VocabularyService
  /** 其他分頁加入或切換單字成功時通知這個分頁（沒有時只更新自己）。 */
  readonly vocabularyElsewhere?: {
    onSavedElsewhere(listener: (item: VocabularyItem) => void): void
  }
}

interface TrackContent {
  /** 字幕軌：內容、來源與語言。 */
  readonly track: SubtitleTrack
  /** 字幕句：切詞與解釋的單位。 */
  readonly sentences: readonly SubtitleSentence[]
  /** 顯示句：依時間排列，畫面一次顯示一條。 */
  readonly displays: readonly DisplaySentence[]
}

/**
 * 影片頁的雙語字幕：開關、字幕軌的內容與合併斷句、目前句的原文與母語翻譯、字幕提示與滑鼠暫停。
 * 內容改變時更新到畫面（VideoPageScreen）。
 */
export class BilingualSubtitle implements ShadowingSubtitles {
  /** 停下時關閉跟讀後，影片位置沒變之前顯示停下的那一條。 */
  private held: {
    readonly display: DisplaySentence
    readonly positionMs: number | null
  } | null = null
  /** 每份字幕切好的句子；換影片或重新取得內容時是另一份字幕。 */
  private readonly contents = new WeakMap<SubtitleTrack, TrackContent>()
  private serviceNotice: ServiceNotice | null = null
  private noContentElapsed = false
  private cancelNoContent: (() => void) | undefined
  private watchedTrackKey: string | undefined
  /** 解釋面板目前選取的詞與它所在的顯示句。 */
  private selected: (WordRange & { readonly original: string }) | null = null
  private scheduledKey: string | undefined
  private current: SubtitleState = {
    switchOn: false,
    notice: null,
    serviceNotice: null,
    subtitle: null,
    hideOriginalCaption: false,
  }
  /** 單字庫或學習語言改變，目前的顯示句要重新標示。 */
  private marksOutdated = false
  /** 畫面上目前顯示的顯示句原文；沒有字幕時為 null。 */
  private presentedOriginal: string | null = null
  private readonly translation: SubtitleTranslation
  /** 目前畫面上的顯示句與它所屬的字幕句，標色以字幕句比對。 */
  /** 已經開始分詞的字幕句（日文分詞是非同步的，每句只送一次）。 */
  private readonly segmenting = new WeakSet<SubtitleSentence>()
  private shown: {
    readonly sentence: SubtitleSentence
    readonly display: DisplaySentence
  } | null = null
  /** 解釋面板：選取字幕中的詞後開啟並查詢（UI-03）。 */
  readonly explanation: ExplanationView
  /** 單字庫的加入與切換。 */
  readonly collector: VocabularyCollector
  /** 解釋面板的加入區。 */
  readonly addArea: VocabularyActions

  private quickSwitch: QuickSwitch | undefined
  /** 插件開關或聽力干擾的設定改變時通知。 */
  private noiseListener: (() => void) | undefined
  /** 設定載入完成、聽力干擾的選項或插件開關改變時通知。 */
  private blurListener: (() => void) | undefined

  /** 取得設定的次序。 */
  private settingsTurn = 0
  private voiceChoices: LanguageSettings['voiceChoices']

  constructor(private readonly ports: BilingualSubtitlePorts) {
    this.translation = new SubtitleTranslation(ports.translator)
    this.collector = new VocabularyCollector(
      {
        add: async (request) =>
          this.serviceAnswered(await ports.vocabularyService.add(request)),
        setStatus: async (id, status, example) =>
          this.serviceAnswered(
            await ports.vocabularyService.setStatus(id, status, example),
          ),
      },
      ports.screen,
      ports.shadowing,
    )
    this.addArea = new VocabularyActions({
      collector: this.collector,
      areaOf: (selection, autoTranslated) => {
        const state = this.settingsState()
        return addAreaOf(
          state,
          state.kind === 'ready' && state.learningLanguage !== null
            ? ports.markedWords.markedEntries(
                new Language(state.learningLanguage),
              )
            : [],
          selection,
          autoTranslated,
        )
      },
    })
    this.explanation = new ExplanationView({
      query: new ExplanationQuery({
        dictionary: {
          lookUp: async (request) =>
            this.serviceAnswered(await ports.dictionary.lookUp(request)),
          // 標音取不到時什麼都不顯示，也不改變服務的提示
          findTranscription: async (request) =>
            (await ports.dictionary.findTranscription?.(request)) ?? {
              status: 'unreachable',
            },
        },
        translator: ports.translator,
        aiExplainer: {
          explain: async (request) =>
            this.serviceAnswered(await ports.aiExplainer.explain(request)),
        },
      }),
      display: ports.screen,
      preference: ports.preference,
      pronunciation: ports.pronunciation,
      onOpenChange: (open) => this.panelOpenChanged(open),
      onLookedUp: (explanation) => this.addArea.lookedUp(explanation),
      shadowing: ports.shadowing,
      pointer: {
        clock: ports.clock,
        position: ports.screen,
        displaySentence: () => this.shown?.display ?? null,
        select: (selection, displaySentence, from, to) =>
          this.willSelect(
            selection,
            displaySentence as DisplaySentence,
            from,
            to,
          ),
        opened: () => {
          this.addArea.offer()
          this.refresh()
        },
      },
    })
    this.translation.onChange(() => this.refresh())
    ports.source.onCaptions(() => {
      this.marksOutdated = true
      this.refresh()
    })
    ports.source.onPlayerState(() => this.refresh())
    ports.source.onNavigate(() => this.navigated())
    ports.vocabularyElsewhere?.onSavedElsewhere((item) => this.saved(item))
    ports.switchStore.onChange((on) => this.applySwitch(on))
    ports.displaySettingsStore.onShowTranslationChange((on) => {
      ports.displaySettings.setShowTranslation(on)
      this.applyDisplaySettings()
    })
    ports.displaySettingsStore.onQuickSwitchChange((on) =>
      this.applyQuickSwitchSetting(on),
    )
    ports.displaySettingsStore.onInterferenceSettingsChange((changed) =>
      this.applyInterferenceSettings(changed),
    )
  }

  /** 目前畫面上的顯示句；沒有字幕或跟讀作用中時為 null。 */
  shownDisplay(): DisplaySentence | null {
    return this.shown?.display ?? null
  }

  /** 字幕已打開 5 秒仍沒有取得內容。 */
  isContentMissing(): boolean {
    return this.noContentElapsed
  }

  shadowingContent(): ShadowingContent | null {
    const content = this.currentContent()
    if (content === undefined || !content.track.hasContent()) {
      return null
    }
    const language = content.track.getLanguage()
    // 日文要分詞完成才知道每條有幾個詞
    let segmenting = false
    for (const sentence of content.sentences) {
      if (sentence.readySegments(language) === null) {
        segmenting = true
        void sentence.splitIntoSegments(language, this.ports.tokenizer)
      }
    }
    return segmenting
      ? null
      : { key: content, language, displays: this.displaySentences() }
  }

  /** 整份字幕的顯示句；每條的翻譯單位附有已準備好的翻譯。 */
  displaySentences(): readonly DisplaySentence[] {
    return this.currentContent()?.displays ?? []
  }

  segmentsOf(display: DisplaySentence): readonly TextSegment[] {
    const sentence = this.currentContent()?.sentences[display.sentenceIndex]
    const ready = sentence?.readySegments(display.getLanguageTag())
    return ready == null ? [] : display.projectSegments(ready).segments
  }

  /** 對答案時：失敗過的再試一次，從最前面的一條開始翻譯。 */
  prepareTranslations(displays: readonly DisplaySentence[]): void {
    const content = this.currentContent()
    const native = this.ports.preference.getNativeLanguage()
    const [first] = displays
    if (content === undefined || native === null || first === undefined) {
      return
    }
    const language = content.track.getLanguage()
    if (isSameLanguage(language, native)) {
      return
    }
    for (const display of displays) {
      const unit = display.getTranslationUnit()
      for (const text of [unit.getOriginal(), ...unit.getPieces()]) {
        this.translation.retry(text, language, native)
      }
    }
    this.scheduledKey = undefined
    this.scheduleFrom(content, first, language, native)
  }

  translationOf(display: DisplaySentence): SentenceTranslation {
    const content = this.currentContent()
    if (content === undefined) {
      return null
    }
    const language = content.track.getLanguage()
    const row = this.translationRowOf(display, language)
    const of = (status: TranslationStatus, text: string | null = null) => ({
      status,
      text,
      sourceLanguage: language,
      nativeLanguage: this.ports.preference.getNativeLanguage(),
    })
    switch (row.kind) {
      case 'none':
      case 'noSettings':
        return null
      case 'text':
        return of(TranslationStatus.READY, row.text)
      case 'preparing':
      case 'awaitingGesture':
        return of(TranslationStatus.PREPARING)
      case 'noNative':
        return of(TranslationStatus.NATIVE_LANGUAGE_UNSET)
      case 'unavailable':
        return of(TranslationStatus.UNSUPPORTED)
      case 'failed':
        return of(TranslationStatus.FAILED)
    }
  }

  shadowingChanged(active: boolean): void {
    // 插件暫停的影片由跟讀接手，不再由滑鼠暫停放開
    this.ports.hover.reset()
    if (active) {
      this.held = null
    }
    this.marksOutdated = true
    this.refresh()
  }

  holdDisplay(display: DisplaySentence): void {
    this.held = { display, positionMs: this.ports.playback.positionMs() }
  }

  /** 目前字幕軌的內容；字幕沒有打開或還沒取得時為 undefined。 */
  private currentContent(): TrackContent | undefined {
    const track = this.ports.captions.readSubtitle()
    if (track === null) {
      return undefined
    }
    let content = this.contents.get(track)
    if (content === undefined) {
      content = {
        track,
        sentences: track.splitIntoSentences(),
        displays: track.displaySentences(),
      }
      this.contents.set(track, content)
    }
    return content
  }

  private trackKey(): string {
    return this.ports.captions.trackKey() ?? ''
  }

  /** 載入影片頁：讀開關並取得設定。 */
  async start(): Promise<void> {
    this.ports.displaySettings.setShowTranslation(
      await this.ports.displaySettingsStore
        .readShowTranslation()
        .catch(() => true),
    )
    this.ports.displaySettings.setQuickSwitchEnabled(
      await this.ports.displaySettingsStore
        .readQuickSwitchEnabled()
        .catch(() => false),
    )
    await this.loadInterferenceSettings()
    const wasEnabled = this.ports.pluginSwitch.isEnabled()
    this.applySwitch(await this.ports.switchStore.read().catch(() => false))
    // 開關有改變時 switchChanged 已經通知過
    if (wasEnabled === this.ports.pluginSwitch.isEnabled()) {
      this.blurListener?.()
    }
    await this.syncSettings()
  }

  /** 讀出聽力干擾的設定並套用，不寫入儲存空間。 */
  private async loadInterferenceSettings(): Promise<void> {
    const { displaySettings, displaySettingsStore } = this.ports
    const { noiseEnabled, ...saved } = await displaySettingsStore
      .readInterferenceSettings()
      .catch((): StoredInterferenceSettings => ({}))
    displaySettings.restoreInterference(saved.interference, noiseEnabled)
    // 選項已經套用，這裡只更新模糊程度、音量、設定面板與噪音
    this.applyInterferenceSettings({
      ...saved,
      interference: displaySettings.getListeningInterference(),
    })
  }

  /** 關閉開關：立即套用，不寫入儲存空間（其他分頁與下次載入的開關狀態不變）。 */
  stop(): void {
    this.applySwitch(false)
  }

  /** 使用者按服務提示的關閉鈕：提示消失，直到下一次取得又失敗。 */
  dismissServiceNotice(): void {
    this.serviceNotice = null
    this.refresh()
  }

  /** 任何一次呼叫服務成功時，服務提示也消失（20261125-220826/UI-01）。 */
  private serviceAnswered<T extends { readonly status: string }>(
    outcome: T,
  ): T {
    if (outcome.status === 'ok' && this.serviceNotice !== null) {
      this.dismissServiceNotice()
    }
    return outcome
  }

  /** 「顯示字幕翻譯」改變（使用者切換或其他分頁同步）：更新畫面。 */
  applyDisplaySettings(): void {
    const { screen, displaySettings } = this.ports
    screen.showTranslationSetting(displaySettings.isTranslationShown())
    this.refresh()
  }

  /** 快速切換提早播放的期間不顯示前一句。 */
  useQuickSwitch(quickSwitch: QuickSwitch): void {
    this.quickSwitch = quickSwitch
  }

  /** 「快速切換」改變（使用者切換或其他分頁同步）：套用並更新設定面板。 */
  applyQuickSwitchSetting(enabled: boolean): void {
    this.ports.displaySettings.setQuickSwitchEnabled(enabled)
    this.ports.screen.showQuickSwitchSetting(enabled)
  }

  onNoiseConditionsChange(listener: () => void): void {
    this.noiseListener = listener
  }

  onBlurConditionsChange(listener: () => void): void {
    this.blurListener = listener
  }

  /** 聽力干擾的設定改變（使用者調整或其他分頁同步）：套用並更新設定面板。 */
  applyInterferenceSettings(changed: Partial<InterferenceSettings>): void {
    const { displaySettings, screen } = this.ports
    const { interference, blurLevel, volume } = changed
    const chosen =
      interference !== undefined &&
      interference !== displaySettings.getListeningInterference()
    const leveled =
      blurLevel !== undefined && blurLevel !== displaySettings.getBlurLevel()
    if (interference !== undefined) {
      displaySettings.chooseInterference(interference)
    }
    if (blurLevel !== undefined) {
      displaySettings.setBlurLevel(blurLevel)
    }
    if (volume !== undefined) {
      displaySettings.setNoiseVolume(volume)
    }
    screen.showInterferenceSettings(changed)
    this.noiseListener?.()
    // 音量改變與自己寫入的回音不能讓高斯模糊重新嘗試
    if (chosen || leveled) {
      this.blurListener?.()
    }
  }

  /** 已取得設定；從未取得過時，查詢前要先重新取得。 */
  hasSettings(): boolean {
    return this.ports.preference.isAvailable()
  }

  /**
   * 選取的內容確定、開啟面板之前（ExplanationView.selectPhrase 呼叫）：記住選取的範圍並改以它為對象，
   * 回傳請 AI 解釋用的上下文；面板已經以同一個範圍開著，或現在不能選取時回傳 null。
   */
  private willSelect(
    selection: Selection,
    display: DisplaySentence,
    from: Word,
    to: Word,
  ): { readonly context?: ExplanationContext } | null {
    const { subtitle } = this.current
    const a = display.partIndex(from)
    const b = display.partIndex(to)
    if (
      !this.ports.pluginSwitch.isEnabled() ||
      subtitle === null ||
      subtitle.segments === null ||
      a < 0 ||
      b < 0
    ) {
      return null
    }
    const first = Math.min(a, b)
    const last = Math.max(a, b)
    const { selected } = this
    if (
      this.explanation.isOpen() &&
      selected !== null &&
      selected.original === subtitle.original &&
      selected.first === first &&
      selected.last === last
    ) {
      return null
    }
    this.selected = { first, last, original: subtitle.original }
    this.addArea.select(selection, subtitle.autoTranslated)
    return { context: this.contextOf(subtitle) }
  }

  /** 解釋面板開啟或關閉；滑鼠暫停的影片由畫面端轉達。 */
  private panelOpenChanged(open: boolean): void {
    if (open) {
      return
    }
    this.selected = null
    this.addArea.clear()
    this.refresh()
  }

  /** 設定的取得狀況與學習語言。 */
  private settingsState(): LearningLanguageState {
    const { preference } = this.ports
    if (!preference.isLoaded()) {
      return { kind: 'loading' }
    }
    return preference.isAvailable()
      ? { kind: 'ready', learningLanguage: preference.getLearningLanguage() }
      : { kind: 'none' }
  }

  /** 請 AI 解釋時附上的上下文：目前字幕句與前後各一句。 */
  contextOf(
    displaySentence: Pick<DisplaySentence, 'sentenceIndex'>,
  ): ExplanationContext | undefined {
    const { sentenceIndex } = displaySentence
    const sentences = this.currentContent()?.sentences
    const own = sentences?.[sentenceIndex]
    if (sentences === undefined || own === undefined) {
      return undefined
    }
    return new ExplanationContext(
      sentences[sentenceIndex - 1]?.text ?? null,
      own.text,
      sentences[sentenceIndex + 1]?.text ?? null,
    )
  }

  /** 依目前影片位置重新計算畫面（影片播放時由畫面更新迴圈呼叫）。 */
  refresh(): void {
    const next = this.compute()
    if (
      this.marksOutdated ||
      JSON.stringify(next) !== JSON.stringify(this.current)
    ) {
      this.current = next
      this.marksOutdated = false
      this.present(next)
    }
  }

  /** 把目前的內容更新到畫面。 */
  private present(state: SubtitleState): void {
    const { screen } = this.ports
    const { subtitle } = state
    screen.showSwitch(state.switchOn)
    screen.showNotice(state.notice)
    screen.showServiceNotRunning(state.serviceNotice)
    screen.replaceOriginalCaption(state.hideOriginalCaption)
    if (subtitle === null) {
      if (this.ports.shadowing.isActive()) {
        screen.hideSubtitle()
      } else {
        screen.showSubtitle(null, { kind: 'none' })
      }
      this.displayChanged(null)
      return
    }
    if (subtitle.translation.kind === 'noSettings') {
      screen.showSubtitle(subtitle, { kind: 'none' })
      screen.showSettingsUnreadable()
    } else {
      screen.showSubtitle(subtitle, subtitle.translation)
    }
    this.displayChanged(subtitle.original)
    if (subtitle.segments !== null && this.shown !== null) {
      this.ports.marker.highlight(
        this.shown.sentence,
        this.shown.display,
        subtitle.language,
      )
    }
  }

  /** 畫面上的顯示句換了：停留與自動關閉的判定改依新的畫面（滑鼠沒有移動時下面已是別的詞）。 */
  private displayChanged(original: string | null): void {
    if (original === this.presentedOriginal) {
      return
    }
    this.presentedOriginal = original
    this.explanation.displayChanged()
  }

  /** 使用者在頁面上點擊或按鍵：翻譯正在等使用者操作時，從目前句重新開始（R-10）。 */
  userActed(): void {
    if (this.translation.userActed()) {
      this.scheduledKey = undefined
      this.refresh()
    }
  }

  /** 套用儲存空間或其他分頁的開關狀態，不寫入儲存空間。 */
  private applySwitch(on: boolean): void {
    if (on === this.ports.pluginSwitch.isEnabled()) {
      return
    }
    this.ports.pluginSwitch.apply(on)
    this.switchChanged()
  }

  /** 開關改變：關閉時收起面板、放開插件暫停的影片，並更新畫面。 */
  switchChanged(): void {
    if (!this.ports.pluginSwitch.isEnabled()) {
      this.explanation.close()
      this.ports.hover.switchedOff()
    }
    this.refresh()
    this.noiseListener?.()
    this.blurListener?.()
  }

  /** 取得設定與單字庫；連不上時提示服務未啟動，並使用上次的內容。 */
  async syncSettings(): Promise<void> {
    const result = await this.fetchSettings()
    this.serviceNotice =
      result.status === 'ok'
        ? null
        : (await this.ports.serviceStatus.isReachable())
          ? 'error'
          : 'unreachable'
    this.ports.preference.apply(
      result.settings === undefined
        ? undefined
        : { ...result.settings, voiceChoices: this.voiceChoices },
    )
    this.applyVocabulary(result.vocabulary ?? [])
    this.refresh()
    this.explanation.settingsChanged()
    this.addArea.offer()
  }

  /** 分頁重新顯示：只換語音的選擇，失敗時沿用（20261230-233556/data-correctness 動作 5）。 */
  async refreshVoiceChoices(): Promise<void> {
    await this.fetchSettings()
    const { preference } = this.ports
    if (preference.isAvailable()) {
      preference.apply({
        nativeLanguage: preference.getNativeLanguage(),
        learningLanguage: preference.getLearningLanguage(),
        voiceChoices: this.voiceChoices,
      })
    }
  }

  /** 取得設定；語音的選擇只採用最後一次開始取得的結果。 */
  private async fetchSettings(): Promise<SettingsResult> {
    this.settingsTurn += 1
    const turn = this.settingsTurn
    let result: SettingsResult
    try {
      result = await this.ports.settingsSync.sync()
    } catch {
      result = { status: 'unreachable' }
    }
    if (
      turn === this.settingsTurn &&
      result.settings !== undefined &&
      (result.status === 'ok' || this.voiceChoices === undefined)
    ) {
      this.voiceChoices = result.settings.voiceChoices
    }
    return result
  }

  /** 換單字庫：字幕的標示改用新的單字庫。 */
  private applyVocabulary(items: readonly VocabularyItem[]): void {
    this.ports.markedWords.apply(items)
    this.marksOutdated = true
  }

  /** 其他分頁加入或切換成功：以服務回傳的項目更新標示。 */
  private saved(item: VocabularyItem): void {
    this.ports.marker.update(item)
    this.vocabularyChanged()
  }

  /** 單字庫的項目改變：字幕立即重新標示，加入區改顯示新的狀態。 */
  vocabularyChanged(): void {
    this.marksOutdated = true
    this.refresh()
    this.addArea.offer()
  }

  /** 換影片：放開插件暫停的影片，重新取得設定；前一支影片的字幕已由字幕來源清除。 */
  private navigated(): void {
    this.scheduledKey = undefined
    this.held = null
    // 先放掉滑鼠暫停的狀態：面板關閉時不得對新的影片呼叫播放
    this.ports.hover.reset()
    this.explanation.close()
    this.explanation.reset()
    this.resetNoContentWait()
    // 重新取得設定前，上一支影片頁取得的單字庫可能屬於已經切換掉的學習語言，不能繼續標色
    this.applyVocabulary([])
    void this.syncSettings()
    this.refresh()
  }

  private resetNoContentWait(): void {
    this.cancelNoContent?.()
    this.cancelNoContent = undefined
    this.noContentElapsed = false
    this.watchedTrackKey = undefined
  }

  /** 字幕已打開而目前字幕軌沒有內容時開始等待，換軌時重新起算。 */
  private watchForContent(trackKey: string, hasContent: boolean): void {
    if (hasContent) {
      this.resetNoContentWait()
      return
    }
    if (this.watchedTrackKey === trackKey) {
      return
    }
    this.resetNoContentWait()
    this.watchedTrackKey = trackKey
    this.cancelNoContent = this.ports.clock.setTimeout(() => {
      this.noContentElapsed = true
      this.refresh()
    }, NO_CONTENT_WAIT_MS)
  }

  private compute(): SubtitleState {
    const { captions, playback, pluginSwitch, shadowing } = this.ports
    if (!pluginSwitch.isEnabled()) {
      this.resetNoContentWait()
      return {
        switchOn: false,
        notice: null,
        serviceNotice: null,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    // 廣告剛結束時字幕狀態還是廣告期間讀到的，等下一次讀取才判斷，避免閃出字幕的提示
    const adShowing = playback.isAdPlaying() || captions.isReadDuringAd()
    if (!captions.isSubtitleOn()) {
      this.resetNoContentWait()
      return {
        switchOn: true,
        notice: adShowing ? null : 'captionsOff',
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    const content = this.currentContent()
    const hasContent = content?.track.hasContent() === true
    this.watchForContent(this.trackKey(), hasContent)
    if (content === undefined || !hasContent) {
      return {
        switchOn: true,
        notice: this.noContentElapsed && !adShowing ? 'noContent' : null,
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    if (adShowing) {
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: true,
      }
    }
    const positionMs = playback.positionMs()
    const language = content.track.getLanguage()
    if (shadowing.isActive()) {
      this.shown = null
      // 播放時照常提前翻譯，對答案時才能立即顯示
      if (positionMs !== null && !playback.isPaused()) {
        const playing = sentenceAt(content.displays, positionMs)
        if (playing !== undefined) {
          this.translationFor(content, playing.sentence, language)
        }
      }
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: true,
      }
    }
    if (
      this.held !== null &&
      (positionMs === null ||
        this.held.positionMs === null ||
        Math.abs(positionMs - this.held.positionMs) > HELD_TOLERANCE_MS)
    ) {
      this.held = null
    }
    const playing =
      positionMs === null || this.held !== null
        ? undefined
        : sentenceAt(content.displays, positionMs)
    if (
      positionMs !== null &&
      playing !== undefined &&
      this.quickSwitch?.isLeadingIn() === true
    ) {
      // 位置還在前一條：不顯示它的原文
      this.shown = null
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle: this.gap(content, positionMs, language),
        hideOriginalCaption: true,
      }
    }
    const found = this.held === null ? playing : { sentence: this.held.display }
    if (found === undefined) {
      this.shown = null
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle:
          positionMs === null ? null : this.gap(content, positionMs, language),
        hideOriginalCaption: true,
      }
    }
    return {
      switchOn: true,
      notice: null,
      serviceNotice: this.serviceNotice,
      subtitle: this.show(
        content,
        content.sentences[found.sentence.sentenceIndex],
        found.sentence,
        language,
      ),
      hideOriginalCaption: true,
    }
  }

  /**
   * 同一個字幕句前後兩條顯示句之間：不顯示原文，翻譯列維持前一條的翻譯；快速切換提早播放時顯示要播放的那一條的翻譯
   * （20261230-233539/FR-011）。關閉「顯示字幕翻譯」或沒有翻譯列時不顯示字幕框（20261218-234241/UI-02）。
   */
  private gap(
    content: TrackContent,
    positionMs: number,
    language: string,
  ): SubtitleState['subtitle'] {
    const index = lastStartedBy(content.displays, positionMs)
    const previous = content.displays[index]
    const next = content.displays[index + 1]
    if (
      previous === undefined ||
      next === undefined ||
      previous.sentenceIndex !== next.sentenceIndex
    ) {
      return null
    }
    const translation = this.visibleTranslation(
      this.translationFor(
        content,
        this.quickSwitch?.isLeadingIn() === true ? next : previous,
        language,
      ),
    )
    if (translation.kind === 'none') {
      return null
    }
    return {
      language,
      gap: true,
      original: '',
      translation,
      segments: null,
      parts: [],
      autoTranslated: content.track.isAutoTranslated(),
      sentenceIndex: previous.sentenceIndex,
      selected: null,
    }
  }

  /** 目前顯示句的畫面內容：原文的詞、母語翻譯與解釋面板選取的範圍。 */
  private show(
    content: TrackContent,
    sentence: SubtitleSentence | undefined,
    displaySentence: DisplaySentence,
    language: string,
  ): NonNullable<SubtitleState['subtitle']> {
    const segments = this.segmentsFor(sentence, displaySentence, language)
    if (segments !== null) {
      displaySentence.useSegments(segments)
    }
    this.shown =
      sentence === undefined ? null : { sentence, display: displaySentence }
    return {
      language,
      original: displaySentence.text,
      translation: this.visibleTranslation(
        this.translationFor(content, displaySentence, language),
      ),
      segments,
      parts: segments === null ? [] : displaySentence.getParts(),
      autoTranslated: content.track.isAutoTranslated(),
      sentenceIndex: displaySentence.sentenceIndex,
      selected:
        this.selected !== null &&
        this.selected.original === displaySentence.text
          ? { first: this.selected.first, last: this.selected.last }
          : null,
    }
  }

  /**
   * 這條顯示句原文的詞與標點：由所屬的字幕句切詞後取屬於這條的部分；
   * 日文交給分詞器，完成前回傳 null，先顯示未分詞的原文。
   */
  private segmentsFor(
    sentence: SubtitleSentence | undefined,
    displaySentence: DisplaySentence,
    language: string,
  ): readonly TextSegment[] | null {
    if (sentence === undefined) {
      return null
    }
    const ready = sentence.readySegments(language)
    if (ready === null) {
      if (this.segmenting.has(sentence)) {
        return null
      }
      this.segmenting.add(sentence)
      void sentence
        .splitIntoSegments(language, this.ports.tokenizer)
        .then(() => this.refresh())
      return null
    }
    return displaySentence.projectSegments(ready).segments
  }

  /**
   * 「顯示字幕翻譯」關閉時不顯示翻譯列與翻譯相關的提示；翻譯照常排程，重新打開時立即顯示。
   * 尚未設定母語、無法讀取設定的提示不受影響（20261218-234241/UI-02）。
   */
  private visibleTranslation(translation: TranslationRow): TranslationRow {
    const isSettingsPrompt =
      translation.kind === 'noNative' || translation.kind === 'noSettings'
    return this.ports.displaySettings.isTranslationShown() || isSettingsPrompt
      ? translation
      : { kind: 'none' }
  }

  /** 顯示句的翻譯列；播放到這一條時開始翻譯它與後面的字幕。 */
  private translationFor(
    content: TrackContent,
    display: DisplaySentence,
    language: string,
  ): TranslationRow {
    const { preference } = this.ports
    const native = preference.getNativeLanguage()
    if (
      preference.isLoaded() &&
      preference.isAvailable() &&
      native !== null &&
      !isSameLanguage(language, native)
    ) {
      this.scheduleFrom(content, display, language, native)
    }
    return this.translationRowOf(display, language)
  }

  /** 從這條顯示句開始排程；只在要翻譯的原文或語言對改變時排程，避免每次更新畫面都捨棄進行中的翻譯。 */
  private scheduleFrom(
    content: TrackContent,
    display: DisplaySentence,
    language: string,
    native: string,
  ): void {
    const original = display.getTranslationUnit().getOriginal()
    const key = `${this.trackKey()}|${display.sentenceIndex}|${original}|${language}>${native}`
    if (key !== this.scheduledKey) {
      this.scheduledKey = key
      this.translation.schedule(
        textsToTranslate(content.displays, display),
        language,
        native,
      )
    }
  }

  /** 這條目前的翻譯或提示，各段各自判斷（20261230-233539/FR-013）；翻譯好時附到翻譯單位上。 */
  private translationRowOf(
    display: DisplaySentence,
    language: string,
  ): TranslationRow {
    const { preference } = this.ports
    if (!preference.isLoaded()) {
      return { kind: 'none' }
    }
    if (!preference.isAvailable()) {
      return { kind: 'noSettings' }
    }
    const native = preference.getNativeLanguage()
    if (native === null) {
      return { kind: 'noNative' }
    }
    if (isSameLanguage(language, native)) {
      return { kind: 'none' }
    }
    const unit = display.getTranslationUnit()
    const outcome = this.translation.lookup(
      unit.getOriginal(),
      language,
      native,
    )
    switch (outcome.status) {
      case 'translated': {
        const anchors = unit
          .getPieces()
          .map((piece) => this.translation.lookup(piece, language, native))
        // 對位置的翻譯還沒好時先等，避免整句出現後又換成一段；翻不出來的就共用整句
        if (anchors.some(({ status }) => status === 'pending')) {
          return { kind: 'preparing' }
        }
        unit.attachTranslation(
          outcome.text,
          native,
          anchors.map((anchor) =>
            anchor.status === 'translated' ? anchor.text : null,
          ),
        )
        return {
          kind: 'text',
          text: display.getTranslation() ?? outcome.text,
          language: native,
        }
      }
      case 'unavailable':
        return {
          kind: 'unavailable',
          sourceLanguage: language,
          nativeLanguage: native,
        }
      case 'failed':
        return { kind: 'failed' }
      case 'awaitingGesture':
        return { kind: 'awaitingGesture' }
      case 'pending':
        return { kind: 'preparing' }
    }
  }
}
