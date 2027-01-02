import {
  createClock,
  createMediaSampler,
  createMicrophone,
  createSpeechRecognizer,
  createSpeechSynthesizer,
  prepareVideoSoundOutput,
  reportFlushing,
  scheduleResend,
} from '#platform'
import { createTranslator } from '#translator'
import { createRoot } from 'react-dom/client'
import {
  InterfaceTextKeeper,
  Pronunciation,
  Settings,
  type ShadowingStatus,
} from 'core'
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
import { BrowserVideoSound } from '../../adapter/video-sound/BrowserVideoSound'
import { PageCaptionFeed } from '../../adapter/messaging/PageCaptionFeed'
import { BudouxPhraseSplitter } from '../../adapter/phrase/budoux/BudouxPhraseSplitter'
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
import { VideoBlur } from '../../application/VideoBlur'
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
    // 影片聲音的讀值（只有測試版有）在接入影片的聲音之前就要存在
    prepareVideoSoundOutput()
    // 先接好頁面環境腳本的訊息，再注入腳本
    const clock = createClock()
    const source = new PageBridge()
    const interfaceTexts = new InterfaceTextKeeper(
      new BackgroundInterfaceTextSource(),
    )
    const pluginUi = new PluginUi(clock, interfaceTexts)
    const youtube = new YouTube()
    // 先於其他用例接收字幕與播放器狀態，其他用例收到通知時讀到的才是新的內容
    const captions = new PageCaptionFeed(source, new BudouxPhraseSplitter())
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
    const aiExplainer = new BackgroundAiExplainer()
    // 送出請 AI 解釋時影片是否正在播放：判斷廣告後的播放是不是使用者按的
    let playingAtAsk = false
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
      pronunciation: new Pronunciation(createSpeechSynthesizer(), preference),
      aiExplainer: {
        // 每次送出（含重試）時記下影片是否正在播放
        explain: (request) => {
          playingAtAsk = youtube.isPlaying()
          return aiExplainer.explain(request)
        },
      },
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
    youtube.onPlay(() => practice.userPlayed())
    // 面板開啟時影片是暫停的，這時開始播放的就是使用者（廣告與廣告後自己接著播放除外，20261230-233556/R-05）
    let adShowing = youtube.isAdPlaying()
    // 剛結束廣告：到正片第一次播放，或正片已經有進度為止
    let adJustEnded = false
    let positionAfterAd: number | null = null
    const watchAdEnd = () => {
      const showing = youtube.isAdPlaying()
      if (showing !== adShowing) {
        adShowing = showing
        adJustEnded = !showing
        positionAfterAd = null
      }
    }
    youtube.watchPlayback(watchAdEnd)
    youtube.onProgress(() => {
      if (!adJustEnded || youtube.isAdPlaying() || youtube.isPaused()) {
        return
      }
      const position = youtube.position()
      // 跳到廣告前的位置也會回報一次位置：位置繼續往前才算有進度
      if (positionAfterAd === null) {
        positionAfterAd = position
      } else if (position > positionAfterAd) {
        adJustEnded = false
      }
    })
    youtube.onPlay(() => {
      watchAdEnd()
      if (youtube.isAdPlaying()) {
        return
      }
      const resumedByItself = playingAtAsk && adJustEnded
      adJustEnded = false
      if (!resumedByItself) {
        session.explanation.playbackStarted()
      }
    })
    const refreshVoiceChoicesWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void session.refreshVoiceChoices()
      }
    }
    ctx.addEventListener(
      document,
      'visibilitychange',
      refreshVoiceChoicesWhenVisible,
    )
    // 設定頁與影片並排在兩個視窗時分頁一直看得到：視窗重新取得焦點時也重新取得
    ctx.addEventListener(window, 'focus', refreshVoiceChoicesWhenVisible)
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
      shadowing: practice,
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
    // 高斯模糊：只在選項、插件開關、廣告、跟讀或影片改變時重新判斷（20261225-154448/R-02）
    // 只取播放器內的主影片：Shorts 與首頁預覽沒有插件的介面可以關掉模糊
    const findVideo = () =>
      document.querySelector<HTMLVideoElement>(
        `${PLAYER_SELECTOR} ${VIDEO_SELECTOR}`,
      )
    // 瀏覽器第一次准許出聲時開始模糊；之後不再因此重新判斷，無法使用時才不會每次都重試
    let soundAllowed = false
    const blurOnceAllowed = () => {
      if (!soundAllowed) {
        soundAllowed = true
        pluginUi.refreshBlur()
      }
    }
    const videoSound = new BrowserVideoSound(findVideo, blurOnceAllowed)
    pluginUi.useVideoBlur(
      new VideoBlur({
        settings: displaySettings,
        pluginSwitch,
        playback: youtube,
        shadowing: practice,
        screen: pluginUi,
        sound: videoSound,
      }),
    )
    session.onBlurConditionsChange(() => pluginUi.refreshBlur())
    // 播放器的事件很頻繁，廣告開始、結束或主影片換了才重新判斷
    let adPlaying = youtube.isAdPlaying()
    let mainVideo = findVideo()
    const watchBlurConditions = () => {
      const ad = youtube.isAdPlaying()
      const video = findVideo()
      if (ad !== adPlaying || video !== mainVideo) {
        adPlaying = ad
        mainVideo = video
        pluginUi.refreshBlur()
      }
    }
    youtube.watchPlayback(watchBlurConditions)
    source.onPlayerState(watchBlurConditions)
    source.onNavigate(() => pluginUi.refreshBlur())
    // 使用者第一次操作頁面後瀏覽器准許出聲；這裡不問 `videoSound`，沒選高斯模糊時才不會建立 `AudioContext`
    const blurOnFirstAction = () => {
      if (navigator.userActivation.hasBeenActive) {
        blurOnceAllowed()
      }
    }
    // 早於 YouTube 自己的監聽註冊，才攔得到按鍵（20261221-205519/R-06、20261223-190509/R-01）
    registerPluginKeys(pluginUi, () => {
      pluginUi.userActed()
      blurOnFirstAction()
    })
    // 觸控時 pointerdown 還不算使用者操作，放開時才算
    for (const type of ['pointerdown', 'pointerup', 'keydown']) {
      document.addEventListener(
        type,
        () => {
          pluginUi.allowNoise()
          blurOnFirstAction()
        },
        true,
      )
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
