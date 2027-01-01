import type {
  CaptionData,
  PlayerState,
  SubtitleSource,
} from '../../application/port/SubtitleSource'
import type { CaptionSegmentData } from '../../domain/captionTrack'

/** 頁面環境的腳本與內容腳本以 `window.postMessage` 傳遞，兩邊以這個標記辨識自己的訊息（R-08）。 */
const CHANNEL = 'linguaflow-page'

export type PageMessage =
  | {
      readonly channel: typeof CHANNEL
      readonly type: 'captions'
      readonly data: CaptionData
    }
  | {
      readonly channel: typeof CHANNEL
      readonly type: 'player'
      readonly state: PlayerState
    }
  | {
      readonly channel: typeof CHANNEL
      readonly type: 'navigate'
      readonly videoId: string | null
    }

type Payload = PageMessage extends infer Message
  ? Message extends unknown
    ? Omit<Message, 'channel'>
    : never
  : never

/** 頁面環境端：把攔截到的字幕與讀到的播放器狀態交給內容腳本。 */
export function postToContent(payload: Payload): void {
  window.postMessage({ channel: CHANNEL, ...payload }, window.location.origin)
}

function isSegment(value: unknown): value is CaptionSegmentData {
  const segment = value as Partial<CaptionSegmentData> | null
  return (
    typeof segment === 'object' &&
    segment !== null &&
    typeof segment.startMs === 'number' &&
    typeof segment.durationMs === 'number' &&
    typeof segment.text === 'string'
  )
}

/** 接收端驗證來源與格式：只接受同一個視窗送出、格式正確的訊息。 */
function parse(event: MessageEvent): PageMessage | undefined {
  if (event.source !== window || event.origin !== window.location.origin) {
    return undefined
  }
  const message = event.data as Partial<PageMessage> | null
  if (
    typeof message !== 'object' ||
    message === null ||
    message.channel !== CHANNEL
  ) {
    return undefined
  }
  switch (message.type) {
    case 'captions': {
      const data = message.data
      if (
        data === undefined ||
        typeof data.videoId !== 'string' ||
        typeof data.track?.language !== 'string' ||
        !Array.isArray(data.segments) ||
        !data.segments.every(isSegment)
      ) {
        return undefined
      }
      return message as PageMessage
    }
    case 'player':
      return message.state !== undefined &&
        typeof message.state.captionsOn === 'boolean'
        ? (message as PageMessage)
        : undefined
    case 'navigate':
      return message.videoId === null || typeof message.videoId === 'string'
        ? (message as PageMessage)
        : undefined
    default:
      return undefined
  }
}

/** 內容腳本端：以 {@link SubtitleSource} 接收頁面環境的訊息。 */
export class PageBridge implements SubtitleSource {
  private readonly captionListeners: Array<(data: CaptionData) => void> = []
  private readonly stateListeners: Array<(state: PlayerState) => void> = []
  private readonly navigateListeners: Array<(videoId: string | null) => void> =
    []

  constructor() {
    window.addEventListener('message', (event) => {
      const message = parse(event)
      if (message === undefined) {
        return
      }
      switch (message.type) {
        case 'captions':
          this.captionListeners.forEach((listener) => listener(message.data))
          break
        case 'player':
          this.stateListeners.forEach((listener) => listener(message.state))
          break
        case 'navigate':
          this.navigateListeners.forEach((listener) =>
            listener(message.videoId),
          )
          break
      }
    })
  }

  onCaptions(listener: (data: CaptionData) => void): void {
    this.captionListeners.push(listener)
  }

  onPlayerState(listener: (state: PlayerState) => void): void {
    this.stateListeners.push(listener)
  }

  onNavigate(listener: (videoId: string | null) => void): void {
    this.navigateListeners.push(listener)
  }
}
