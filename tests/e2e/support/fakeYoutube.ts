import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { BrowserContext, Page, Route } from '@playwright/test'
import { E2E_DIR } from './env'

/** 自動產生字幕中每個字的出現時間：相對於事件開始時間的毫秒數（對應 `segs[].tOffsetMs`，20261218-234241/R-01）。 */
export interface FakeCaptionWord {
  readonly offsetMs: number
  readonly text: string
}

export interface FakeCaptionEvent {
  readonly startMs: number
  readonly durationMs: number
  readonly text: string
  /** 有值時事件的每個字各是一個 `segs` 項目並帶 `tOffsetMs`（自動產生字幕）；沒有時整段只有一個 `segs`（人工字幕）。 */
  readonly words?: readonly FakeCaptionWord[]
}

export interface FakeVideo {
  readonly id: string
  readonly videoId: string
  readonly title: string
  readonly durationMs: number
  readonly audioTrack: {
    id: string
    languageCode: string
    isAutoDubbed: boolean
  }
  readonly captionTracks: readonly {
    languageCode: string
    name: string
    kind?: string
  }[]
  /** 各字幕語言的事件；`asr` 軌的 key 同樣是語言代碼。 */
  readonly captions: Readonly<Record<string, readonly FakeCaptionEvent[]>>
  /** 自動翻譯的字幕，key 為「來源語言>目標語言」。 */
  readonly autoTranslations?: Readonly<
    Record<string, readonly FakeCaptionEvent[]>
  >
}

export interface FakeYoutubeOptions {
  /** 讀到音軌的延後時間；期間 `getAudioTrack()` 回傳 `und`（FR-063）。 */
  audioReadDelayMs: number
  /** 字幕請求的延後回應時間（FR-047）。 */
  captionDelayMs: number
  /** 音軌是否為 YouTube 自動配音，覆寫影片檔的設定。 */
  isAutoDubbed?: boolean
  /** 覆寫影片檔的音軌語言代碼（例如 `ja`）；`und` 表示讀不到。 */
  audioLanguage?: string
  /** 開啟頁面時 YouTube 字幕是否已打開、選擇的語言與是否自動翻譯成另一種語言。 */
  captionsOn: boolean
  captionLanguage?: string
  translationLanguage?: string
}

export function defaultOptions(): FakeYoutubeOptions {
  return { audioReadDelayMs: 0, captionDelayMs: 0, captionsOn: true }
}

const VIDEOS_DIR = join(E2E_DIR, 'fixtures', 'videos')

export function loadVideo(fileName: string): FakeVideo {
  return JSON.parse(
    readFileSync(join(VIDEOS_DIR, `${fileName}.json`), 'utf8'),
  ) as FakeVideo
}

/** 以影片標題（feature 的「影片 "Morning Talk"」）找固定資料。 */
export function loadVideoByTitle(title: string): FakeVideo {
  const fileName = title.trim().toLowerCase().replace(/\s+/g, '-')
  return loadVideo(fileName)
}

/** 靜音的 WAV：讓假頁面的 `video` 元素能真的播放、跳轉，`currentTime` 由瀏覽器推進，不覆寫。 */
function silentWav(durationMs: number): Buffer {
  const sampleRate = 8000
  const samples = Math.ceil((durationMs / 1000) * sampleRate)
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate, 28)
  header.writeUInt16LE(1, 32)
  header.writeUInt16LE(8, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples, 40)
  return Buffer.concat([header, Buffer.alloc(samples, 128)])
}

/** 支援 HTTP Range，讓 `video` 元素能跳轉。 */
async function fulfillMedia(route: Route, media: Buffer): Promise<void> {
  const range = /^bytes=(\d*)-(\d*)$/.exec(
    route.request().headers().range ?? '',
  )
  const common = { 'content-type': 'audio/wav', 'accept-ranges': 'bytes' }
  if (range === null) {
    return route.fulfill({
      status: 200,
      headers: { ...common, 'content-length': String(media.length) },
      body: media,
    })
  }
  const start = range[1] === '' ? 0 : Number(range[1])
  const end =
    range[2] === ''
      ? media.length - 1
      : Math.min(Number(range[2]), media.length - 1)
  const body = media.subarray(start, end + 1)
  return route.fulfill({
    status: 206,
    headers: {
      ...common,
      'content-range': `bytes ${start}-${end}/${media.length}`,
      'content-length': String(body.length),
    },
    body,
  })
}

function captionBody(events: readonly FakeCaptionEvent[]): string {
  return JSON.stringify({
    wireMagic: 'pb3',
    events: events.map((event) => ({
      tStartMs: event.startMs,
      dDurationMs: event.durationMs,
      segs:
        event.words === undefined
          ? [{ utf8: event.text }]
          : event.words.map((word) => ({
              utf8: word.text,
              tOffsetMs: word.offsetMs,
            })),
    })),
  })
}

function pageHtml(video: FakeVideo, options: FakeYoutubeOptions): string {
  const config = JSON.stringify({ video, options }).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${video.title} - YouTube</title></head>
<body>
<style>
  .ytp-chrome-bottom { transition: opacity .1s; }
  .ytp-autohide .ytp-chrome-bottom { opacity: 0; pointer-events: none; }
  .ytp-right-controls { position: absolute; right: 12px; top: 0; height: 48px; display: flex; align-items: center; gap: 4px; }
  .ytp-right-controls .ytp-button { width: 36px; height: 36px; border: 0; background: #444; color: #fff; border-radius: 4px; }
</style>
<div id="masthead" style="height:40px"><input name="search_query" type="text" aria-label="Search"></div>
<div id="movie_player" class="html5-video-player" tabindex="-1" style="position:relative;width:960px;height:540px;background:#000">
  <video class="html5-main-video" src="/fake-media/${video.id}.wav" muted playsinline style="width:100%;height:100%"></video>
  <div class="ytp-caption-window-container" style="position:absolute;left:0;right:0;bottom:60px;min-height:28px;text-align:center;color:#fff;font-size:20px"><span class="ytp-caption-segment"></span></div>
  <div class="ytp-chrome-bottom" style="position:absolute;left:0;right:0;bottom:0;height:48px"><div class="ytp-right-controls"><button class="ytp-subtitles-button ytp-button" aria-label="Subtitles">CC</button><button class="ytp-settings-button ytp-button" aria-label="Settings">S</button><button class="ytp-size-button ytp-button" aria-label="Theater mode">T</button><button class="ytp-fullscreen-button ytp-button" aria-label="Full screen">F</button></div></div>
</div>
<script>
(() => {
  const config = ${config}
  const state = {
    video: config.video,
    options: config.options,
    captionsOn: config.options.captionsOn,
    captionLanguage: config.options.captionLanguage || (config.video.captionTracks[0] || {}).languageCode,
    translationLanguage: config.options.translationLanguage || null,
    audioId: config.options.audioLanguage ? config.options.audioLanguage + '.4' : config.video.audioTrack.id,
    isAutoDubbed: config.options.isAutoDubbed ?? config.video.audioTrack.isAutoDubbed,
    loadedAt: Date.now(),
    events: [],
  }
  const player = document.getElementById('movie_player')
  const media = player.querySelector('video')

  function trackKind(lang) {
    const track = state.video.captionTracks.find((t) => t.languageCode === lang)
    return track && track.kind
  }

  function requestCaptions() {
    if (!state.captionsOn || !state.captionLanguage) return Promise.resolve()
    const params = new URLSearchParams({ v: state.video.videoId, lang: state.captionLanguage, fmt: 'json3' })
    if (trackKind(state.captionLanguage)) params.set('kind', trackKind(state.captionLanguage))
    if (state.translationLanguage) params.set('tlang', state.translationLanguage)
    return fetch('/api/timedtext?' + params.toString())
      .then((r) => r.text())
      .then((text) => {
        try {
          state.events = JSON.parse(text).events || []
        } catch {
          state.events = []
        }
      })
      .catch(() => {})
  }

  // YouTube 原本的字幕：依影片位置顯示目前字幕軌的內容（容器永遠存在，插件開啟時以樣式隱藏它）
  const captionSegment = player.querySelector('.ytp-caption-segment')
  function renderOriginalCaption() {
    const at = media.currentTime * 1000
    const current = state.captionsOn
      ? (state.events || []).find((e) => e.tStartMs <= at && at < e.tStartMs + e.dDurationMs)
      : undefined
    captionSegment.textContent = current ? current.segs.map((seg) => seg.utf8).join('') : ''
  }
  setInterval(renderOriginalCaption, 100)

  // 與真實 YouTube 相同：點擊播放器（影片與字幕區，不含控制列）就切換播放與暫停（20261218-234241/R-03）
  player.addEventListener('click', (event) => {
    if (event.target.closest && event.target.closest('.ytp-chrome-bottom')) return
    if (media.paused) {
      void media.play()
    } else {
      media.pause()
    }
  })

  // 控制列自動隱藏：滑鼠在播放器上移動後，3 秒沒有再移動就隱藏，移動時再出現（20261218-234241/R-05）；
  // 滑鼠從未移到播放器上時不隱藏，讓沒有操作滑鼠的情境不受計時影響
  let hideTimer
  function showControls() {
    player.classList.remove('ytp-autohide')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => player.classList.add('ytp-autohide'), 3000)
  }
  player.addEventListener('mousemove', showControls)

  // 劇院與全螢幕模式：只改變播放器的大小（20261221-205519/NFR-010）
  player.querySelector('.ytp-size-button').addEventListener('click', () => {
    const theater = player.dataset.theater === 'true'
    player.dataset.theater = String(!theater)
    player.style.width = theater ? '960px' : '100vw'
    player.style.height = theater ? '540px' : '600px'
  })
  player.querySelector('.ytp-fullscreen-button').addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void player.requestFullscreen()
  })

  function togglePlayback() {
    if (media.paused) {
      void media.play()
    } else {
      media.pause()
    }
  }

  // YouTube 的鍵盤快捷鍵 k 與 Space：播放中則暫停，暫停中則播放。在 document 的冒泡階段監聽，
  // 插件在捕獲階段呼叫 stopImmediatePropagation() 時收不到（20261221-205519/R-06、R-08）
  document.addEventListener('keydown', (event) => {
    const origin = event.composedPath()[0]
    const closest = (selector) => origin instanceof Element && origin.closest(selector) !== null
    // 在輸入框打字時 YouTube 的快捷鍵都不作用
    if (closest('input, textarea, [contenteditable="true"]')) return
    if (event.key === 'k') {
      togglePlayback()
      return
    }
    if (event.code !== 'Space') return
    // 焦點在 YouTube 自己的按鈕上時同樣只切換播放，不觸發按鈕；其他按鈕保留瀏覽器原本的觸發
    if (!closest('button') || closest('#movie_player .ytp-button')) event.preventDefault()
    togglePlayback()
  })

  // 與真實播放器相同名稱的介面（R-09）；不是公開文件記載的介面，只供插件的頁面環境腳本讀取
  player.getOption = (module, option) => {
    if (module !== 'captions' || option !== 'track') return undefined
    if (!state.captionsOn || !state.captionLanguage) return {}
    const track = { languageCode: state.captionLanguage }
    if (trackKind(state.captionLanguage)) track.kind = trackKind(state.captionLanguage)
    if (state.translationLanguage) track.translationLanguage = { languageCode: state.translationLanguage }
    return track
  }
  player.getAudioTrack = () => {
    if (Date.now() - state.loadedAt < state.options.audioReadDelayMs) return { Xu: { id: 'und' } }
    return { Xu: { id: state.audioId, isAutoDubbed: state.isAutoDubbed } }
  }
  player.getPlayerResponse = () => ({
    captions: {
      playerCaptionsTracklistRenderer: {
        captionTracks: state.video.captionTracks.map((t) => ({
          languageCode: t.languageCode,
          kind: t.kind,
          name: { simpleText: t.name },
        })),
      },
    },
  })

  // 測試控制：由 Playwright 以 page.evaluate 呼叫
  window.__fakeYoutube = {
    state,
    setCaptions(on, language, translationLanguage) {
      state.captionsOn = on
      if (!on) state.events = []
      if (language !== undefined) state.captionLanguage = language
      state.translationLanguage = translationLanguage || null
      return requestCaptions()
    },
    setAudioTrack(languageCode, isAutoDubbed) {
      state.audioId = languageCode + '.4'
      state.isAutoDubbed = !!isAutoDubbed
    },
    setControlsHidden(hidden) {
      clearTimeout(hideTimer)
      player.classList.toggle('ytp-autohide', hidden)
      if (!hidden) hideTimer = setTimeout(() => player.classList.add('ytp-autohide'), 3000)
    },
    setAdShowing(showing) {
      player.classList.toggle('ad-showing', showing)
    },
    navigate(path, video, options) {
      history.pushState({}, '', path)
      state.video = video
      state.options = options
      state.captionsOn = options.captionsOn
      state.captionLanguage = options.captionLanguage || (video.captionTracks[0] || {}).languageCode
      state.translationLanguage = options.translationLanguage || null
      state.audioId = options.audioLanguage ? options.audioLanguage + '.4' : video.audioTrack.id
      state.isAutoDubbed = options.isAutoDubbed ?? video.audioTrack.isAutoDubbed
      state.loadedAt = Date.now()
      media.src = '/fake-media/' + video.id + '.wav'
      document.title = video.title + ' - YouTube'
      document.dispatchEvent(new Event('yt-navigate-finish'))
      return requestCaptions()
    },
  }

  // 真實的 YouTube 在播放器啟動後才請求字幕；插件的頁面環境腳本就緒（設定 data-linguaflow-page）後才請求第一份字幕，
  // 避免插件還沒攔截就錯過；沒有插件時最多等 3 秒
  const pluginWaitStart = Date.now()
  ;(function requestWhenPluginReady() {
    if (document.documentElement.hasAttribute('data-linguaflow-page') || Date.now() - pluginWaitStart > 3000) {
      requestCaptions()
    } else {
      setTimeout(requestWhenPluginReady, 20)
    }
  })()
})()
</script>
</body></html>`
}

/**
 * 假的 YouTube 頁面（R-09、R-17）：以 Playwright 路由攔截 `https://www.youtube.com/watch?v=*`，
 * 提供有 `video` 元素、字幕軌、音軌與字幕請求回應的固定頁面。不覆寫 `video.currentTime`：
 * 媒體是靜音的 WAV，位置由瀏覽器依實際播放與跳轉推進。
 */
export class FakeYoutube {
  readonly options: FakeYoutubeOptions = defaultOptions()
  private readonly videos = new Map<string, FakeVideo>()
  private currentVideo: FakeVideo | undefined
  private installed = false

  /** 新增可開啟的影片；第一次呼叫時一併註冊路由。 */
  async install(
    context: BrowserContext,
    videos: readonly FakeVideo[],
  ): Promise<void> {
    for (const video of videos) {
      this.videos.set(video.videoId, video)
    }
    if (this.installed) {
      return
    }
    this.installed = true
    await context.route('https://www.youtube.com/**', (route) =>
      this.handle(route),
    )
  }

  async open(page: Page, video: FakeVideo): Promise<void> {
    this.videos.set(video.videoId, video)
    await page.goto(`https://www.youtube.com/watch?v=${video.videoId}`)
  }

  /** 以 YouTube 的單頁方式換影片（觸發 `yt-navigate-finish`，不重新載入頁面）。 */
  async navigate(page: Page, video: FakeVideo): Promise<void> {
    this.videos.set(video.videoId, video)
    await page.evaluate(
      ([path, nextVideo, options]) => {
        const api = (
          window as unknown as {
            __fakeYoutube: { navigate(...args: unknown[]): Promise<void> }
          }
        ).__fakeYoutube
        return api.navigate(path, nextVideo, options)
      },
      [`/watch?v=${video.videoId}`, video, this.options] as const,
    )
  }

  setCaptions(
    page: Page,
    on: boolean,
    language?: string,
    translationLanguage?: string,
  ): Promise<void> {
    return page.evaluate(
      ([isOn, lang, tlang]) => {
        const api = (
          window as unknown as {
            __fakeYoutube: { setCaptions(...args: unknown[]): Promise<void> }
          }
        ).__fakeYoutube
        return api.setCaptions(isOn, lang, tlang)
      },
      [on, language, translationLanguage] as const,
    )
  }

  setAudioTrack(
    page: Page,
    languageCode: string,
    isAutoDubbed: boolean,
  ): Promise<void> {
    return page.evaluate(
      ([code, dubbed]) => {
        ;(
          window as unknown as {
            __fakeYoutube: { setAudioTrack(...args: unknown[]): void }
          }
        ).__fakeYoutube.setAudioTrack(code, dubbed)
      },
      [languageCode, isAutoDubbed] as const,
    )
  }

  /** 立即隱藏或顯示控制列（YouTube 的自動隱藏）；顯示後 3 秒沒有滑鼠移動又會隱藏。 */
  setControlsHidden(page: Page, hidden: boolean): Promise<void> {
    return page.evaluate((value) => {
      ;(
        window as unknown as {
          __fakeYoutube: { setControlsHidden(v: boolean): void }
        }
      ).__fakeYoutube.setControlsHidden(value)
    }, hidden)
  }

  setAdShowing(page: Page, showing: boolean): Promise<void> {
    return page.evaluate((value) => {
      ;(
        window as unknown as {
          __fakeYoutube: { setAdShowing(v: boolean): void }
        }
      ).__fakeYoutube.setAdShowing(value)
    }, showing)
  }

  private async handle(route: Route): Promise<void> {
    const url = new URL(route.request().url())
    if (url.pathname === '/watch') {
      const video = this.videos.get(url.searchParams.get('v') ?? '')
      if (video === undefined) {
        return route.fulfill({ status: 404, body: 'unknown video' })
      }
      this.currentVideo = video
      return route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: pageHtml(video, this.options),
      })
    }
    if (url.pathname.startsWith('/fake-media/')) {
      const video =
        this.videos.get(
          url.pathname
            .split('/')
            .pop()
            ?.replace(/\.wav$/, '') ?? '',
        ) ?? this.currentVideo
      return fulfillMedia(route, silentWav(video?.durationMs ?? 20000))
    }
    if (url.pathname === '/api/timedtext') {
      const video =
        this.videos.get(url.searchParams.get('v') ?? '') ?? this.currentVideo
      const language = url.searchParams.get('lang') ?? ''
      const translation = url.searchParams.get('tlang')
      const events =
        (translation === null
          ? video?.captions[language]
          : video?.autoTranslations?.[`${language}>${translation}`]) ?? []
      if (this.options.captionDelayMs > 0) {
        await new Promise((resolve) =>
          setTimeout(resolve, this.options.captionDelayMs),
        )
      }
      return route.fulfill({
        contentType: 'application/json',
        body: captionBody(events),
      })
    }
    return route.fulfill({ status: 204, body: '' })
  }
}
