import {
  createClock,
  createMediaSampler,
  createMicrophone,
  createSpeechRecognizer,
  reportFlushing,
  scheduleResend,
} from '#platform'
import { createTranslator } from '#translator'
import { createRoot } from 'react-dom/client'
import { InterfaceTextKeeper, Settings, type ShadowingStatus } from 'core'
import {
  BackgroundAiExplainer,
  BackgroundDictionaryLookup,
  BackgroundTokenizer,
  BackgroundVocabularyService,
} from '../../adapter/messaging/backgroundService'
import { BackgroundAnswerComparer } from '../../adapter/messaging/backgroundComparison'
import { BackgroundShadowingSink } from '../../adapter/messaging/backgroundShadowing'
import {
  BackgroundStudyTimeSink,
  BackgroundTabCoordinator,
} from '../../adapter/messaging/backgroundStudyTime'
import { FlushTracker } from '../../adapter/messaging/flushTracker'
import { BrowserNoiseOutput } from '../../adapter/noise/BrowserNoiseOutput'
import { PageCaptionFeed } from '../../adapter/messaging/PageCaptionFeed'
import { BackgroundInterfaceTextSource } from '../../adapter/messaging/backgroundInterfaceTexts'
import { BackgroundSettingsSync } from '../../adapter/messaging/backgroundSync'
import { PageBridge } from '../../adapter/messaging/bridge'
import { ChromeDisplaySettingsStore } from '../../adapter/storage/displaySettingsStore'
import { ChromeSwitchStore } from '../../adapter/storage/switchStore'
import {
  mountControlBar,
  type ControlBarMount,
} from '../../adapter/youtube/controlBar'
import { registerPluginKeys } from '../../adapter/youtube/pluginKeys'
import { YouTube } from '../../adapter/youtube/YouTube'
import { BackgroundNoise } from '../../application/BackgroundNoise'
import { BilingualSubtitle } from '../../application/BilingualSubtitle'
import { HoverPause } from '../../application/HoverPause'
import { QuickSwitch } from '../../application/QuickSwitch'
import { Shadowing } from '../../application/Shadowing'
import { StudyTimer } from '../../application/StudyTimer'
import { SyncedVocabulary } from '../../application/SyncedVocabulary'
import { VocabularyMarker } from '../../application/VocabularyMarker'
import { PluginDisplaySettings } from '../../domain/PluginDisplaySettings'
import { PluginSwitch } from '../../domain/PluginSwitch'
import { ShadowingCounter } from '../../domain/ShadowingCounter'
import { App } from '../../ui/App'
import { ControlBar } from '../../ui/ControlBar'
import { InterfaceTextProvider } from '../../ui/interfaceTexts'
import type { KeyMode } from '../../ui/KeyMode'
import { PluginUi } from '../../ui/PluginUi'
import { QuickSwitchKeyMode } from '../../ui/QuickSwitchKeyMode'
import { ShadowingKeyMode } from '../../ui/ShadowingKeyMode'
import { registerFonts } from '../../ui/fonts'
import '../../ui/styles/tokens.css'
import '../../ui/styles/languages.css'
import '../../ui/styles/overlay.css'
import controlsCss from '../../ui/styles/controls.css?inline'
import languagesCss from '../../ui/styles/languages.css?inline'
import tokensCss from '../../ui/styles/tokens.css?inline'

const PLAYER_SELECTOR = '#movie_player'
const VIDEO_SELECTOR = 'video.html5-main-video'
/** 分頁在背景時畫面不更新，另外定時推進跟讀（毫秒）。 */
const SHADOWING_TICK_MS = 250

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
    const interfaceTexts = new InterfaceTextKeeper(
      new BackgroundInterfaceTextSource(),
    )
    const pluginUi = new PluginUi(clock, interfaceTexts)
    const youtube = new YouTube()
    // 先於其他用例接收字幕與播放器狀態，其他用例收到通知時讀到的才是新的內容
    const captions = new PageCaptionFeed(source)
    const vocabularyService = new BackgroundVocabularyService()
    const settingsSync = new BackgroundSettingsSync()
    const switchStore = new ChromeSwitchStore()
    const displaySettingsStore = new ChromeDisplaySettingsStore()
    const pluginSwitch = new PluginSwitch(switchStore)
    const displaySettings = new PluginDisplaySettings(
      true,
      displaySettingsStore,
    )
    const preference = new Settings()
    const markedWords = new SyncedVocabulary()
    // 跟讀需要雙語字幕，雙語字幕也要知道跟讀是否作用中：跟讀建立之前一律視為沒有作用
    let shadowing: Shadowing | null = null
    const shadowingStatus: ShadowingStatus = {
      isActive: () => shadowing?.isActive() === true,
    }
    const hover = new HoverPause(youtube, pluginSwitch, shadowingStatus)
    const marker = new VocabularyMarker(
      pluginSwitch,
      preference,
      markedWords,
      pluginUi,
      shadowingStatus,
    )
    const session = new BilingualSubtitle({
      screen: pluginUi,
      source,
      captions,
      playback: youtube,
      serviceStatus: settingsSync,
      clock,
      translator: createTranslator(),
      switchStore,
      displaySettingsStore,
      pluginSwitch,
      displaySettings,
      preference,
      markedWords,
      marker,
      hover,
      shadowing: shadowingStatus,
      settingsSync,
      dictionary: new BackgroundDictionaryLookup(),
      aiExplainer: new BackgroundAiExplainer(),
      tokenizer: new BackgroundTokenizer(),
      vocabularyService,
      vocabularyElsewhere: vocabularyService,
    })
    // 背景服務暫存與補送學習時間、跟讀紀錄
    const flush = new FlushTracker(reportFlushing)
    const practice = new Shadowing({
      screen: pluginUi,
      subtitles: session,
      playback: youtube,
      pluginSwitch,
      captions,
      preference,
      displaySettings,
      explanation: session.explanation,
      clock,
      microphone: createMicrophone(),
      recognizer: createSpeechRecognizer(),
      comparer: new BackgroundAnswerComparer(),
      counter: new ShadowingCounter(
        () => clock.now(),
        () => crypto.randomUUID(),
        new BackgroundShadowingSink(flush),
      ),
    })
    shadowing = practice
    const quickSwitch = new QuickSwitch({
      playback: youtube,
      screen: pluginUi,
      captions,
      pluginSwitch,
      settings: displaySettings,
      explanationPanel: {
        isOpen: () => session.explanation.isOpen(),
        close: () => pluginUi.closePanelForSwitch(),
      },
      hoverPause: hover,
      isPointerOnSubtitle: () => pluginUi.isPointerOnSubtitle(),
    })
    session.useQuickSwitch(quickSwitch)
    // 跟讀一開始是關閉的，由快速切換的模式開始；跟讀開啟或關閉時互相更換
    const quickSwitchKeys: KeyMode = new QuickSwitchKeyMode(
      quickSwitch,
      () => shadowingKeys,
    )
    const shadowingKeys: KeyMode = new ShadowingKeyMode(
      practice,
      pluginUi,
      () => quickSwitchKeys,
    )
    pluginUi.connect(
      {
        subtitle: session,
        shadowing: practice,
        quickSwitch,
        pluginSwitch,
        displaySettings,
        preference,
        hover,
        explanation: session.explanation,
        collector: session.collector,
        addArea: session.addArea,
        marker,
      },
      quickSwitchKeys,
    )
    // 早於 YouTube 自己的監聽註冊，才攔得到按鍵（20261221-205519/R-06、20261223-190509/R-01）
    registerPluginKeys(pluginUi, () => pluginUi.userActed())
    youtube.onPlay(() => practice.userPlayed())
    youtube.onSeek((position) => practice.userSeeked(position))
    youtube.onEnded(() => practice.videoEnded())
    youtube.onProgress(() => practice.tick())
    // 使用條件在跟讀關閉時也要跟著更新按鈕，所以一直推進
    const advance = () => {
      practice.tick()
      requestAnimationFrame(advance)
    }
    requestAnimationFrame(advance)
    window.setInterval(() => practice.tick(), SHADOWING_TICK_MS)

    // 背景噪音：影片、音量、開關或設定改變時重新判斷（20261223-190509/R-03）
    const noise = new BackgroundNoise({
      pluginSwitch,
      settings: displaySettings,
      playback: youtube,
      videoVolume: youtube,
      screen: pluginUi,
      output: new BrowserNoiseOutput(() => pluginUi.refreshNoise()),
    })
    pluginUi.useBackgroundNoise(noise)
    session.onNoiseConditionsChange(() => pluginUi.refreshNoise())
    youtube.watchPlayback(() => pluginUi.refreshNoise())
    source.onPlayerState((state) => {
      youtube.receiveVolume(state)
      pluginUi.refreshNoise()
    })
    for (const type of ['pointerdown', 'keydown']) {
      document.addEventListener(type, () => pluginUi.allowNoise(), true)
    }

    void session.start()

    // 介面文字和設定、單字庫在相同的時機取得，但分開進行，字幕不等它（20261225-153802/R-04）
    void pluginUi.refreshInterfaceTexts()
    source.onNavigate(() => void pluginUi.refreshInterfaceTexts())

    // 換影片或開始播放廣告時收起快速切換的提示
    source.onNavigate(() => pluginUi.clearSwitchHint())
    source.onPlayerState((state) => {
      if (state.adShowing) {
        pluginUi.clearSwitchHint()
      }
    })

    // 學習時間：每秒取樣、定時暫存（R-13）；換影片時放掉累計的基準
    scheduleResend(clock, () => void flush.resend())
    const tracker = new StudyTimer({
      clock,
      sampler: createMediaSampler(() =>
        document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR),
      ),
      sink: new BackgroundStudyTimeSink(flush),
      unsent: flush,
      newId: () => crypto.randomUUID(),
      pluginSwitch,
      preference,
      playback: youtube,
      captions,
      tabs: new BackgroundTabCoordinator(),
    })
    tracker.start()
    source.onNavigate(() => {
      tracker.reset()
      practice.videoChanged()
    })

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
        css: tokensCss.replace(/:root/g, ':host') + languagesCss + controlsCss,
        render: (container) => {
          const root = createRoot(container)
          root.render(
            <InterfaceTextProvider value={interfaceTexts}>
              <ControlBar ui={pluginUi} />
            </InterfaceTextProvider>,
          )
          return () => root.unmount()
        },
      })
      pluginUi.showSettingsButton()
    }

    // 建立中又收到換頁時不能再建立一份，否則畫面上會有兩組插件畫面
    let mounting = false
    const mountWhenWatching = async () => {
      mountControlBarWhenWatching()
      try {
        if (!isWatchPage()) {
          ui?.remove()
          ui = undefined
          return
        }
        if (ui || mounting) return
        mounting = true
        ui = await createShadowRootUi(ctx, {
          name: 'linguaflow-root',
          mode: 'open',
          position: 'inline',
          anchor: PLAYER_SELECTOR,
          append: 'last',
          // host 的定位與疊放順序寫在 overlay.css 的 :host（inline style 會被 WXT 的重置蓋掉）
          onMount: (container) => {
            const root = createRoot(container)
            root.render(
              <InterfaceTextProvider value={interfaceTexts}>
                <App ui={pluginUi} />
              </InterfaceTextProvider>,
            )
            // 點選與拖曳在插件字幕與面板上不能讓 YouTube 切換播放
            for (const type of ['mousedown', 'mouseup', 'click', 'dblclick']) {
              ui?.shadowHost.addEventListener(type, (event) =>
                event.stopPropagation(),
              )
            }
            return root
          },
          onRemove: (root) => root?.unmount(),
        }).finally(() => {
          mounting = false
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
