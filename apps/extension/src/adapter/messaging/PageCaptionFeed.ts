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
import { SubtitleTrack } from '../../domain/SubtitleTrack'
import { YouTube } from '../youtube/YouTube'

/**
 * 內容腳本端的 YouTube 字幕：播放器的字幕開關、字幕軌與音軌由頁面環境的腳本讀取，
 * 經 {@link SubtitleSource} 傳來；整份字幕由攔截到的請求取得。
 */
export class PageCaptionFeed implements CaptionFeed {
  private state: PlayerState = { captionsOn: false, adShowing: false }
  private readonly tracks = new Map<string, SubtitleTrack>()

  constructor(source: SubtitleSource) {
    source.onCaptions((data: CaptionData) => {
      this.tracks.set(
        trackKeyOf(data.track),
        new SubtitleTrack(
          data.segments,
          displayLanguageOf(data.track),
          sourceTypeOf(data.track),
        ),
      )
    })
    source.onPlayerState((state) => {
      this.state = state
    })
    source.onNavigate(() => {
      this.tracks.clear()
      this.state = { captionsOn: false, adShowing: false }
    })
  }

  isSubtitleOn(): boolean {
    return this.state.captionsOn && this.state.track !== undefined
  }

  readSubtitle(): SubtitleTrack | null {
    const { track } = this.state
    return track === undefined
      ? null
      : (this.tracks.get(trackKeyOf(track)) ?? null)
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
