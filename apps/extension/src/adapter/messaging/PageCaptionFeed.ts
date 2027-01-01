import type { CaptionFeed } from '../../application/port/CaptionFeed'
import type {
  CaptionData,
  PlayerState,
  SubtitleSource,
} from '../../application/port/SubtitleSource'
import { AudioTrack } from '../../domain/AudioTrack'
import {
  displayLanguageOf,
  sourceTypeOf,
  trackKeyOf,
} from '../../domain/captionTrack'
import type { JapanesePhraseSplitter } from '../../domain/JapanesePhraseSplitter'
import { SubtitleTrack } from '../../domain/SubtitleTrack'
import { YouTube } from '../youtube/YouTube'

/**
 * 內容腳本端的 YouTube 字幕：播放器的字幕開關、字幕軌與音軌由頁面環境的腳本讀取，
 * 經 {@link SubtitleSource} 傳來；整份字幕由攔截到的請求取得。
 */
export class PageCaptionFeed implements CaptionFeed {
  private state: PlayerState = { captionsOn: false, adShowing: false }
  private readonly tracks = new Map<string, SubtitleTrack>()

  constructor(source: SubtitleSource, phrases: JapanesePhraseSplitter) {
    source.onCaptions((data: CaptionData) => {
      this.tracks.set(
        trackKeyOf(data.track),
        new SubtitleTrack(
          data.segments,
          displayLanguageOf(data.track),
          sourceTypeOf(data.track),
          phrases,
        ),
      )
    })
    source.onPlayerState((state) => {
      this.state = state
    })
    // 播放器的狀態留到下一次讀取：換影片時字幕仍是打開的，不能當成使用者關閉了字幕
    source.onNavigate(() => this.tracks.clear())
  }

  isSubtitleOn(): boolean {
    return this.trackKey() !== null
  }

  isReadDuringAd(): boolean {
    return this.state.adShowing
  }

  readSubtitle(): SubtitleTrack | null {
    const key = this.trackKey()
    return key === null ? null : (this.tracks.get(key) ?? null)
  }

  trackKey(): string | null {
    const { captionsOn, track } = this.state
    return captionsOn && track !== undefined ? trackKeyOf(track) : null
  }

  hideSubtitle(): void {
    new YouTube().hideSubtitle()
  }

  currentAudioTrack(): AudioTrack | null {
    const { audio } = this.state
    return audio === undefined
      ? null
      : new AudioTrack(audio.language, audio.autoDubbed)
  }

  isAudioPending(): boolean {
    return this.state.audioPending === true
  }

  autoCaptionLanguage(): string | null {
    return this.state.autoCaption ?? null
  }
}
