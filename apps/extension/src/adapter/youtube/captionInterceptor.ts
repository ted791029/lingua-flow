import { guarded, guardedAsync, guardedSilently } from './guard'
import type { CaptionSegmentData } from '../../domain/captionTrack'
import { postToContent } from '../messaging/bridge'

/** YouTube 播放器請求字幕的路徑（R-09）。 */
const TIMEDTEXT_PATH = '/api/timedtext'

interface Json3Event {
  readonly tStartMs?: number
  readonly dDurationMs?: number
  readonly aAppend?: number
  readonly segs?: ReadonlyArray<{
    readonly utf8?: string
    readonly tOffsetMs?: number
  }>
}

/** 解析 JSON 格式的字幕，略過沒有文字的事件與自動產生字幕中用來附加換行的事件。 */
export function parseCaptionBody(body: string): CaptionSegmentData[] {
  const events = guarded(
    () => (JSON.parse(body) as { events?: readonly Json3Event[] }).events ?? [],
    [] as readonly Json3Event[],
  )
  const segments: CaptionSegmentData[] = []
  for (const event of events) {
    if (event.aAppend === 1 || event.segs === undefined) {
      continue
    }
    const text = event.segs.map((seg) => seg.utf8 ?? '').join('')
    if (text.trim() === '') {
      continue
    }
    // 自動產生的字幕每個字帶 tOffsetMs（相對於這個事件開始）；人工字幕沒有（R-01）
    const timed = event.segs.some((seg) => seg.tOffsetMs !== undefined)
    segments.push({
      startMs: event.tStartMs ?? 0,
      durationMs: event.dDurationMs ?? 0,
      text,
      ...(timed
        ? {
            words: event.segs.map((seg) => ({
              text: seg.utf8 ?? '',
              offsetMs: seg.tOffsetMs ?? 0,
            })),
          }
        : {}),
    })
  }
  return segments
}

function report(url: URL, body: string): void {
  const videoId = url.searchParams.get('v')
  const language = url.searchParams.get('lang')
  if (videoId === null || language === null) {
    return
  }
  const kind = url.searchParams.get('kind') ?? undefined
  const translationLanguage = url.searchParams.get('tlang') ?? undefined
  postToContent({
    type: 'captions',
    data: {
      videoId,
      track: { language, kind, translationLanguage },
      segments: parseCaptionBody(body),
    },
  })
}

function timedtextUrl(input: string | URL | Request): URL | undefined {
  const raw =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url
  return guarded(() => {
    const url = new URL(raw, window.location.href)
    return url.pathname === TIMEDTEXT_PATH ? url : undefined
  }, undefined)
}

/** 攔截播放器自己的字幕請求（`fetch` 與 `XMLHttpRequest`），一次取得整份字幕；不自行請求字幕網址。 */
export function interceptCaptionRequests(): void {
  const originalFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const response = await originalFetch(input, init)
    guardedSilently(() => {
      const url = timedtextUrl(input)
      if (url !== undefined) {
        guardedAsync(() =>
          response
            .clone()
            .text()
            .then((body) => report(url, body)),
        )
      }
    })
    return response
  }

  const originalOpen = XMLHttpRequest.prototype.open
  XMLHttpRequest.prototype.open = function (
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) {
    const target = timedtextUrl(url)
    if (target !== undefined) {
      this.addEventListener('load', () =>
        guardedSilently(() => report(target, this.responseText)),
      )
    }
    return (originalOpen as (...args: unknown[]) => void).call(
      this,
      method,
      url,
      ...rest,
    )
  } as typeof XMLHttpRequest.prototype.open
}
