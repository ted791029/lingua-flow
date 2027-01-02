import type { Page } from '@playwright/test'
import {
  launchBrowserWithExtension,
  type ExtensionBrowser,
  type LaunchOptions,
} from '../../support/browser'
import { control } from '../../support/control'
import { FakeYoutube, type FakeVideo } from '../../support/fakeYoutube'
import {
  DEFAULT_SPEECH,
  installFakeSpeech,
  type FakeSpeechConfig,
  type FakeVoice,
} from '../../support/fakeSpeech'
import { installFakeSystem } from '../../support/fakeSystem'
import { FIXED_NOW } from './PluginControl'
import { setBackgroundClock } from './testClock'
import type { Settings } from './ApiClient'
import type { KeyBaseline } from './SwitchRecord'

/** 一次在網站更改母語：選取的語言標籤，與完成訊息出現當下的側邊選單。 */
export interface NativeChange {
  readonly tag: string
  readonly navTextsBefore: readonly string[]
  /** 儲存被拒絕或失敗時沒有。 */
  readonly completed?: {
    readonly navTexts: readonly string[]
    /** 從儲存成功的回應到完成訊息出現（毫秒）。 */
    readonly elapsedMs: number
  }
}

/** 一個情境（Example）的測試狀態：瀏覽器情境、分頁、最近開啟的影片，以及之後的查證斷言要用的快照。 */
export class World {
  private current: ExtensionBrowser | undefined
  youtube = new FakeYoutube()
  videoPage: Page | undefined
  websitePage: Page | undefined
  currentVideo: FakeVideo | undefined
  /** 最近一次送出前取得的設定，給「設定頁顯示」類的查證斷言。 */
  settingsBefore: Settings | undefined
  /** 最近一次在網站更改母語的紀錄；之後切換頁面、重新整理或打開網站時清除。 */
  nativeChange: NativeChange | undefined
  /** 網站單字庫頁按下「刪除」後等待確認的單字或片語。 */
  pendingDelete: string | undefined
  /** 網站單字庫頁修改翻譯前，該筆畫面上的翻譯（沒有翻譯時為空字串）。 */
  translationBefore: string | undefined
  /** 網站單字庫頁目前展開解釋的單字或片語。 */
  explained: string | undefined
  /** 最後一次請 AI 解釋的分頁。 */
  aiRequestedOn: 'video' | 'website' | undefined
  /** 網站單字庫頁最近修改翻譯的那一筆的文字。 */
  pendingTranslationText: string | undefined
  /** 關閉 YouTube 字幕前的字幕軌，打開時恢復。 */
  captionBeforeClose:
    { language: string; translationLanguage: string | undefined } | undefined
  /** 「機器翻譯暫時無法使用」之後，每次載入頁面都要再通知插件測試版的翻譯器。 */
  translatorUnavailable = false
  /** 「機器翻譯無法翻譯」指定的原文，每次載入頁面都要再通知插件測試版的翻譯器。 */
  failingTexts: string[] = []
  /** 最近一次「影片播放到句子」的顯示句，給空檔時另開分頁先播放前一條用。 */
  lastSentence: string | undefined
  /** 最近一次「影片播放到第 N 秒」的秒數；之後播放到句子時清除。 */
  playedToSecond: number | undefined
  /** 最近一次點選或拖曳選取的內容與類型（單字或片語），給解釋面板的再讀確認。 */
  selection: { text: string; type: 'word' | 'phrase' } | undefined
  /** 最近一次快速切換按鍵前的視角與按鍵次數。 */
  keyBaseline: (KeyBaseline & { key: 'a' | 's' | 'd' }) | undefined
  /** 最近一次滑鼠位置，用來確保「移入」時座標改變。 */
  mouse: { x: number; y: number } | undefined

  /** 「下一次念的內容會辨識為」記下、還沒用到的文字。 */
  nextHeard: string | undefined
  /** 這個情境中假語音辨識送出過的文字，給「服務收到的內容」檢查。 */
  heardTexts: string[] = []
  /** 這個情境中存的例句帶有換人說話的符號的單字或片語。 */
  storedWithSpeakerMarks = new Set<string>()
  /** 廣告開始前的影片位置（秒），廣告結束時設回。 */
  positionBeforeAd: number | undefined
  /** 測試最近一次設定的 YouTube 音量與靜音（起點的預設是 100%、沒有靜音）。 */
  youtubeVolume = { volume: 100, muted: false }
  /** 調整噪音前的讀值，給「變大」「差不多大」「原本的一半」。 */
  noiseBaseline: { level: number; gain: number } | undefined
  /** 調整 YouTube 音量前的影片聲音大小（分貝），給「影片的聲音變小」。 */
  videoSoundBaseline: number | undefined
  /** 調整模糊程度前 200 Hz 與 3000 Hz 的差距（分貝），給「比調整前更模糊／清楚」。 */
  videoSoundGapBaseline: number | undefined
  /** 背景噪音的音檔目前讀取失敗。 */
  noiseBroken = false
  /** 使用者電腦的現在時刻；「過了幾天」會往後移。 */
  testNow = FIXED_NOW
  /** 網站分頁的假的發音目前的設定。 */
  speech: FakeSpeechConfig = DEFAULT_SPEECH
  /** 最近一次翻面或換卡片的點按時間與畫面更新時間（頁面內的真實時間）。 */
  flipTiming: { clickedAt: number; shownAt: number } | undefined
  swapTiming: { clickedAt: number; shownAt: number } | undefined
  /** 最近一次做選擇前卡片上的文字。 */
  chosenText: string | undefined
  /** 最近一次按下卡片的發音前已有的紀錄筆數與點按時間。 */
  speakMark: { count: number; clickedAt: number; tab?: 'video' } | undefined
  /** 在 Windows 加裝、要到重新開啟瀏覽器才讀得到的語音。 */
  pendingVoices: readonly FakeVoice[] = []
  /** 最近一次在網站的設定選擇語音的選項文字。 */
  chosenVoiceOption: string | undefined
  /** 「AI 解釋要幾秒才回來」設定的秒數與送出請 AI 解釋的真實時間。 */
  aiDelaySeconds: number | undefined
  aiRequestedAt: number | undefined
  /** 最近一次按下新增語音時攔截到的連結網址。 */
  externalLinks: readonly string[] | undefined

  /** 這個情境中瀏覽器發出的所有請求網址。 */
  readonly requests: string[] = []
  /** 送往假 YouTube 頁面的網址與內容。 */
  readonly youtubeRequests: string[] = []
  /** 這個 Example 讓插件取得標音失敗，結束時要還原。 */
  transcriptionFault = false

  /** 這個情境改變了測試辭典；結束時要重新匯入原本的測試辭典。 */
  dictionaryChanged = false

  get browser(): ExtensionBrowser {
    if (this.current === undefined) {
      throw new Error('瀏覽器還沒啟動，要先有「系統處於」的起點')
    }
    return this.current
  }

  async launch(): Promise<void> {
    this.current = await launchBrowserWithExtension()
    await this.prepareBrowser()
  }

  private async prepareBrowser(): Promise<void> {
    this.recordRequests()
    await installFakeSpeech(this.browser.context, this.speech)
    await installFakeSystem(this.browser.context, 'windows')
    await setBackgroundClock(this.browser.context, this.testNow)
  }

  private recordRequests(): void {
    this.browser.context.on('request', (request) => {
      this.requests.push(request.url())
      if (request.url().startsWith('https://www.youtube.com/')) {
        this.youtubeRequests.push(
          `${request.url()}\n${request.postData() ?? ''}`,
        )
      }
    })
  }

  /** 以同一個使用者資料夾重新啟動（插件儲存空間保留），原本的分頁都不再存在。 */
  async relaunch(options?: LaunchOptions): Promise<void> {
    const previous = this.browser
    await previous.close(true)
    this.current = await launchBrowserWithExtension(
      previous.userDataDir,
      options,
    )
    this.speech = {
      ...this.speech,
      voices: [...this.speech.voices, ...this.pendingVoices],
    }
    this.pendingVoices = []
    await this.prepareBrowser()
    this.youtube = new FakeYoutube()
    this.videoPage = undefined
    this.websitePage = undefined
    this.mouse = undefined
  }

  async dispose(): Promise<void> {
    if (this.transcriptionFault) {
      await control.setTranscriptionFault(false)
    }
    await this.current?.close()
    this.current = undefined
  }
}
