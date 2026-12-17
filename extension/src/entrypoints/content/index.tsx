import { createClock, createMediaSampler, reportFlushing } from '#platform'
import { createTranslator } from '#translator'
import { createRoot } from 'react-dom/client'
import {
  BackgroundAiExplainer,
  BackgroundDictionaryLookup,
  BackgroundTokenizer,
  BackgroundVocabularyService,
} from '../../adapter/messaging/backgroundService'
import { BackgroundStudyTimeService } from '../../adapter/messaging/backgroundStudyTime'
import { BackgroundSettingsSync } from '../../adapter/messaging/backgroundSync'
import { PageBridge } from '../../adapter/messaging/bridge'
import { ChromeStudyTimeOutbox } from '../../adapter/storage/pendingStore'
import { ChromeSwitchStore } from '../../adapter/storage/switchStore'
import { VideoPlayer } from '../../adapter/youtube/videoPlayer'
import { StudyTimeFlusher } from '../../application/flushStudyTime'
import { StudyTimeTracker } from '../../application/trackStudyTime'
import { SubtitleSession } from '../../application/translateSubtitles'
import { App } from '../../ui/App'
import '../../ui/styles/tokens.css'
import '../../ui/styles/overlay.css'

const PLAYER_SELECTOR = '#movie_player'
const VIDEO_SELECTOR = 'video.html5-main-video'

function isWatchPage(): boolean {
  return location.pathname === '/watch'
}

// 內容腳本：在 YouTube 影片頁的播放器容器內建立 open 模式的 Shadow DOM，顯示開關與雙語字幕（R-08、UI 共用約定）
export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  runAt: 'document_start',
  cssInjectionMode: 'ui',
  async main(ctx) {
    // 先接好頁面環境腳本的訊息，再注入腳本
    const clock = createClock()
    const source = new PageBridge()
    const session = new SubtitleSession({
      source,
      player: new VideoPlayer(),
      clock,
      translator: createTranslator(),
      switchStore: new ChromeSwitchStore(),
      settingsSync: new BackgroundSettingsSync(),
      dictionary: new BackgroundDictionaryLookup(),
      aiExplainer: new BackgroundAiExplainer(),
      tokenizer: new BackgroundTokenizer(),
      vocabulary: new BackgroundVocabularyService(),
    })
    void session.start()

    // 學習時間：每秒取樣、定時暫存與補送（R-13）；換影片時放掉累計的基準
    const outbox = new ChromeStudyTimeOutbox()
    const tracker = new StudyTimeTracker({
      clock,
      sampler: createMediaSampler(() =>
        document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR),
      ),
      outbox,
      flusher: new StudyTimeFlusher(
        outbox,
        new BackgroundStudyTimeService(),
        reportFlushing,
      ),
      conditions: () => session.timingConditions(),
      newId: () => crypto.randomUUID(),
    })
    tracker.start()
    source.onNavigate(() => tracker.reset())

    try {
      await injectScript('/page.js', { keepInDom: true })
    } catch {
      // 讀取播放器失敗時只停用插件，不影響 YouTube（NFR-009）
      return
    }

    let ui:
      | Awaited<
          ReturnType<typeof createShadowRootUi<ReturnType<typeof createRoot>>>
        >
      | undefined

    const mountWhenWatching = async () => {
      try {
        if (!isWatchPage()) {
          ui?.remove()
          ui = undefined
          return
        }
        if (ui) return
        ui = await createShadowRootUi(ctx, {
          name: 'linguaflow-root',
          mode: 'open',
          position: 'inline',
          anchor: PLAYER_SELECTOR,
          append: 'last',
          // host 的定位與疊放順序寫在 overlay.css 的 :host（inline style 會被 WXT 的重置蓋掉）
          onMount: (container) => {
            const root = createRoot(container)
            root.render(<App session={session} />)
            return root
          },
          onRemove: (root) => root?.unmount(),
        })
        ui.autoMount()
      } catch {
        ui = undefined
      }
    }

    ctx.addEventListener(document, 'yt-navigate-finish', () => {
      void mountWhenWatching()
    })
    if (document.readyState === 'loading') {
      ctx.addEventListener(document, 'DOMContentLoaded', () => {
        void mountWhenWatching()
      })
    } else {
      void mountWhenWatching()
    }
  },
})
