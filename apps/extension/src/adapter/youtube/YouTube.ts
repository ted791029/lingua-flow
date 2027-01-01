import { guarded, guardedSilently } from './guard'
import type { CaptionFeed } from '../../application/port/CaptionFeed'
import type { Playback } from '../../application/port/Playback'
import type { VideoVolume } from '../../application/port/VideoVolume'
import type {
  AudioTrackRef,
  PlayerState,
} from '../../application/port/SubtitleSource'
import { AudioTrack } from '../../domain/AudioTrack'
import { trackKeyOf } from '../../domain/captionTrack'
import type { SubtitleTrack } from '../../domain/SubtitleTrack'
import { postToContent } from '../messaging/bridge'

// YouTube 播放器的選擇器集中在這個模組，改版時只改這裡（R-08）。
const PLAYER_SELECTOR = '#movie_player'
const VIDEO_SELECTOR = 'video.html5-main-video'
/** 隱藏 YouTube 原本字幕的樣式（開關關閉時移除）。 */
const HIDE_ORIGINAL_STYLE_ID = 'linguaflow-hide-original-caption'
const HIDE_ORIGINAL_CSS =
  '.ytp-caption-window-container { display: none !important; }'
const AD_CLASS = 'ad-showing'
/** 讀取播放器狀態的間隔（毫秒）。 */
const POLL_INTERVAL_MS = 250

interface PlayerElement extends HTMLElement {
  getOption?(module: string, option: string): unknown
  getAudioTrack?(): unknown
  getPlayerResponse?(): unknown
  getVolume?(): number
  isMuted?(): boolean
}

/** 會改變「影片是否在播放」的媒體事件。 */
const MEDIA_EVENTS = [
  'play',
  'playing',
  'pause',
  'waiting',
  'seeking',
  'seeked',
  'ended',
  'emptied',
] as const

/**
 * 播放器的音量與靜音。`video.volume` 是響度標準化後的值，所以先問播放器，沒有這兩個方法時才看 `video`
 * （20261223-190509/R-03）。
 */
function readVolume(player: PlayerElement): {
  volume?: number
  muted?: boolean
} {
  const video = player.querySelector<HTMLVideoElement>(VIDEO_SELECTOR)
  const volume = player.getVolume?.()
  return {
    volume: volume === undefined ? video?.volume : volume / 100,
    muted: player.isMuted?.() ?? video?.muted,
  }
}

/** 影片載入後讀到 `und` 視為還沒讀到音軌的時間上限（FR-063）。 */
const AUDIO_UNDETERMINED_MS = 10_000
let loadedAt = Date.now()

interface CaptionTrackOption {
  readonly languageCode?: string
  readonly kind?: string
  readonly translationLanguage?: { readonly languageCode?: string }
}

/** 音軌 `id` 的格式：語言代碼加上編號，例如 `en-US.4`、`zh-Hant.3`；讀不到語言時為 `und`。 */
const AUDIO_TRACK_ID = /^[a-z]{2,3}(-[a-z0-9]+)*(\.\d+)?$/i

/**
 * 取回傳物件中 `id` 是音軌語言的那一層（`getAudioTrack()` 不是公開介面，層級與欄位名稱不固定）。
 * 最外層的 `id` 可能是串流編號（例如 `251;ChEK…`），不是語言，要往內層找。
 */
function findTrackLayer(
  value: unknown,
  depth = 0,
): { id: string; isAutoDubbed?: boolean } | undefined {
  if (typeof value !== 'object' || value === null || depth > 3) {
    return undefined
  }
  const record = value as Record<string, unknown>
  if (typeof record.id === 'string' && AUDIO_TRACK_ID.test(record.id)) {
    return record as { id: string; isAutoDubbed?: boolean }
  }
  for (const child of Object.values(record)) {
    const found = findTrackLayer(child, depth + 1)
    if (found !== undefined) {
      return found
    }
  }
  return undefined
}

/** `id` 在「.」之前的部分是音軌語言；`und` 或讀不到時改用自動產生字幕軌（`asr`）的語言，載入 10 秒內不改看（R-09）。 */
function readAudio(player: PlayerElement): AudioTrackRef | undefined {
  const layer = findTrackLayer(player.getAudioTrack?.())
  const language = layer?.id.split('.')[0]
  if (
    layer !== undefined &&
    language !== undefined &&
    language !== '' &&
    language !== 'und'
  ) {
    return { language, autoDubbed: layer.isAutoDubbed === true }
  }
  if (Date.now() - loadedAt < AUDIO_UNDETERMINED_MS) {
    return undefined
  }
  const asrLanguage = readAutoCaptionLanguage(player)
  return asrLanguage === undefined
    ? undefined
    : { language: asrLanguage, autoDubbed: false }
}

/** 自動產生字幕軌（`asr`）的語言；沒有時為 undefined。 */
function readAutoCaptionLanguage(player: PlayerElement): string | undefined {
  const response = player.getPlayerResponse?.() as
    | {
        captions?: {
          playerCaptionsTracklistRenderer?: {
            captionTracks?: ReadonlyArray<{
              languageCode?: string
              kind?: string
            }>
          }
        }
      }
    | undefined
  const asr =
    response?.captions?.playerCaptionsTracklistRenderer?.captionTracks?.find(
      (track) => track.kind === 'asr',
    )
  return asr?.languageCode
}

/** 讀播放器的字幕開關與目前字幕軌（`getOption("captions", "track")`，R-09）。 */
function readState(): PlayerState | undefined {
  const player = document.querySelector<PlayerElement>(PLAYER_SELECTOR)
  if (player === null || typeof player.getOption !== 'function') {
    return undefined
  }
  const adShowing = player.classList.contains(AD_CLASS)
  const audio = readAudio(player)
  // 音軌語言還沒讀到、載入未滿 10 秒：計時暫記（20261125-220826/UI-04「暫記」）
  const audioPending =
    audio === undefined && Date.now() - loadedAt < AUDIO_UNDETERMINED_MS
  const autoCaption = readAutoCaptionLanguage(player)
  const sound = readVolume(player)
  const option = player.getOption('captions', 'track') as
    CaptionTrackOption | undefined
  if (option?.languageCode === undefined) {
    return {
      ...sound,
      captionsOn: false,
      adShowing,
      audio,
      audioPending,
      autoCaption,
    }
  }
  return {
    ...sound,
    captionsOn: true,
    adShowing,
    audio,
    audioPending,
    autoCaption,
    track: {
      language: option.languageCode,
      kind: option.kind,
      translationLanguage: option.translationLanguage?.languageCode,
    },
  }
}

/**
 * YouTube 的播放器與字幕。內容腳本端讀取與操作主 `video` 元素（Playback）；
 * 頁面環境的腳本讀播放器的字幕開關、字幕軌與音軌（CaptionFeed），並把變化交給內容腳本（watchPlayer）。
 */
export class YouTube implements Playback, CaptionFeed, VideoVolume {
  /** 收到 `waiting` 之後、恢復 `playing` 之前。 */
  private waiting = false
  private sound: { volume: number; muted: boolean } = {
    volume: 1,
    muted: false,
  }

  private video(): HTMLVideoElement | null {
    return document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR)
  }

  positionMs(): number | null {
    const video = this.video()
    return video === null ? null : video.currentTime * 1000
  }

  isPaused(): boolean {
    return this.video()?.paused ?? true
  }

  isPlaying(): boolean {
    return !this.isPaused()
  }

  isAdPlaying(): boolean {
    return (
      document.querySelector(PLAYER_SELECTOR)?.classList.contains(AD_CLASS) ??
      false
    )
  }

  isReadDuringAd(): boolean {
    return this.isAdPlaying()
  }

  isBuffering(): boolean {
    const video = this.video()
    return (
      video !== null &&
      !video.paused &&
      (this.waiting ||
        video.seeking ||
        video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA)
    )
  }

  /** 頁面環境讀到的音量（內容腳本讀不到播放器的方法）。 */
  receiveVolume(state: PlayerState): void {
    this.sound = {
      volume: state.volume ?? this.sound.volume,
      muted: state.muted ?? this.sound.muted,
    }
  }

  volume(): number {
    return this.sound.volume
  }

  isMuted(): boolean {
    return this.sound.muted
  }

  /** 主影片的播放、緩衝或廣告狀態改變時通知。 */
  watchPlayback(listener: () => void): void {
    let observed: Element | null = null
    const adObserver = new MutationObserver(listener)
    for (const type of MEDIA_EVENTS) {
      document.addEventListener(
        type,
        (event) => {
          if (
            !(event.target instanceof HTMLVideoElement) ||
            !event.target.matches(VIDEO_SELECTOR)
          ) {
            return
          }
          if (type === 'waiting') {
            this.waiting = true
          } else if (type === 'playing' || type === 'emptied') {
            this.waiting = false
          }
          const player = document.querySelector(PLAYER_SELECTOR)
          if (player !== null && player !== observed) {
            observed = player
            adObserver.disconnect()
            adObserver.observe(player, { attributeFilter: ['class'] })
          }
          listener()
        },
        true,
      )
    }
  }

  pause(): void {
    this.video()?.pause()
  }

  resume(): void {
    void this.video()?.play()
  }

  /** 從指定位置（毫秒）播放。 */
  playFrom(ms: number): void {
    const video = this.video()
    if (video === null) {
      return
    }
    video.currentTime = ms / 1000
    // 緊接著暫停時瀏覽器會以拒絕回報，不需要處理
    void video.play()?.catch(() => undefined)
  }

  position(): number {
    return this.positionMs() ?? 0
  }

  onPlay(listener: () => void): void {
    this.onVideoEvent('play', listener)
  }

  /** 影片跳到另一個位置；`listener` 收到新的位置（毫秒）。 */
  onSeek(listener: (positionMs: number) => void): void {
    this.onVideoEvent('seeking', (video) => listener(video.currentTime * 1000))
  }

  onEnded(listener: () => void): void {
    this.onVideoEvent('ended', listener)
  }

  /** 影片的位置或播放狀態改變。 */
  onProgress(listener: () => void): void {
    for (const type of ['timeupdate', 'pause', 'seeked']) {
      this.onVideoEvent(type, listener)
    }
  }

  private onVideoEvent(
    type: string,
    listener: (video: HTMLVideoElement) => void,
  ): void {
    // 影片元素在換影片時不變；影片事件不冒泡，所以在 document 以 capture 接收
    document.addEventListener(
      type,
      (event) => {
        if (
          event.target instanceof HTMLVideoElement &&
          event.target.matches(VIDEO_SELECTOR)
        ) {
          listener(event.target)
        }
      },
      true,
    )
  }

  isSubtitleOn(): boolean {
    return guarded(() => readState()?.captionsOn === true, false)
  }

  /**
   * 字幕的內容由 captionInterceptor 攔截播放器的字幕請求後，經 `postToContent` 交給內容腳本，
   * 播放器沒有可以同步讀取整份字幕的介面，所以這裡一律回傳 null。
   */
  readSubtitle(): SubtitleTrack | null {
    return null
  }

  trackKey(): string | null {
    return guarded(() => {
      const track = readState()?.track
      return track === undefined ? null : trackKeyOf(track)
    }, null)
  }

  /** 隱藏 YouTube 原本的字幕。 */
  hideSubtitle(): HTMLStyleElement {
    const style = document.createElement('style')
    style.id = HIDE_ORIGINAL_STYLE_ID
    style.textContent = HIDE_ORIGINAL_CSS
    document.documentElement.appendChild(style)
    return style
  }

  isAudioPending(): boolean {
    return guarded(() => readState()?.audioPending === true, false)
  }

  currentAudioTrack(): AudioTrack | null {
    const audio = guarded(() => readState()?.audio, undefined)
    return audio === undefined
      ? null
      : new AudioTrack(audio.language, audio.autoDubbed)
  }

  autoCaptionLanguage(): string | null {
    return guarded(() => {
      const player = document.querySelector<PlayerElement>(PLAYER_SELECTOR)
      return player === null ? null : (readAutoCaptionLanguage(player) ?? null)
    }, null)
  }

  /** 持續把播放器狀態的變化交給內容腳本；換影片時另外通知。所有對 YouTube 頁面的存取都以例外處理包住。 */
  watchPlayer(): void {
    let last = ''
    // 讀取失敗時視為沒有狀態，只停用插件畫面（NFR-009）
    const poll = () =>
      guardedSilently(() => {
        const state = readState()
        if (state === undefined) {
          return
        }
        const serialized = JSON.stringify(state)
        if (serialized !== last) {
          last = serialized
          postToContent({ type: 'player', state })
        }
      })
    poll()
    window.setInterval(poll, POLL_INTERVAL_MS)
    // 調整音量與靜音時立即交給內容腳本
    document.addEventListener('volumechange', poll, true)
    // 打開或關閉字幕是點按鈕、選單或按快捷鍵：等 YouTube 處理完這次操作就讀，不等下一次輪詢，
    // 關閉字幕後立刻按快速切換鍵才不會切換句子
    const pollAfterInput = () => window.setTimeout(poll, 0)
    for (const type of ['click', 'keydown', 'keyup']) {
      window.addEventListener(type, pollAfterInput, true)
    }
    document.addEventListener('yt-navigate-finish', () => {
      last = ''
      loadedAt = Date.now()
      postToContent({
        type: 'navigate',
        videoId: new URLSearchParams(location.search).get('v'),
      })
      poll()
    })
  }
}
