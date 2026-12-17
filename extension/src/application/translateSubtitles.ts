import type {
  AiExplainer,
  DictionaryLookup,
  MachineTranslator,
  SelectionType,
  VocabularyItem,
} from 'core'
import {
  displayLanguageOf,
  isSameLanguage,
  primaryLanguage,
  sentenceAt,
  trackKeyOf,
  type CaptionSentence,
  type CaptionTrackRef,
} from '../domain/captionTrack'
import { findHighlights, type HighlightMark } from '../domain/highlightMatcher'
import { mergeSentences } from '../domain/sentenceMerge'
import type { TextSegment } from '../domain/textSegment'
import { ExplanationPanel } from './explanationPanel'
import { PauseOnHover } from './pauseOnHover'
import type { Clock } from './port/Clock'
import type { JapaneseTokenizer } from './port/JapaneseTokenizer'
import type { VocabularyService } from './port/VocabularyService'
import type { TimingConditions } from './trackStudyTime'
import type { Player } from './port/Player'
import type {
  Settings,
  SettingsResult,
  SettingsSync,
  SwitchStore,
} from './port/SettingsStore'
import type {
  CaptionData,
  PlayerState,
  SubtitleSource,
} from './port/SubtitleSource'
import { isJapanese, segmentByIntl } from './selectWord'
import { SubtitleTranslation } from './subtitleTranslation'

/** 字幕已打開但沒有取得該語言的內容時，等這麼久才提示沒有字幕內容（UI-02「空狀態」）。 */
const NO_CONTENT_WAIT_MS = 5000

export type SubtitleNotice = 'captionsOff' | 'noContent'

/** 服務無法連線（未啟動）或連得上但發生錯誤時的提示（UI-01）。 */
export type ServiceNotice = 'unreachable' | 'error'

/** 翻譯列的呈現。 */
export type TranslationView =
  | { readonly kind: 'none' }
  | { readonly kind: 'text'; readonly text: string; readonly language: string }
  | { readonly kind: 'preparing' }
  | {
      readonly kind: 'unavailable'
      readonly sourceLanguage: string
      readonly nativeLanguage: string
    }
  | { readonly kind: 'failed' }
  | { readonly kind: 'noNative' }
  | { readonly kind: 'noSettings' }

export interface SubtitleView {
  readonly switchOn: boolean
  readonly notice: SubtitleNotice | null
  /** 開關為開啟而服務無法使用時的提示。 */
  readonly serviceNotice: ServiceNotice | null
  readonly subtitle: {
    readonly language: string
    readonly original: string
    readonly translation: TranslationView
    /** 原文切成的詞與標點；日文分詞還沒完成時為 null，先顯示未分詞的原文。 */
    readonly segments: readonly TextSegment[] | null
    /** 依單字庫標示的單字與片語（只在當前學習語言的字幕）。 */
    readonly marks: readonly HighlightMark[]
    /** 目前字幕軌是否為自動翻譯。 */
    readonly autoTranslated: boolean
  } | null
  /** 插件已有目前字幕軌的內容時才隱藏 YouTube 原本的字幕。 */
  readonly hideOriginalCaption: boolean
}

export interface SubtitleSessionPorts {
  readonly source: SubtitleSource
  readonly player: Player
  readonly clock: Clock
  readonly translator: MachineTranslator
  readonly switchStore: SwitchStore
  readonly settingsSync: SettingsSync
  readonly dictionary: DictionaryLookup
  readonly aiExplainer: AiExplainer
  readonly tokenizer: JapaneseTokenizer
  readonly vocabulary: VocabularyService
}

interface TrackContent {
  readonly track: CaptionTrackRef
  readonly sentences: readonly CaptionSentence[]
}

type SettingsState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly settings: Settings }
  | { readonly kind: 'none' }

/**
 * 影片頁的雙語字幕：開關、字幕軌的內容與合併斷句、目前句的原文與母語翻譯、字幕提示與滑鼠暫停。
 * 以 {@link SubtitleSession.view} 提供畫面所需的內容，變化時通知訂閱者。
 */
export class SubtitleSession {
  private switchOn = false
  private settings: SettingsState = { kind: 'loading' }
  /** 當前學習語言的整份單字庫。 */
  private library: readonly VocabularyItem[] = []
  private playerState: PlayerState = { captionsOn: false, adShowing: false }
  private readonly contents = new Map<string, TrackContent>()
  private serviceNotice: ServiceNotice | null = null
  private noContentElapsed = false
  private cancelNoContent: (() => void) | undefined
  private watchedTrackKey: string | undefined
  private scheduledKey: string | undefined
  private currentView: SubtitleView = {
    switchOn: false,
    notice: null,
    serviceNotice: null,
    subtitle: null,
    hideOriginalCaption: false,
  }
  private readonly listeners = new Set<() => void>()
  private readonly translation: SubtitleTranslation
  private readonly hover: PauseOnHover
  private readonly segmentCache = new Map<string, readonly TextSegment[]>()
  private readonly segmentsPending = new Set<string>()
  /** 解釋面板：選取字幕中的詞後開啟（UI-03）。 */
  readonly panel: ExplanationPanel

  constructor(private readonly ports: SubtitleSessionPorts) {
    this.translation = new SubtitleTranslation(ports.translator)
    this.hover = new PauseOnHover(ports.player)
    this.panel = new ExplanationPanel({
      dictionary: ports.dictionary,
      aiExplainer: ports.aiExplainer,
      translator: ports.translator,
      nativeLanguage: () =>
        this.settings.kind === 'ready'
          ? {
              kind: 'ready',
              nativeLanguage: this.settings.settings.nativeLanguage,
            }
          : this.settings.kind === 'loading'
            ? { kind: 'loading' }
            : { kind: 'none' },
      vocabulary: ports.vocabulary,
      library: () =>
        this.settings.kind === 'ready'
          ? {
              kind: 'ready',
              learningLanguage: this.settings.settings.learningLanguage,
              items: this.library,
            }
          : this.settings.kind === 'loading'
            ? { kind: 'loading' }
            : { kind: 'none' },
      onSaved: (item) => this.saved(item),
      onOpenChange: (open) => {
        if (open) {
          this.hover.hold()
        } else {
          this.hover.unhold()
        }
      },
    })
    this.translation.onChange(() => this.refresh())
    ports.source.onCaptions((data) => this.receiveCaptions(data))
    ports.source.onPlayerState((state) => {
      this.playerState = state
      this.refresh()
    })
    ports.source.onNavigate(() => this.navigated())
    ports.switchStore.onChange((on) => this.applySwitch(on))
  }

  /** 載入影片頁：讀開關並取得設定。 */
  async start(): Promise<void> {
    this.applySwitch(await this.ports.switchStore.read().catch(() => false))
    await this.syncSettings()
  }

  view(): SubtitleView {
    return this.currentView
  }

  /** 訂閱畫面內容的變化；回傳取消訂閱的函式。 */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * 學習時間的計時條件（R-13）：開關打開、字幕有內容、不是廣告、字幕語言是當前學習語言且不是自動翻譯的字幕，
   * 音軌語言與字幕語言相同且不是自動配音。播放與否由計時依影片取樣判斷。
   * 還沒取得設定時（服務未啟動又沒有快取）先以字幕語言暫記，尚未選擇學習語言時不計時（FR-064）。
   */
  timingConditions(): TimingConditions {
    const { captionsOn, track, adShowing, audio } = this.playerState
    if (
      !this.switchOn ||
      !captionsOn ||
      track === undefined ||
      adShowing ||
      this.settings.kind === 'loading'
    ) {
      return { counting: false, language: null }
    }
    const trackKey = trackKeyOf(track)
    const content = this.contents.get(trackKey)
    if (
      content === undefined ||
      content.sentences.length === 0 ||
      track.translationLanguage !== undefined
    ) {
      return { counting: false, language: null }
    }
    const language = track.language
    if (this.settings.kind === 'ready') {
      const learning = this.settings.settings.learningLanguage
      if (learning === null || !isSameLanguage(language, learning)) {
        return { counting: false, language: null }
      }
    }
    if (
      audio === undefined ||
      audio.autoDubbed ||
      !isSameLanguage(audio.language, language)
    ) {
      return { counting: false, language: null }
    }
    return { counting: true, language: primaryLanguage(language) }
  }

  /** 使用者按下開關：立即套用並存下，打開時取得設定。 */
  async toggleSwitch(): Promise<void> {
    const on = !this.switchOn
    this.applySwitch(on)
    await this.ports.switchStore.write(on)
    if (on) {
      await this.syncSettings()
    }
  }

  /** 滑鼠移動（座標改變）後位於字幕框內或框外。 */
  mouseMoved(insideSubtitle: boolean): void {
    if (this.switchOn) {
      this.hover.mouseMoved(insideSubtitle)
    }
  }

  /** 使用者點選一個詞或拖曳選取片語：以目前字幕句為原句開啟解釋面板。 */
  select(text: string, type: SelectionType): void {
    const subtitle = this.currentView.subtitle
    if (!this.switchOn || subtitle === null) {
      return
    }
    this.panel.open(
      { text, type, language: subtitle.language, sentence: subtitle.original },
      subtitle.autoTranslated,
    )
  }

  /** 依目前影片位置重新計算畫面（影片播放時由畫面更新迴圈呼叫）。 */
  refresh(): void {
    const next = this.compute()
    if (JSON.stringify(next) !== JSON.stringify(this.currentView)) {
      this.currentView = next
      for (const listener of this.listeners) {
        listener()
      }
    }
  }

  private applySwitch(on: boolean): void {
    if (on === this.switchOn) {
      return
    }
    this.switchOn = on
    if (!on) {
      this.panel.close()
      this.hover.reset()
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
    this.settings =
      result.settings === undefined
        ? { kind: 'none' }
        : { kind: 'ready', settings: result.settings }
    this.library = result.vocabulary ?? []
    this.refresh()
    this.panel.settingsChanged()
  }

  /** 加入或切換成功：以服務回傳的項目更新單字庫，字幕立即重新標示。 */
  private saved(item: VocabularyItem): void {
    this.library = this.library.some((other) => other.id === item.id)
      ? this.library.map((other) => (other.id === item.id ? item : other))
      : [...this.library, item]
    this.refresh()
    this.panel.libraryChanged()
  }

  private receiveCaptions(data: CaptionData): void {
    this.contents.set(trackKeyOf(data.track), {
      track: data.track,
      sentences: mergeSentences(data.segments, displayLanguageOf(data.track)),
    })
    this.refresh()
  }

  /** 換影片：清除字幕內容，放開插件暫停的影片，重新取得設定。 */
  private navigated(): void {
    this.contents.clear()
    this.scheduledKey = undefined
    this.segmentCache.clear()
    this.segmentsPending.clear()
    this.panel.close()
    this.hover.reset()
    this.resetNoContentWait()
    // 重新取得設定前，上一支影片頁取得的單字庫可能屬於已經切換掉的學習語言，不能繼續標色
    this.library = []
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

  private compute(): SubtitleView {
    if (!this.switchOn) {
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
        notice: 'captionsOff',
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: false,
      }
    }
    const trackKey = trackKeyOf(track)
    const content = this.contents.get(trackKey)
    const hasContent = content !== undefined && content.sentences.length > 0
    this.watchForContent(trackKey, hasContent)
    if (!hasContent) {
      return {
        switchOn: true,
        notice: this.noContentElapsed ? 'noContent' : null,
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
      positionMs === null
        ? undefined
        : sentenceAt(content.sentences, positionMs)
    if (found === undefined) {
      return {
        switchOn: true,
        notice: null,
        serviceNotice: this.serviceNotice,
        subtitle: null,
        hideOriginalCaption: true,
      }
    }
    const language = displayLanguageOf(track)
    const segments = this.segmentsFor(found.sentence.text, language)
    return {
      switchOn: true,
      notice: null,
      serviceNotice: this.serviceNotice,
      subtitle: {
        language,
        original: found.sentence.text,
        translation: this.translationFor(
          trackKey,
          content.sentences,
          found.index,
          language,
        ),
        segments,
        marks: this.marksFor(segments, language),
        autoTranslated: track.translationLanguage !== undefined,
      },
      hideOriginalCaption: true,
    }
  }

  /** 單字庫的項目在這一句出現的位置：只標示字幕語言是當前學習語言的字幕。 */
  private marksFor(
    segments: readonly TextSegment[] | null,
    language: string,
  ): readonly HighlightMark[] {
    if (segments === null || this.settings.kind !== 'ready') {
      return []
    }
    const learning = this.settings.settings.learningLanguage
    return learning !== null && isSameLanguage(language, learning)
      ? findHighlights(segments, this.library, language)
      : []
  }

  /** 原文的詞與標點：非日文立即以 `Intl.Segmenter` 切詞，日文交給分詞器，完成前回傳 null。 */
  private segmentsFor(
    text: string,
    language: string,
  ): readonly TextSegment[] | null {
    const key = `${language}|${text}`
    const cached = this.segmentCache.get(key)
    if (cached !== undefined) {
      return cached
    }
    if (!isJapanese(language)) {
      const segments = segmentByIntl(text, language)
      this.segmentCache.set(key, segments)
      return segments
    }
    if (!this.segmentsPending.has(key)) {
      this.segmentsPending.add(key)
      void this.ports.tokenizer
        .segment(text)
        // 分詞失敗時不提供點選，仍顯示原文
        .catch((): readonly TextSegment[] => [{ text, isWord: false }])
        .then((segments) => {
          this.segmentCache.set(key, segments)
          this.refresh()
        })
    }
    return null
  }

  private translationFor(
    trackKey: string,
    sentences: readonly CaptionSentence[],
    index: number,
    language: string,
  ): TranslationView {
    if (this.settings.kind === 'loading') {
      return { kind: 'none' }
    }
    if (this.settings.kind === 'none') {
      return { kind: 'noSettings' }
    }
    const native = this.settings.settings.nativeLanguage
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
    const outcome = this.translation.lookup(texts[index], language, native)
    switch (outcome.status) {
      case 'translated':
        return { kind: 'text', text: outcome.text, language: native }
      case 'unavailable':
        return {
          kind: 'unavailable',
          sourceLanguage: language,
          nativeLanguage: native,
        }
      case 'failed':
        return { kind: 'failed' }
      case 'pending':
        return { kind: 'preparing' }
    }
  }
}
