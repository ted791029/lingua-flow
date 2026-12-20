import {
  ExplanationQuery,
  ExplanationView,
  Language,
  VocabularyCollector,
  type AiExplainer,
  type DictionaryLookup,
  type ExplanationDisplay,
  type MachineTranslator,
  type NativeLanguageState,
  type PanelDisplay,
  type PointerPosition,
  type PointerTarget,
  type Selection,
  type VocabularyActionDisplay,
  type VocabularyItem,
  type VocabularyStatus,
  type Word,
} from 'core'
import { addAreaOf } from '../domain/addEligibility'
import {
  displayLanguageOf,
  isSameLanguage,
  sentenceAt,
  sourceTypeOf,
  trackKeyOf,
  type CaptionTrackRef,
} from '../domain/captionTrack'
import type { DisplaySentence } from '../domain/DisplaySentence'
import { ExplanationContext } from '../domain/ExplanationContext'
import { PluginDisplaySettings } from '../domain/PluginDisplaySettings'
import { PluginSwitch } from '../domain/PluginSwitch'
import { SubtitleTrack } from '../domain/SubtitleTrack'
import type { SubtitleSentence } from '../domain/SubtitleSentence'
import type { TextSegment } from '../domain/textSegment'
import { HoverPause } from './HoverPause'
import { Settings } from './Settings'
import { SyncedVocabulary } from './SyncedVocabulary'
import { VocabularyActions } from './VocabularyActions'
import { VocabularyMarker } from './VocabularyMarker'
import type { Clock } from './port/Clock'
import type { LanguagePreference } from './port/LanguagePreference'
import type { JapaneseTokenizer } from './port/JapaneseTokenizer'
import type { MarkScreen } from './port/MarkScreen'
import type { VocabularyService } from './port/VocabularyService'
import type { Player } from './port/Player'
import type {
  DisplaySettingsStore,
  SettingsResult,
  SettingsSync,
  SwitchStore,
} from './port/SettingsStore'
import type {
  CaptionData,
  PlayerState,
  SubtitleSource,
} from './port/SubtitleSource'
import type {
  ServiceNotice,
  ShownSentence,
  SubtitleNotice,
  SubtitleScreen,
  TranslationView,
} from './port/SubtitleScreen'
import type { WordRange } from './selectWord'
import { SubtitleTranslation } from './subtitleTranslation'

/** 字幕已打開但沒有取得該語言的內容時，等這麼久才提示沒有字幕內容（UI-02「空狀態」）。 */
const NO_CONTENT_WAIT_MS = 5000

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
  readonly source: SubtitleSource
  readonly player: Player
  readonly clock: Clock
  readonly translator: MachineTranslator
  readonly switchStore: SwitchStore
  readonly displaySettings: DisplaySettingsStore
  readonly settingsSync: SettingsSync
  readonly dictionary: DictionaryLookup
  readonly aiExplainer: AiExplainer
  readonly tokenizer: JapaneseTokenizer
  readonly vocabulary: VocabularyService
  /** 其他分頁加入或切換單字成功時通知這個分頁（沒有時只更新自己）。 */
  readonly vocabularyElsewhere?: {
    onSavedElsewhere(listener: (item: VocabularyItem) => void): void
  }
}

interface TrackContent {
  readonly track: CaptionTrackRef
  /** 字幕軌：內容、來源與語言。 */
  readonly subtitleTrack: SubtitleTrack
  /** 字幕句：翻譯、快取與解釋的單位。 */
  readonly sentences: readonly SubtitleSentence[]
  /** 顯示句：依時間排列，畫面一次顯示一條。 */
  readonly displays: readonly DisplaySentence[]
}

/**
 * 影片頁的雙語字幕：開關、字幕軌的內容與合併斷句、目前句的原文與母語翻譯、字幕提示與滑鼠暫停。
 * 內容改變時更新到畫面（VideoPageScreen）。
 */
export class BilingualSubtitle {
  private readonly pluginSwitch: PluginSwitch
  private readonly display: PluginDisplaySettings
  private readonly settings = new Settings()
  /** 當前學習語言的整份單字庫。 */
  private readonly vocabulary = new SyncedVocabulary()
  private readonly marker: VocabularyMarker
  /** 滑鼠目前在字幕上（字幕的詞或字幕框內沒有詞的地方）。 */
  private pointerOnSubtitle = false
  private playerState: PlayerState = { captionsOn: false, adShowing: false }
  private readonly contents = new Map<string, TrackContent>()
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
  private readonly hover: HoverPause
  /** 目前畫面上的顯示句與它所屬的字幕句，標色以字幕句比對。 */
  /** 已經開始分詞的字幕句（日文分詞是非同步的，每句只送一次）。 */
  private readonly segmenting = new WeakSet<SubtitleSentence>()
  private shown: {
    readonly sentence: SubtitleSentence
    readonly display: DisplaySentence
  } | null = null
  /** 解釋面板：選取字幕中的詞後開啟並查詢（UI-03）。 */
  private readonly explanationView: ExplanationView
  /** 解釋面板的加入區。 */
  private readonly actions: VocabularyActions

  constructor(private readonly ports: BilingualSubtitlePorts) {
    this.translation = new SubtitleTranslation(ports.translator)
    this.hover = new HoverPause(ports.player)
    this.pluginSwitch = new PluginSwitch({
      write: (on) => ports.switchStore.write(on),
    })
    this.display = new PluginDisplaySettings(true, {
      writeShowTranslation: (on) =>
        ports.displaySettings.writeShowTranslation(on),
    })
    this.marker = new VocabularyMarker(
      this.pluginSwitch,
      this.settings,
      this.vocabulary,
      ports.screen,
    )
    this.actions = new VocabularyActions({
      collector: new VocabularyCollector(
        {
          add: async (request) =>
            this.serviceAnswered(await ports.vocabulary.add(request)),
          setStatus: async (id, status, example) =>
            this.serviceAnswered(
              await ports.vocabulary.setStatus(id, status, example),
            ),
        },
        ports.screen,
      ),
      display: ports.screen,
      areaOf: (selection, autoTranslated) => {
        const state = this.settingsState()
        return addAreaOf(
          state,
          state.kind === 'ready' && state.learningLanguage !== null
            ? this.vocabulary.markedEntries(
                new Language(state.learningLanguage),
              )
            : [],
          selection,
          autoTranslated,
        )
      },
      onSaved: (item) => this.saved(item),
    })
    this.explanationView = new ExplanationView({
      query: new ExplanationQuery({
        dictionary: {
          lookUp: async (request) =>
            this.serviceAnswered(await ports.dictionary.lookUp(request)),
        },
        translator: ports.translator,
        aiExplainer: {
          explain: async (request) =>
            this.serviceAnswered(await ports.aiExplainer.explain(request)),
        },
      }),
      display: ports.screen,
      nativeLanguage: () => this.settingsState(),
      onOpenChange: (open) => this.panelOpenChanged(open),
      onLookedUp: (explanation) => this.actions.lookedUp(explanation),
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
          this.actions.offer()
          this.refresh()
        },
      },
    })
    this.translation.onChange(() => this.refresh())
    ports.source.onCaptions((data) => this.receiveCaptions(data))
    ports.source.onPlayerState((state) => {
      this.playerState = state
      this.refresh()
    })
    ports.source.onNavigate(() => this.navigated())
    ports.vocabularyElsewhere?.onSavedElsewhere((item) => this.saved(item))
    ports.switchStore.onChange((on) => this.applySwitch(on))
    ports.displaySettings.onShowTranslationChange((on) =>
      this.applyDisplaySettings(on),
    )
  }

  /** 載入影片頁：讀開關並取得設定。 */
  async start(): Promise<void> {
    this.display.setShowTranslation(
      await this.ports.displaySettings.readShowTranslation().catch(() => true),
    )
    this.applySwitch(await this.ports.switchStore.read().catch(() => false))
    await this.syncSettings()
  }

  /** 關閉開關：立即套用，不寫入儲存空間（其他分頁與下次載入的開關狀態不變）。 */
  stop(): void {
    this.applySwitch(false)
  }

  /** 學習時間的計時依開關與取得的設定判定（StudyTimer 使用同一份）。 */
  timingState(): {
    readonly pluginSwitch: PluginSwitch
    readonly preference: LanguagePreference
  } {
    return { pluginSwitch: this.pluginSwitch, preference: this.settings }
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

  /** 使用者按下開關：立即套用並存下，打開時取得設定。 */
  async toggleSwitch(): Promise<void> {
    const on = !this.pluginSwitch.isEnabled()
    this.applySwitch(on)
    await (on ? this.pluginSwitch.turnOn() : this.pluginSwitch.turnOff())
    if (on) {
      await this.syncSettings()
    }
  }

  /** 插件設定的「顯示字幕翻譯」目前是否打開。 */
  isTranslationShown(): boolean {
    return this.display.isTranslationShown()
  }

  /** 使用者切換「顯示字幕翻譯」：立即套用並存下，所有分頁同步。 */
  async setShowTranslation(on: boolean): Promise<void> {
    this.applyDisplaySettings(on)
    await this.display.remember()
  }

  /** 套用「顯示字幕翻譯」（使用者切換或其他分頁同步）並更新畫面。 */
  applyDisplaySettings(showTranslation: boolean): void {
    this.display.setShowTranslation(showTranslation)
    this.ports.screen.showTranslationSetting(showTranslation)
    this.refresh()
  }

  /**
   * 滑鼠移動後所在的位置：影片暫停依字幕框內外判斷；位置有改變（座標改變）時另依停留與離開處理解釋面板。
   * 停在單字上達時限就開啟或改以該單字為對象；離開選取的內容與面板達時限就自動關閉。
   */
  pointerMoved(target: PointerTarget, pressed: boolean, moved: boolean): void {
    if (!this.pluginSwitch.isEnabled()) {
      return
    }
    // 滑鼠在解釋面板上不算在字幕上；面板開啟期間影片本來就維持暫停
    this.pointerOnSubtitle =
      target.kind === 'word' || target.kind === 'subtitle'
    if (this.pointerOnSubtitle) {
      this.hover.pointerEntered(moved)
    } else {
      this.hover.pointerLeft(this.explanationView.isOpen())
    }
    this.explanationView.pointerMoved(target, pressed, moved)
  }

  /** 滑鼠離開頁面：視為在字幕與面板以外。 */
  pointerLeft(): void {
    this.pointerMoved({ kind: 'outside' }, false, true)
  }

  /** 使用者放開滑鼠：選取拖曳涵蓋的詞，或點選的一個詞（`from` 與 `to` 相同）。 */
  selectPhrase(from: number, to: number): void {
    const display = this.shown?.display
    const first = display?.partAt(from)
    const last = display?.partAt(to)
    if (
      !this.pluginSwitch.isEnabled() ||
      display === undefined ||
      first === undefined ||
      last === undefined
    ) {
      return
    }
    this.explanationView.selectPhrase(display, first, last)
  }

  /** 按關閉鈕。 */
  closePanel(): void {
    this.explanationView.close()
  }

  /** 查詢失敗時按「重試」。 */
  retryLookUp(): void {
    if (this.settings.isAvailable()) {
      this.explanationView.retryLookUp()
      return
    }
    // 從未取得過設定：先重新取得設定，取得後依新的設定查詢
    void this.syncSettings()
  }

  /** 按「請 AI 解釋」或「重試」。 */
  askAi(): void {
    this.explanationView.askAi()
  }

  /** 按下加入區的「記憶中」或「已熟練」。 */
  chooseStatus(status: VocabularyStatus): void {
    this.actions.choose(status)
  }

  /** 加入或切換失敗時按「重試」。 */
  retrySaving(): void {
    this.actions.retrySaving()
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
      !this.pluginSwitch.isEnabled() ||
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
      this.explanationView.isOpen() &&
      selected !== null &&
      selected.original === subtitle.original &&
      selected.first === first &&
      selected.last === last
    ) {
      return null
    }
    this.selected = { first, last, original: subtitle.original }
    this.actions.select(selection, subtitle.autoTranslated)
    return { context: this.contextOf(subtitle) }
  }

  private panelOpenChanged(open: boolean): void {
    if (open) {
      this.hover.panelOpened()
      return
    }
    this.selected = null
    this.actions.clear()
    this.hover.panelClosed(this.pointerOnSubtitle)
    this.refresh()
  }

  /** 設定的取得狀況與兩個語言。 */
  private settingsState(): NativeLanguageState &
    (
      | { readonly kind: 'ready'; readonly learningLanguage: string | null }
      | { readonly kind: 'none' | 'loading' }
    ) {
    if (!this.settings.isLoaded()) {
      return { kind: 'loading' }
    }
    return this.settings.isAvailable()
      ? {
          kind: 'ready',
          nativeLanguage: this.settings.getNativeLanguage(),
          learningLanguage: this.settings.getLearningLanguage(),
        }
      : { kind: 'none' }
  }

  /** 請 AI 解釋時附上的上下文：目前字幕句與前後各一句。 */
  contextOf(
    displaySentence: Pick<DisplaySentence, 'sentenceIndex'>,
  ): ExplanationContext | undefined {
    const { sentenceIndex } = displaySentence
    const track = this.playerState.track
    const sentences =
      track === undefined
        ? undefined
        : this.contents.get(trackKeyOf(track))?.sentences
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
      screen.showSubtitle(null, { kind: 'none' })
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
      this.marker.highlight(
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
    this.explanationView.displayChanged()
  }

  /** 使用者在頁面上點擊或按鍵：翻譯正在等使用者操作時，從目前句重新開始（R-10）。 */
  userActed(): void {
    if (this.translation.userActed()) {
      this.scheduledKey = undefined
      this.refresh()
    }
  }

  private applySwitch(on: boolean): void {
    if (on === this.pluginSwitch.isEnabled()) {
      return
    }
    this.pluginSwitch.apply(on)
    if (!on) {
      this.explanationView.close()
      this.hover.switchedOff()
    }
    this.refresh()
  }

  private async syncSettings(): Promise<void> {
    let result: SettingsResult
    try {
      result = await this.ports.settingsSync.sync()
    } catch {
      result = { status: 'unreachable' }
    }
    this.serviceNotice = result.status === 'ok' ? null : result.status
    this.settings.apply(result.settings)
    this.applyVocabulary(result.vocabulary ?? [])
    this.refresh()
    this.explanationView.settingsChanged()
    this.actions.offer()
  }

  /** 換單字庫：字幕的標示改用新的單字庫。 */
  private applyVocabulary(items: readonly VocabularyItem[]): void {
    this.vocabulary.apply(items)
    this.marksOutdated = true
  }

  /** 加入或切換成功：以服務回傳的項目更新單字庫，字幕立即重新標示。 */
  private saved(item: VocabularyItem): void {
    this.vocabulary.store(item)
    this.marksOutdated = true
    this.refresh()
    this.actions.offer()
  }

  private receiveCaptions(data: CaptionData): void {
    const language = displayLanguageOf(data.track)
    const subtitleTrack = new SubtitleTrack(
      data.segments,
      language,
      sourceTypeOf(data.track),
    )
    const sentences = subtitleTrack.splitIntoSentences()
    this.contents.set(trackKeyOf(data.track), {
      track: data.track,
      subtitleTrack,
      sentences,
      displays: sentences.flatMap((sentence, index) =>
        sentence.splitIntoDisplaySentences(language, index),
      ),
    })
    this.marksOutdated = true
    this.refresh()
  }

  /** 換影片：清除字幕內容，放開插件暫停的影片，重新取得設定。 */
  private navigated(): void {
    this.contents.clear()
    this.scheduledKey = undefined
    // 先放掉滑鼠暫停的狀態：面板關閉時不得對新的影片呼叫播放
    this.hover.reset()
    this.explanationView.close()
    this.explanationView.reset()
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
  private watchForContent(
    trackKey: string | undefined,
    hasContent: boolean,
  ): void {
    if (trackKey === undefined || hasContent) {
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
    if (!this.pluginSwitch.isEnabled()) {
      this.resetNoContentWait()
      return {
        switchOn: false,
        notice: null,
        serviceNotice: null,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    const { captionsOn, track, adShowing } = this.playerState
    if (!captionsOn || track === undefined) {
      this.resetNoContentWait()
      return {
        switchOn: true,
        notice: adShowing ? null : 'captionsOff',
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    const trackKey = trackKeyOf(track)
    const content = this.contents.get(trackKey)
    const hasContent =
      content !== undefined && content.subtitleTrack.hasContent()
    this.watchForContent(trackKey, hasContent)
    if (!hasContent) {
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
    const positionMs = this.ports.player.positionMs()
    const found =
      positionMs === null ? undefined : sentenceAt(content.displays, positionMs)
    const language = displayLanguageOf(track)
    if (found === undefined) {
      this.shown = null
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle:
          positionMs === null
            ? null
            : this.gap(trackKey, content, positionMs, language),
        hideOriginalCaption: true,
      }
    }
    return {
      switchOn: true,
      notice: null,
      serviceNotice: this.serviceNotice,
      subtitle: this.show(
        trackKey,
        content,
        content.sentences[found.sentence.sentenceIndex],
        found.sentence,
        language,
      ),
      hideOriginalCaption: true,
    }
  }

  /**
   * 同一句前後兩條顯示句之間的空檔：原文已說完，只留這句的翻譯列；
   * 關閉「顯示字幕翻譯」或沒有翻譯列時不顯示字幕框（20261218-234241/UI-02）。
   */
  private gap(
    trackKey: string,
    content: TrackContent,
    positionMs: number,
    language: string,
  ): SubtitleState['subtitle'] {
    const inSentence = sentenceAt(content.sentences, positionMs)
    if (inSentence === undefined) {
      return null
    }
    const index = content.sentences.indexOf(inSentence.sentence)
    const translation = this.visibleTranslation(
      this.translationFor(
        trackKey,
        content.sentences,
        index,
        language,
        inSentence.sentence,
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
      autoTranslated: content.subtitleTrack.isAutoTranslated(),
      sentenceIndex: index,
      selected: null,
    }
  }

  /** 目前顯示句的畫面內容：原文的詞、母語翻譯與解釋面板選取的範圍。 */
  private show(
    trackKey: string,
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
        this.translationFor(
          trackKey,
          content.sentences,
          displaySentence.sentenceIndex,
          language,
          sentence,
        ),
      ),
      segments,
      parts: segments === null ? [] : displaySentence.getParts(),
      autoTranslated: content.subtitleTrack.isAutoTranslated(),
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
    return this.display.showTranslation || isSettingsPrompt
      ? translation
      : { kind: 'none' }
  }

  private translationFor(
    trackKey: string,
    sentences: readonly SubtitleSentence[],
    index: number,
    language: string,
    sentence: SubtitleSentence | undefined,
  ): TranslationRow {
    if (!this.settings.isLoaded()) {
      return { kind: 'none' }
    }
    if (!this.settings.isAvailable()) {
      return { kind: 'noSettings' }
    }
    const native = this.settings.getNativeLanguage()
    if (native === null) {
      return { kind: 'noNative' }
    }
    if (isSameLanguage(language, native)) {
      return { kind: 'none' }
    }
    const texts = sentences.map((sentence) => sentence.text)
    // 只在目前句或語言對改變時排程，避免每次更新畫面都捨棄進行中的翻譯
    const scheduleKey = `${trackKey}|${index}|${language}>${native}`
    if (scheduleKey !== this.scheduledKey) {
      this.scheduledKey = scheduleKey
      this.translation.schedule(texts, index, language, native)
    }
    const currentText = texts[index]
    if (currentText === undefined) {
      return { kind: 'none' }
    }
    const outcome = this.translation.lookup(currentText, language, native)
    switch (outcome.status) {
      case 'translated':
        sentence?.attachTranslation(outcome.text)
        return { kind: 'text', text: outcome.text, language: native }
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
