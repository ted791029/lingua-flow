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
  /** 360 度影片：播放器提供 `getSphericalProperties()`，按 A、S、D 會轉動視角（20261223-190509/R-01）。 */
  readonly spherical?: boolean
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
  /** 只給測試讀：沒有句末標點或含換人說話符號的字幕軌，明寫依序的字幕句。假頁面不使用。 */
  readonly sentences?: Readonly<Record<string, readonly string[]>>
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
  /**
   * 模擬真實 YouTube 有時字幕回應比 `yt-navigate-finish` 早到：首次載入與換影片都先取得字幕，之後才觸發換頁通知。
   * 預設 false（首次載入不觸發換頁通知，換影片時先通知再請求字幕）。
   */
  captionsBeforeNavigate?: boolean
  /** 音軌是否為 YouTube 自動配音，覆寫影片檔的設定。 */
  isAutoDubbed?: boolean
  /** 覆寫影片檔的音軌語言代碼（例如 `ja`）；`und` 表示讀不到。 */
  audioLanguage?: string
  /** 開啟頁面時 YouTube 字幕是否已打開、選擇的語言與是否自動翻譯成另一種語言。 */
  captionsOn: boolean
  captionLanguage?: string
  translationLanguage?: string
}

/** `video.volume` 相對於播放器音量的比例：模擬 YouTube 的響度標準化（20261223-190509/R-03）。 */
const LOUDNESS_NORMALIZATION = 0.5

export function defaultOptions(): FakeYoutubeOptions {
  return {
    audioReadDelayMs: 0,
    captionDelayMs: 0,
    captionsBeforeNavigate: false,
    captionsOn: true,
  }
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

/** 假頁面聲音的兩個固定音（Hz）：模糊只濾掉高的那一個（20261225-154448/R-05）。 */
const TONE_FREQUENCIES = [200, 3000] as const
/** 每個固定音的振幅（8 位元 PCM 的刻度，中點 128），兩者相同，疊加後不破音。 */
const TONE_AMPLITUDE = 32
const SAMPLE_RATE = 8000
/** 兩個固定音同時回到起點的取樣數（200 Hz 的一個週期），重複這一段就能填滿任意長度。 */
const TONE_PERIOD = SAMPLE_RATE / TONE_FREQUENCIES[0]

const TONES = Buffer.from(
  Array.from({ length: TONE_PERIOD }, (_, index) =>
    Math.round(
      TONE_FREQUENCIES.reduce(
        (value, frequency) =>
          value +
          TONE_AMPLITUDE *
            Math.sin((2 * Math.PI * frequency * index) / SAMPLE_RATE),
        128,
      ),
    ),
  ),
)

/** 含兩個固定音的 WAV：讓假頁面的 `video` 元素能真的播放、跳轉，`currentTime` 由瀏覽器推進，不覆寫。 */
function toneWav(durationMs: number): Buffer {
  const samples = Math.ceil((durationMs / 1000) * SAMPLE_RATE)
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(SAMPLE_RATE, 24)
  header.writeUInt32LE(SAMPLE_RATE, 28)
  header.writeUInt16LE(1, 32)
  header.writeUInt16LE(8, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples, 40)
  return Buffer.concat([header, Buffer.alloc(samples, TONES)])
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
<div id="masthead" style="height:40px"><input name="search_query" type="text" autocomplete="off" aria-label="Search"></div>
<div id="movie_player" class="html5-video-player" tabindex="-1" style="position:relative;width:960px;height:540px;background:#000">
  <video class="html5-main-video" src="/fake-media/${video.id}.wav" playsinline style="width:100%;height:100%"></video>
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
    navigationsFinished: 0,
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

  function finishNavigation() {
    document.dispatchEvent(new Event('yt-navigate-finish'))
    state.navigationsFinished += 1
  }
  // 字幕回應比換頁通知早到：字幕請求完成後再等 50 毫秒讓插件收到
  function requestCaptionsThenFinishNavigation() {
    return requestCaptions()
      .then(() => new Promise((resolve) => setTimeout(resolve, 50)))
      .then(finishNavigation)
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

  // video.volume 是響度標準化後的值，不等於播放器的音量；video.muted 跟著播放器的靜音，
  // 但瀏覽器不准自動出聲、還在等使用者操作時一律靜音（20261225-154448/R-05）
  let volume = 100
  let muted = false
  let awaitingGesture = false
  function applyMuted() {
    media.muted = muted || awaitingGesture
  }
  function applyVolume() {
    media.volume = (volume / 100) * ${LOUDNESS_NORMALIZATION}
    applyMuted()
    media.dispatchEvent(new Event('volumechange'))
  }
  player.getVolume = () => volume
  player.isMuted = () => muted
  player.setVolume = (value) => {
    volume = Math.min(100, Math.max(0, Math.round(value)))
    applyVolume()
  }
  player.mute = () => {
    muted = true
    applyVolume()
  }
  player.unMute = () => {
    muted = false
    applyVolume()
  }

  // 有聲音的播放被瀏覽器拒絕時先靜音播放，使用者第一次點擊頁面或按鍵後才取消靜音
  const nativePlay = media.play.bind(media)
  media.play = () =>
    nativePlay().catch((error) => {
      if (error.name !== 'NotAllowedError' || navigator.userActivation.hasBeenActive) throw error
      awaitingGesture = true
      applyMuted()
      return nativePlay()
    })
  function endAwaitingGesture() {
    // Escape 之類的按鍵不算操作頁面，這時取消靜音會讓瀏覽器暫停影片
    if (!awaitingGesture || !navigator.userActivation.hasBeenActive) return
    awaitingGesture = false
    applyMuted()
  }
  // 事件由 listenForGestures() 轉來：這裡直接在 window 監聽會晚於插件，插件攔下自己的按鍵後就收不到
  window.__endAwaitingGesture = endAwaitingGesture

  // 緩衝：位置停住但不是暫停（以播放速度 0 停住，結束時恢復原本的速度）
  let rateBeforeBuffering = null
  function startBuffering() {
    if (rateBeforeBuffering !== null) return
    rateBeforeBuffering = media.playbackRate
    media.playbackRate = 0
    media.dispatchEvent(new Event('waiting'))
  }
  function endBuffering() {
    if (rateBeforeBuffering === null) return
    media.playbackRate = rateBeforeBuffering
    rateBeforeBuffering = null
    media.dispatchEvent(new Event('playing'))
  }

  // 360 度影片：焦點不在輸入框時，A、D 轉動水平視角，S 轉動垂直視角
  const view = { yaw: 0, pitch: 0, roll: 0, fov: 100 }
  const receivedKeys = { a: 0, s: 0, d: 0 }
  function applyVideo() {
    endBuffering()
    volume = 100
    muted = false
    applyVolume()
    view.yaw = 0
    view.pitch = 0
    if (state.video.spherical) player.getSphericalProperties = () => ({ ...view })
    else delete player.getSphericalProperties
  }
  applyVideo()

  function isTyping(target) {
    return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || !!(target && target.isContentEditable)
  }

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

  // 記下收到的 A、S、D；360 度影片在焦點不在輸入框時轉動視角（20261223-190509/R-01）
  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase()
    if (!Object.hasOwn(receivedKeys, key)) return
    receivedKeys[key] += 1
    if (state.video.spherical && !isTyping(event.composedPath()[0])) {
      if (key === 'a') view.yaw -= 10
      if (key === 'd') view.yaw += 10
      if (key === 's') view.pitch -= 10
    }
  })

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
  // 回傳的層級照真實播放器：最外層的 id 是串流編號，語言在內層的 id
  player.getAudioTrack = () => {
    const id = '251;ChEKBWFjb250EghvcmlnaW5hbAoICgNkcmM'
    if (Date.now() - state.loadedAt < state.options.audioReadDelayMs) return { id, Xu: { id: 'und' } }
    return { id, Xu: { id: state.audioId, isAutoDubbed: state.isAutoDubbed } }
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
    receivedKeys,
    startBuffering,
    endBuffering,
    isBuffering: () => rateBeforeBuffering !== null,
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
      applyVideo()
      document.title = video.title + ' - YouTube'
      if (options.captionsBeforeNavigate) return requestCaptionsThenFinishNavigation()
      finishNavigation()
      return requestCaptions()
    },
  }

  // 真實的 YouTube 在播放器啟動後才請求字幕；插件的頁面環境腳本就緒（設定 data-linguaflow-page）後才請求第一份字幕，
  // 避免插件還沒攔截就錯過；沒有插件時最多等 3 秒
  const pluginWaitStart = Date.now()
  ;(function requestWhenPluginReady() {
    if (document.documentElement.hasAttribute('data-linguaflow-page') || Date.now() - pluginWaitStart > 3000) {
      if (state.options.captionsBeforeNavigate) requestCaptionsThenFinishNavigation()
      else requestCaptions()
    } else {
      setTimeout(requestWhenPluginReady, 20)
    }
  })()
})()
</script>
</body></html>`
}

/**
 * 在任何插件之前於 `window` 註冊點擊與按鍵的監聽（`addInitScript` 早於內容腳本的 `document_start`），
 * 轉給假頁面取消靜音：插件攔下自己的按鍵後，之後註冊的監聽收不到（20261225-154448/R-05）。
 */
function listenForGestures(): void {
  const forward = () =>
    (
      window as unknown as { __endAwaitingGesture?: () => void }
    ).__endAwaitingGesture?.()
  window.addEventListener('pointerdown', forward, true)
  window.addEventListener('keydown', forward, true)
}

/**
 * 假的 YouTube 頁面（R-09、R-17）：以 Playwright 路由攔截 `https://www.youtube.com/watch?v=*`，
 * 提供有 `video` 元素、字幕軌、音軌與字幕請求回應的固定頁面。不覆寫 `video.currentTime`：
 * 媒體是含兩個固定音的 WAV，位置由瀏覽器依實際播放與跳轉推進。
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
    await context.addInitScript(listenForGestures)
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
      return fulfillMedia(route, toneWav(video?.durationMs ?? 20000))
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
