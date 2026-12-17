import { guardedSilently } from './guard'
import type {
  AudioTrackRef,
  PlayerState,
} from '../../application/port/SubtitleSource'
import { postToContent } from '../messaging/bridge'

// YouTube 播放器的選擇器集中在這個模組，改版時只改這裡（R-08）。
const PLAYER_SELECTOR = '#movie_player'
const AD_CLASS = 'ad-showing'
/** 讀取播放器狀態的間隔（毫秒）。 */
const POLL_INTERVAL_MS = 250

interface PlayerElement extends HTMLElement {
  getOption?(module: string, option: string): unknown
  getAudioTrack?(): unknown
  getPlayerResponse?(): unknown
}

/** 影片載入後讀到 `und` 視為還沒讀到音軌的時間上限（FR-063）。 */
const AUDIO_UNDETERMINED_MS = 10_000
let loadedAt = Date.now()

interface CaptionTrackOption {
  readonly languageCode?: string
  readonly kind?: string
  readonly translationLanguage?: { readonly languageCode?: string }
}

/** 取回傳物件中含有 `id` 的那一層（`getAudioTrack()` 不是公開介面，層級不固定）。 */
function findTrackLayer(
  value: unknown,
  depth = 0,
): { id: string; isAutoDubbed?: boolean } | undefined {
  if (typeof value !== 'object' || value === null || depth > 3) {
    return undefined
  }
  const record = value as Record<string, unknown>
  if (typeof record.id === 'string') {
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
  return asr?.languageCode === undefined
    ? undefined
    : { language: asr.languageCode, autoDubbed: false }
}

/** 讀播放器的字幕開關與目前字幕軌（`getOption("captions", "track")`，R-09）。 */
function readState(): PlayerState | undefined {
  const player = document.querySelector<PlayerElement>(PLAYER_SELECTOR)
  if (player === null || typeof player.getOption !== 'function') {
    return undefined
  }
  const adShowing = player.classList.contains(AD_CLASS)
  const audio = readAudio(player)
  const option = player.getOption('captions', 'track') as
    CaptionTrackOption | undefined
  if (option?.languageCode === undefined) {
    return { captionsOn: false, adShowing, audio }
  }
  return {
    captionsOn: true,
    adShowing,
    audio,
    track: {
      language: option.languageCode,
      kind: option.kind,
      translationLanguage: option.translationLanguage?.languageCode,
    },
  }
}

/** 持續把播放器狀態的變化交給內容腳本；換影片時另外通知。所有對 YouTube 頁面的存取都以例外處理包住。 */
export function watchPlayer(): void {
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
  document.addEventListener('yt-navigate-finish', () => {
    last = ''
    loadedAt = Date.now()
    postToContent({ type: 'navigate' })
    poll()
  })
}
