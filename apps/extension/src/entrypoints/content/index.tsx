import { createClock, createMediaSampler, reportFlushing } from '#platform'
import { createTranslator } from '#translator'
import { createRoot } from 'react-dom/client'
import {
  BackgroundAiExplainer,
  BackgroundDictionaryLookup,
  BackgroundTokenizer,
  BackgroundVocabularyService,
} from '../../adapter/messaging/backgroundService'
import {
  BackgroundStudyTimeStore,
  BackgroundTabCoordinator,
} from '../../adapter/messaging/backgroundStudyTime'
import { PageCaptionFeed } from '../../adapter/messaging/PageCaptionFeed'
import { BackgroundSettingsSync } from '../../adapter/messaging/backgroundSync'
import { PageBridge } from '../../adapter/messaging/bridge'
import { ChromeStudyTimeOutbox } from '../../adapter/storage/pendingStore'
import { ChromeDisplaySettingsStore } from '../../adapter/storage/displaySettingsStore'
import { ChromeSwitchStore } from '../../adapter/storage/switchStore'
import {
  mountControlBar,
  type ControlBarMount,
} from '../../adapter/youtube/controlBar'
import { YouTube } from '../../adapter/youtube/YouTube'
import { BilingualSubtitle } from '../../application/BilingualSubtitle'
import { StudyTimer } from '../../application/StudyTimer'
import { UnsentStudyTime } from '../../application/UnsentStudyTime'
import { App } from '../../ui/App'
import { ControlBar } from '../../ui/ControlBar'
import { PluginUi } from '../../ui/PluginUi'
import { registerFonts } from '../../ui/fonts'
import '../../ui/styles/tokens.css'
import '../../ui/styles/overlay.css'
import controlsCss from '../../ui/styles/controls.css?inline'
import tokensCss from '../../ui/styles/tokens.css?inline'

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
    // 字型註冊在頁面的 document.fonts，不阻擋字幕與計時（20261218-234241/R-07）
    void registerFonts()
    // 先接好頁面環境腳本的訊息，再注入腳本
    const clock = createClock()
    const source = new PageBridge()
    const pluginUi = new PluginUi()
    const youtube = new YouTube()
    const vocabularyService = new BackgroundVocabularyService()
    const session = new BilingualSubtitle({
      screen: pluginUi,
      source,
      player: youtube,
      clock,
      translator: createTranslator(),
      switchStore: new ChromeSwitchStore(),
      displaySettings: new ChromeDisplaySettingsStore(),
      settingsSync: new BackgroundSettingsSync(),
      dictionary: new BackgroundDictionaryLookup(),
      aiExplainer: new BackgroundAiExplainer(),
      tokenizer: new BackgroundTokenizer(),
      vocabulary: vocabularyService,
      vocabularyElsewhere: vocabularyService,
    })
    void session.start()

    // 學習時間：每秒取樣、定時暫存與補送（R-13）；換影片時放掉累計的基準
    const outbox = new ChromeStudyTimeOutbox()
    const unsent = new UnsentStudyTime(
      outbox,
      new BackgroundStudyTimeStore(),
      reportFlushing,
    )
    const tracker = new StudyTimer({
      clock,
      sampler: createMediaSampler(() =>
        document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR),
      ),
      sink: unsent,
      unsent,
      newId: () => crypto.randomUUID(),
      ...session.timingState(),
      playback: youtube,
      captions: new PageCaptionFeed(source),
      tabs: new BackgroundTabCoordinator(),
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

    // 開關與設定按鈕在播放器控制列（20261218-234241/R-05）；在自己的 Shadow DOM 內，:root 的設計記號改寫成 :host
    let controlBar: ControlBarMount | undefined
    const mountControlBarWhenWatching = () => {
      if (!isWatchPage()) {
        controlBar?.remove()
        controlBar = undefined
        return
      }
      if (controlBar) return
      controlBar = mountControlBar({
        css: tokensCss.replace(/:root/g, ':host') + controlsCss,
        render: (container) => {
          const root = createRoot(container)
          root.render(<ControlBar session={session} ui={pluginUi} />)
          return () => root.unmount()
        },
      })
      pluginUi.showSettingsButton()
    }

    const mountWhenWatching = async () => {
      mountControlBarWhenWatching()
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
            root.render(<App session={session} ui={pluginUi} />)
            // 點選與拖曳在插件字幕與面板上不能讓 YouTube 切換播放
            for (const type of ['mousedown', 'mouseup', 'click', 'dblclick']) {
              ui?.shadowHost.addEventListener(type, (event) =>
                event.stopPropagation(),
              )
            }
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
