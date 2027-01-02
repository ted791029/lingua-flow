# 實作計畫：解釋面板與單字卡片的發音與標音

**Plan**：`20261230-233556-panel-pronunciation` | **日期**：2027-01-01 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261230-233556-panel-pronunciation/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261230-233556-panel-pronunciation/
├── spec.md              # 功能規格（由 /specify 產生）
├── research.md          # 技術決策與理由（由 /technical-research 產生）
├── truth-changes.md     # 這個 plan 對 truth 的異動紀錄（由修改 truth 的各個指令記錄）
├── plan.md              # 本文件
└── tasks.md             # 實作任務（由後續任務拆解產生，不由本指令建立）
```

### 原始碼（repo 根目錄）

```text
package.json                 # npm workspaces：packages/core、apps/extension、apps/website、tests/e2e；共用的 lint 與格式化指令；根目錄開發相依含兩套字型（20261218-234241/R-07）
tsconfig.base.json
eslint.config.js             # 含前端分層的 no-restricted-imports、no-restricted-globals
docker-compose.yml           # MySQL 與後端（含網站）兩個服務，一個指令啟動與停止；連接埠只發布在本機（20261218-234241/R-10）
.dockerignore                # 建置後端 image 時排除 node_modules、target 與測試產物（20261218-234241/R-10）
.env.example
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（20261125-220826/R-05）、兩套字型的 OFL-1.1（20261218-234241/R-07）、to-words（20261221-205519/R-04）、咖啡廳人聲（20261225-154448/R-04）、intl-messageformat 與 icu4j（20261225-153802/R-01）；加上 CMU Pronouncing Dictionary 的 BSD 2-Clause 聲明（R-01）

apps/
├── backend/
│   ├── pom.xml              # 相依加入 icu4j；把 packages/core/shared/ 納入 jar 的資源（20261225-153802/R-01、20261225-153802/R-02）
│   ├── Dockerfile           # 三階段：建置網站 → 建置後端 → 執行（20261218-234241/R-10）；建置後端時帶入 packages/core/shared/，執行階段寫下版本識別（20261225-153802/R-04）
│   └── src/
│       ├── main/
│       │   ├── java/linguaflow/
│       │   │   ├── LinguaFlowApplication.java   # 進入點；--import-dictionary、--import-translation 時改走匯入命令
│       │   │   ├── config/                      # 組裝：把 adapter 注入 port（含組成 VocabularyBook 與它要清除的複習進度）；標音的來源；錯誤回應；資料庫準備好前的狀態
│       │   │   ├── shared/domain/               # 跨上下文共用的值物件與 port：Language、比對鍵、LanguagePreference
│       │   │   ├── settings/
│       │   │   │   ├── domain/                  # Settings 的規則、每種學習語言的 VoiceChoice、repository 介面
│       │   │   │   ├── application/             # 更改母語、選擇學習語言、選擇語音的用例
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作
│       │   │   ├── lookup/
│       │   │   │   ├── domain/                  # DictionaryExplanation、AiExplanation、ExplanationContext 的後端資料、Dictionary port（含 import、isImported）；Transcription、TranscriptionReading、TranscriptionKind、TranscriptionLabel、TranscriptionSource port
│       │   │   │   ├── application/             # ExplanationQuery 的後端部分：查詢辭典、請 AI 解釋、取原形與讀音；Transcriptions：依語言選來源並即時查出標音（R-02）
│       │   │   │   │   └── port/                # AiService、JapaneseTokenizer
│       │   │   │   └── adapter/
│       │   │   │       ├── web/                 # REST 控制器
│       │   │   │       ├── dictionary/          # ecdict/、wiktionary/：EcdictDictionary、WiktionaryDictionary
│       │   │   │       ├── ai/claude/           # ClaudeAiService
│       │   │   │       ├── tokenizer/kuromoji/  # KuromojiTokenizer
│       │   │   │       ├── transcription/       # kk/：KkTranscriptionSource、ARPAbet 轉 KK 與決定念法標示的純函式、啟動時的更新；hiragana/：HiraganaTranscriptionSource（R-01、R-02）
│       │   │   │       └── dictionaryimport/    # 辭典匯入的一次性命令，只呼叫 Dictionary.import
│       │   │   ├── vocabulary/
│       │   │   │   ├── domain/                  # VocabularyBook（切換狀態、刪除時清除複習進度）、VocabularyEntry、ExampleSentence、VocabularyCandidate、VocabularySize、MemorizingProgress、repository 介面
│       │   │   │   │   └── review/              # ReviewDeck（實作 MemorizingProgress）、ReviewCard、ReviewAnswer、ReviewProgress（間隔的規則）、ReviewOutcome、ReviewStatus、repository 介面
│       │   │   │   ├── application/             # 加入、切換狀態（含已熟練切回記憶中時存例句）、修改翻譯、刪除的用例
│       │   │   │   │   ├── port/                # 唯讀查詢：依類型分頁的列表與兩個類型的筆數、整份單字庫、詞彙量
│       │   │   │   │   └── review/              # 取下一張卡片、保存一次選擇、取得張數的用例；回覆卡片時附上標音
│       │   │   │   │       └── port/            # 唯讀查詢：下一張卡片、到期與新卡的張數
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   │       └── review/              # 複習的 REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   ├── studytime/
│       │   │   │   ├── domain/                  # StudyTimeRecord、repository 介面
│       │   │   │   ├── application/             # 接收補送紀錄的用例
│       │   │   │   │   └── port/                # 唯讀查詢：依期間加總、依語言加總全部紀錄
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   ├── shadowing/
│       │   │   │   ├── domain/                  # ShadowingRecord、repository 介面
│       │   │   │   ├── application/             # 接收跟讀紀錄的用例，以識別碼略過重送（20261221-205519/R-07）
│       │   │   │   │   └── port/                # 唯讀查詢：依期間計數、依語言計數全部紀錄（ShadowingHistory）
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   └── interfacetext/               # 介面文字（20261225-153802）
│       │   │       ├── domain/                  # InterfaceText、InterfaceTexts、InterfaceTranslation、InterfaceTranslationBook、TranslationFile、TranslationImportResult、repository 介面
│       │   │       ├── application/             # 取得介面文字、匯入一種語言的翻譯、更新內建翻譯的用例
│       │   │       │   └── port/                # 讀出一段文字的變動內容（MessageInspector）
│       │   │       └── adapter/
│       │   │           ├── web/                 # REST 控制器
│       │   │           ├── persistence/         # repository 實作
│       │   │           ├── icu/                 # 以 icu4j 檢查文字格式並讀出變動內容（20261225-153802/R-01）
│       │   │           └── translationimport/   # 讀取翻譯檔的 JSON、匯入的一次性命令、啟動時更新內建翻譯（20261225-153802/R-04）
│       │   └── resources/
│       │       ├── application.yml              # 監聽位址、資料庫主機與網站目錄可由環境變數覆寫（20261218-234241/R-10）
│       │       ├── transcription/               # 供 lookup/adapter/transcription/kk 讀取：cmudict.dict 與它的授權聲明、時態與詞性的標示檔（檔頭註明來源、授權與修改）、更正清單 corrections.txt，隨 jar 提供（R-01、R-02）
│       │       └── db/migration/                # Flyway 遷移：使用者資料（含跟讀紀錄、複習進度與語音的選擇）、辭典、標音與介面翻譯
│       └── test/
│           ├── java/linguaflow/
│           │   ├── architecture/                # ArchUnit 架構測試：分層與上下文依賴
│           │   ├── backend/                     # 後端 feature 的 step 與測試入口
│           │   ├── database/                    # 資料庫 feature 的 step 與測試入口
│           │   └── support/                     # 測試資料清除、假 Claude API
│           └── resources/                       # 測試設定、小型固定辭典與固定的標音資料（含標示檔與更正清單）
├── extension/
│   ├── package.json         # 相依加入 to-words（20261221-205519/R-04）、budoux（20261230-233539/R-02）
│   ├── wxt.config.ts        # web_accessible_resources 含字型檔（20261218-234241/R-07）與噪音音檔（20261223-190509/R-03）；權限含 alarms（20261221-205519/R-07）；建置時把日文分詞辭典檔打包進插件；測試版的假模組替換
│   ├── tsconfig.json
│   ├── tools/noise/         # 製作噪音音檔的腳本、來源網址與原始檔的 SHA-256；不隨插件打包（20261223-190509/R-04）
│   └── src/
│       ├── entrypoints/     # 只做組裝：page.ts、content/、background.ts（背景服務另負責跟讀紀錄的暫存與定時補送，20261221-205519/R-07）
│       ├── domain/          # SubtitleTrack、SubtitleSentence、DisplaySentence、CaptionSegment、WordTiming、ExplanationContext、PluginDisplaySettings（含快速切換、聽力干擾、模糊程度與噪音音量的設定，以及由舊的背景噪音開關換算選項，20261225-154448/R-03）、ListeningInterference、PluginSwitch、AudioTrack、TabArbiter、TranslationStatus 的規則，標色的比對與加入區的判定；跟讀：ShadowingSentence（跟讀句的範圍與停下的時間點）、AnswerComparison（可接受寫法與對應，20261221-205519/R-04）、ShadowingCounter、ShadowingResult、ShadowingRecord、SelfCheckReason、ShadowingAction、RecordingStatus、ShadowingCondition
│       ├── application/     # BilingualSubtitle、HoverPause、StudyTimer、UnsentStudyTime、VocabularyMarker（標色）、插件持有的單字庫、加入區的用例、設定（含語音的選擇，影片分頁載入、重新顯示與視窗重新取得焦點時都重新取得，R-03；讀寫的先後與保護依 `data-correctness.md`）的同步；QuickSwitch（快速切換）、BackgroundNoise（噪音）、VideoBlur（影片聲音的模糊）；跟讀：Shadowing（狀態機，20261221-205519/R-05）、Recording（續接與 60 秒，20261221-205519/R-02）、UnsentShadowing
│       │   └── port/        # JapaneseTokenizer、ShadowingSink、AnswerComparer（介面定義在 domain/，port 重新匯出）、LanguagePreference、ExplanationPanel（介面定義在 packages/core/，port 重新匯出）、Playback、CaptionFeed、SubtitleScreen、MarkScreen、MarkedWords、ServiceStatus、StudyTimeStore、TabCoordinator、儲存；QuickSwitchScreen、NoiseScreen、VideoVolume、NoiseOutput、BlurScreen、VideoSound；跟讀：SpeechRecognizer、Microphone、ShadowingScreen、ShadowingStore、ShadowingSwitch
│       ├── adapter/
│       │   ├── youtube/     # YouTube：字幕事件與每個字的時間、播放器、控制列插入點、音量與靜音、在捕獲階段接收並攔下按鍵（20261221-205519/R-06）（YouTube 的選擇器集中於此）
│       │   ├── api/         # 呼叫後端的 API 用戶端與回應型別；實作 StudyTimeStore、ShadowingStore
│       │   ├── storage/     # chrome.storage 的開關、顯示字幕翻譯、暫存與快取，含介面文字與語音的選擇
│       │   ├── messaging/   # 頁面環境、內容腳本、背景服務的訊息；PageCaptionFeed 在內容腳本端實作 CaptionFeed；背景服務協調多分頁的學習時間；內容腳本把計入的跟讀紀錄交給背景服務（實作 ShadowingSink，20261221-205519/R-07）
│       │   ├── translator/chrome/   # ChromeTranslator
│       │   ├── tokenizer/kuromoji/  # KuromojiTokenizer：日文詞的合併與分詞
│       │   ├── phrase/budoux/       # BudouxPhraseSplitter：切句用的日文詞組，並以 Intl.Segmenter 核對詞界（20261230-233539/R-02）
│       │   ├── speech/webspeech/    # WebSpeechRecognizer：瀏覽器內建的語音辨識，辨識語言標籤的對照（20261221-205519/R-01、20261221-205519/R-03）
│       │   ├── speech/browser/      # 新增 BrowserSpeechSynthesizer：瀏覽器內建的發音，和網站的實作各一份（R-03）
│       │   ├── microphone/          # BrowserMicrophone：getUserMedia 取得音軌與錯誤的分辨（20261221-205519/R-01）
│       │   ├── numbers/             # 數字與文字寫法的對照，供比對答案使用（20261221-205519/R-04）
│       │   ├── noise/               # BrowserNoiseOutput：以 Web Audio API 讀取、解碼、循環播放與調整噪音
│       │   │   └── audio/           # 咖啡廳人聲的 Opus 音檔，隨插件打包（20261225-154448/R-04）
│       │   ├── video-sound/         # BrowserVideoSound：以 Web Audio API 接上影片的聲音，在原聲與模糊之間切換，依模糊程度決定截止頻率與補償；兩個版本共用的音訊圖（20261225-154448/R-01、20261225-154448/R-02）
│       │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址、噪音音檔的讀取、影片聲音的接入
│       │   └── platform-test/   # 測試版的假模組：時鐘、翻譯器、服務網址，假麥克風與假語音辨識（20261221-205519/R-08）；量測噪音與影片聲音的輸出，並讓讀取音檔與接入影片聲音失敗和恢復（20261225-154448/R-05）；假的發音：可指定語音、記下念的內容（R-06）
│       └── ui/              # PluginUi：持有畫面內容，把控制列、字幕、解釋面板（含發音按鈕與標音）與設定面板的操作、影片開始播放轉達給用例，並實作 SubtitleScreen、MarkScreen、PanelDisplay、ExplanationDisplay、VocabularyActionDisplay、PointerPosition、ShadowingScreen、QuickSwitchScreen、NoiseScreen、BlurScreen；KeyMode 與它的具體類別：依目前的按鍵模式處理按鍵；控制列（插件按鈕組、ShadowingButton）、設定面板、字幕、解釋面板、跟讀的提示與按鈕列、跟讀結果、錄音指示的 React 元件、樣式（照原型移植）；介面文字一律以代號向 InterfaceTextKeeper 取得（20261225-153802/NFR-009）；字型註冊
└── website/
    ├── package.json
    ├── vite.config.ts       # 開發時轉發 API 請求
    ├── index.html
    └── src/
        ├── main.tsx         # 組裝：含把發音的 adapter 交給 Pronunciation；載入兩套字型；取得介面文字後才繪製
        ├── voiceSamples.ts  # 試聽念的句子，每種學習語言一句；不是介面文字，eslint 不允許 ui/ 直接寫文字，所以放在 ui/ 外
        ├── adapter/
        │   ├── api/         # 呼叫後端的 API 用戶端與回應型別，實作 packages/core/ 的 port（含跟讀句數的查詢）；複習的卡片、選擇與張數
        │   ├── speech/browser/      # BrowserSpeechSynthesizer：瀏覽器內建的發音（20261225-153844/R-06）
        │   ├── storage/     # 以 localStorage 保存上次的介面文字（20261225-153802/R-03）
        │   └── translator/chrome/   # ChromeTranslator
        └── ui/              # Website：網站的畫面內容，處理單字的解釋、語言設定的儲存、統計與複習的顯示，實作 PanelDisplay、ExplanationDisplay；共用版面與側邊選單（含到期的張數）、首頁（統計，含跟讀句數）、單字庫（單字與片語分頁）、複習頁、設定頁（含語音的選擇、試聽與新增語音的步驟）、元件、hooks、樣式（照原型移植）與繁體中文文字

packages/
└── core/
    ├── package.json         # 執行期相依只有 intl-messageformat（20261225-153802/R-01）
    ├── tsconfig.json        # lib 不含 DOM，不載入 chrome 型別
    ├── shared/              # 前後端共用的資料：native-languages.json、translations/（內建的 5 種介面翻譯，加入標音、發音與語音設定的文字）
    └── src/
        ├── domain/          # Language、比對鍵、Selection、Word、DictionaryExplanation、AiExplanation、EntryType、MasteryStatus、Script、StatisticsPeriod（含 contains）、PeriodUnit、StudyTimeHistory、ShadowingHistory、VocabularySize、顯示句與上下文在前端共用的型別；ReviewCard、ReviewOutcome、ReviewStatus 的型別，SpeakerChangeMark（去掉換人說話的符號，20261230-233539/R-04）、Voice（識別、名稱與地區）、VoiceChoice、Transcription（每種念法可有時態或詞性的標示）、PronunciationResult、InterfaceText、InterfaceTexts
        └── application/     # ExplanationView（等待 AI 時固定，使用者自己播放影片時關閉；發音與停止）、ExplanationQuery、VocabularyCollector 的用例，ReviewSession（這次複習的結果）與 Pronunciation（先用選的語音，自動時挑選；試聽）、InterfaceTextKeeper，插件與網站共用的 Settings（取得的母語與學習語言）
            └── port/        # 辭典查詢、AiService、MachineTranslator、PanelDisplay、ExplanationDisplay、PointerPosition、VocabularyActionDisplay、ShadowingStatus、ExplanationPanel、LanguagePreference；SpeechSynthesizer、InterfaceTextSource

tests/
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts # 讀取 frontend 端點的 feature
│   ├── steps/
│   ├── drivers/
│   ├── support/             # 假 YouTube 頁面（控制列、每個字的時間、Space 切換播放，20261221-205519/R-08）、服務轉送器、資料庫清除、辭典匯入命令的執行（20261218-234241/R-10）；假的發音（20261225-153844/R-09），可更換語音的名稱、識別與地區（R-06）；每個 worker 各用一套後端、資料庫、轉送器與假 Claude
│   ├── fixtures/            # 字幕、音軌與影片的固定資料（含說話停頓、短句、只有音效說明的字幕，20261221-205519/R-08）；假語音辨識依時間傳回的文字
│   └── perf/                # 效能量測腳本，含翻面、換下一張與開始發音的時間（20261225-153844/SC-001、SC-002）；常用英文單字的標音覆蓋率（SC-003）
├── test-data/               # 兩端各寫一份的規則共用的測試資料與固定檔；language.json 與 match-key.json 由先前的 plan 規劃，目前尚未建立
│   ├── language.json        # 語言歸類（20261125-220826/R-04）
│   ├── match-key.json       # 單字比對鍵（20261125-220826/R-04）
│   └── interface-translations/   # 測試匯入用的翻譯檔（20261225-153802/R-07）
└── tools/
    ├── check-compose-start.mjs   # 實際啟動一次 Docker，檢查啟動、停止、資料保留與只限本機存取（20261218-234241/R-10）
    ├── cucumber-to-behave-json.mjs
    └── repeat-acceptance.sh
```

**結構決策**：
- 根層的 `apps/`、`packages/` 是產品程式；`tests/` 與 `apps/backend/src/test/` 是測試。
- 沿用後端、插件、網站三端與 `packages/core/`，以 npm workspaces 管理，不新增 workspace、端點與後端上下文。
- 標音放在後端的 `lookup/`：日文的標音要用它的辭典與斷詞，而且標音和辭典一樣是查詢內容，不屬於使用者的資料（FR-009、FR-011、R-02）。增加一種語言只在 `lookup/adapter/transcription/` 多一個 `TranscriptionSource`，不改查詢解釋、複習與兩端的畫面（FR-013）。
- 標音由後端在查詢解釋與取得複習卡片時即時查出，和母語、辭典有沒有收錄無關，不存進單字庫項目，以前加入的單字也看得到（FR-010）；資料隨 jar 提供，取得標音時不連線外部服務（NFR-003）。
- 念法的時態與詞性標示由後端在更新標音資料時決定並和念法一起保存，查詢只回覆標示的代號；插件與網站依介面語言顯示標示的文字（FR-011、FR-016、R-01）。
- 查標音失敗時由 `Transcriptions` 當作沒有標音，不影響辭典、複習與加入單字庫（NFR-004）。
- 選語音的規則只寫在 `packages/core/` 的 `Pronunciation`，插件與網站共用（FR-008、FR-015、FR-018、R-03）；瀏覽器的語音只在兩端各自的 `adapter/speech/browser/` 使用，因此有哪些語音能在測試中指定（NFR-006、R-06）。
- 每種學習語言選的語音保存在後端的 `settings/`：網站的設定頁選擇，插件的解釋面板也要用（FR-015、FR-017、R-03）。可以選哪些語音由瀏覽器即時列出，不保存。
- 發音不經過後端，交給語音服務的只有要念的內容與語言（NFR-002）。
- 等待 AI 解釋時不關閉、不換詞，以及使用者自己播放影片就關閉的規則放在 `packages/core/` 的 `ExplanationView`，插件的畫面只轉達滑鼠、點選與影片由暫停變成播放，廣告期間的播放與廣告結束後正片自己接著播放不轉達（FR-001～FR-004、R-05）。
- 新增語音的提問與步驟只有畫面，放在網站的 `ui/`（FR-020、R-04）。

**主圖名稱的別名**：

| 主圖名稱 | 端點 | 程式名稱 | 理由 |
|---|---|---|---|
| `Dictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `EcdictDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `WiktionaryDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `InterfaceTranslationBook.import` | 後端 | `importTranslation` | `import` 是 Java 的保留字，不能當方法名稱 |
| `Kuromoji` | 插件、後端 | `Tokenizer` | 主圖標 `«C8 Adaptee»`，插件的套件 `@sglkc/kuromoji` 與後端的套件 `kuromoji-ipadic` 提供的型別名稱都是 `Tokenizer` |
| `Browser` | 插件 | `AudioContext` | 主圖標 `«C11、C13 Adaptee»`，瀏覽器以 Web Audio API 的 `AudioContext` 提供發出與處理聲音的能力 |
| `MediaDevices` | 插件 | `mediaDevices` | 主圖標 `«C10 Adaptee»`，瀏覽器以 `navigator.mediaDevices` 提供這個物件，程式直接使用它 |

依賴方向與分層：
- 三端依乾淨架構分層，依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`。插件與網站另外依賴 `packages/core/`，`packages/core/` 不依賴任何一端。
- 後端的 `domain/` 不引用 Spring、JPA（`jakarta.persistence`）與 Jackson；`interfacetext/domain/` 也不引用 icu4j（20261225-153802/R-01）。
- 插件與 `packages/core/` 的 `domain/`、`application/` 不引用 React、WXT、`chrome`／`browser` API 與 DOM；跟讀用到的 `navigator.mediaDevices`、`SpeechRecognition` 也只在 `adapter/`。發音用到的 `speechSynthesis` 只在插件與網站的 `adapter/`。
- JPA 實體只放在後端的 `adapter/`，由 adapter 和領域物件互相轉換；呼叫後端用的請求與回應型別只放在前端的 `adapter/`。
- 網站只有 `adapter/` 與 `ui/`，業務規則一律透過 `packages/core/` 的用例；複習頁的翻面與按鍵只在 `ui/`（20261225-153844/R-07）。
- 插件的控制列按鈕、設定面板、跟讀的按鈕與按鍵標示、找出滑鼠下的詞、拖曳選取與面板定位只在 `ui/` 與 `adapter/youtube/`，規則（顯示句、顯示字幕翻譯、停留開啟與自動關閉、跟讀的停下、比對與計入）在 `domain/`、`application/` 與 `packages/core/`。這樣 YouTube 改版或畫面改變時不必改規則（C-DREQ-01-5、C-DREQ-01-6）。

後端上下文：
- 依 `settings`、`lookup`、`vocabulary`、`studytime`、`shadowing`、`interfacetext` 六個限界上下文分目錄；複習屬於 `vocabulary`，標音屬於 `lookup`。
- 上下文依賴：
  - `vocabulary` → `lookup`：加入時取翻譯、原形與日文讀音；回覆複習卡片與單字庫解釋時取標音（FR-010、FR-014）。
  - `vocabulary` → `settings`：取母語與學習語言；複習取學習語言（20261225-153844/FR-002）。
  - `lookup` → `settings`：取母語。
  - `studytime` → `settings`：取學習語言。
  - `shadowing` → `settings`：取學習語言（20261221-205519/FR-032、20261221-205519/FR-037）。
  - `interfacetext` → `settings`：取母語，決定介面語言（20261225-153802/FR-001）。
- 沒有循環。上下文之間只呼叫對方 `application/` 的用例或唯讀 port；`shadowing` 與 `studytime` 互不依賴，跟讀紀錄與學習時間分開保存（20261221-205519/R-07）。

寫入與唯讀查詢：
- 寫入一律經領域物件：加入單字庫、切換狀態（已熟練切回記憶中時由 `VocabularyEntry.addExample` 存例句）、修改翻譯、刪除項目、更改母語、選擇學習語言、選擇一種學習語言的語音、接收學習時間紀錄、接收跟讀紀錄、匯入辭典、保存一次複習的選擇、清除複習進度、匯入與更新介面翻譯。
- 唯讀查詢走唯讀 port：
  - `vocabulary/application/port/`：依類型分頁的單字庫列表與兩個類型的筆數、插件取得整份單字庫、詞彙量。
  - `vocabulary/application/review/port/`：下一張卡片、到期與新卡的張數，由資料庫即時計算（20261225-153844/R-03）。
  - `studytime/application/port/`：學習時間統計與總學習時數。
  - `shadowing/application/port/`：依期間的跟讀句數與總跟讀句數，由資料庫即時計數（20261221-205519/R-07）。
- 標音的資料不是使用者的資料：啟動時和辭典匯入一樣由 `lookup/adapter/` 整批取代（R-02），讀寫的先後與保護依 `data-correctness.md`；查詢經由 `Transcriptions`，不走唯讀 port。
- 不使用領域事件、CQRS 與事件溯源。
- 單字、翻譯、狀態與例句的更新在用例以同一個交易完成。
- 加入單字庫項目時，加入的日期和項目一起保存（20261225-153844/R-04）；一次選擇的複習進度在一個交易更新；改成「已熟練」、刪除項目與清除複習進度在同一個交易完成（20261225-153844/NFR-002、20261225-153844/R-02、20261225-153844/R-05）。
- 插件把翻譯器、時鐘與媒體取樣、服務網址、麥克風、語音辨識與發音放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯、真實 AI 與真實語音辨識服務的環境下重複驗證（20261221-205519/NFR-011）。

主圖類別的實作形式：
- 主圖的每個類別在下方模組對照列出的端，都以同名的類別、介面或型別實作，主圖的操作以同名的方法實作，沒有以其他形式實作的類別；名稱不同的列在「主圖名稱的別名」。第三方類別除外。
- 下列 7 個第三方類別由套件或瀏覽器提供，專案不宣告同名的類別，實際名稱和主圖不同的 `Kuromoji`、`MediaDevices`、`Browser` 列在「主圖名稱的別名」；只有轉接它的 Adapter 可以使用，其他類別一律透過 port：
  - `AnthropicClient`：Claude API 的官方 Java SDK，由 `ClaudeAiService` 轉接（20261125-220826/R-07）。
  - `Translator`：Chrome 內建的翻譯，由插件與網站各自的 `ChromeTranslator` 轉接（20261125-220826/R-10）。
  - `Kuromoji`：斷詞套件 kuromoji 的 `Tokenizer`，由插件與後端各自的 `KuromojiTokenizer` 轉接（20261125-220826/R-12）。
  - `SpeechRecognition`：瀏覽器內建的語音辨識，由 `WebSpeechRecognizer` 轉接（20261221-205519/R-01）。
  - `MediaDevices`：瀏覽器的 `navigator.mediaDevices`，由 `BrowserMicrophone` 轉接；`WebSpeechRecognizer` 也向它取得收音的音軌（20261221-205519/R-01）。
  - `Browser`：瀏覽器的 Web Audio API，由 `BrowserNoiseOutput` 與 `BrowserVideoSound` 使用（20261223-190509/R-03、20261225-154448/R-01）。
  - `SpeechSynthesis`：瀏覽器的 `window.speechSynthesis`，由插件與網站各自的 `BrowserSpeechSynthesizer` 使用（20261225-153844/R-06）。
- 對應由 implement 的主圖檢查自動比對：專案自己的類別找不到同名對應、或只有宣告而沒有程式使用時失敗，第三方類別在轉接它的 Adapter 沒有用到時失敗；專案不另外建立檢查。
- 單字庫的 `MarkedWords` 在插件由持有整份單字庫的 `SyncedVocabulary` 實作：插件只有取得設定時的內容與加入、切換後的結果，`VocabularyBook` 的規則在後端。
- 按鍵只有一個處理入口 `PluginUi.pressKey`：
  - `adapter/youtube/` 接收頁面的按鍵並交給它，它回答要處理時才攔下，不讓 YouTube 收到（20261223-190509/FR-007、20261223-190509/R-01）。
  - 正在輸入文字、按著修飾鍵與按住不放由 `PluginUi.pressKey` 判斷（20261223-190509/FR-005、20261223-190509/FR-006），其他的交給目前的 `KeyMode` 決定要不要處理與執行什麼操作。
  - `QuickSwitch.isTriggerable` 只判斷開關、字幕與廣告（20261223-190509/FR-005、20261223-190509/FR-021），不判斷輸入文字與修飾鍵，`application/` 因此不必認得鍵盤。
  - `KeyMode` 與它的具體類別放在 `apps/extension/src/ui/`，由 `entrypoints/` 建立後交給 `PluginUi`。
- `ShadowingStatus` 是 `packages/core/` 的 port，由插件的 `Shadowing` 實作，讓 `ExplanationView`、`VocabularyMarker` 與 `BilingualSubtitle` 得知跟讀是否開啟（20261221-205519/FR-013）；網站沒有跟讀，組裝時給一個永遠回報未開啟的實作。
- `MemorizingProgress` 定義在後端的 `vocabulary/domain/`，由 `ReviewDeck` 實作；`VocabularyBook.switchStatus` 與 `VocabularyBook.remove` 呼叫它，插件與網站的切換狀態走同一個用例（20261225-153844/R-05）。
- `SpeechSynthesizer` 定義在 `packages/core/`，由插件與網站各自的 `BrowserSpeechSynthesizer` 實作（R-03）。
- `LanguagePreference.voiceChoiceFor` 在 `packages/core/` 由取得的 `Settings` 實作，`Pronunciation` 每次念之前讀取，插件重新取得設定後就用到新的選擇（FR-015、R-03）。
- `TranscriptionSource` 定義在後端的 `lookup/domain/`，由 `config/` 把所有實作交給 `Transcriptions`；`KkTranscriptionSource.updateIfChanged` 在服務啟動時執行（R-02）。
- 主圖的 `ReviewDeck` 對 `Transcriptions` 的依賴由 `vocabulary/application/review/` 的用例實作：上下文之間只呼叫對方 `application/`，領域物件不直接使用另一個上下文。
- `ExplanationView` 的發音只在插件使用；網站的單字庫與卡片背面展開的解釋不另外提供發音按鈕，卡片的發音按鈕沿用複習頁（FR-005）。

六種外部服務與標音只能透過 port 使用，抽換時新增 adapter 子目錄並改組裝（`config/`、`entrypoints/`、`main.tsx`）：

| 服務 | 所在端 | port | 正式 adapter |
|---|---|---|---|
| 辭典 | 後端 | `lookup/domain/Dictionary.java` | `lookup/adapter/dictionary/ecdict/`、`lookup/adapter/dictionary/wiktionary/` |
| AI 解釋 | 後端 | `lookup/application/port/AiService.java` | `lookup/adapter/ai/claude/` |
| 機器翻譯 | 插件、網站 | `packages/core/src/application/port/MachineTranslator.ts` | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` |
| 日文斷詞 | 插件、後端 | `apps/extension/src/application/port/JapaneseTokenizer.ts`、`lookup/application/port/JapaneseTokenizer.java` | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` |
| 日文詞組（切句用） | 插件 | `apps/extension/src/domain/JapanesePhraseSplitter.ts` | `apps/extension/src/adapter/phrase/budoux/`（20261230-233539/R-02） |
| 語音辨識 | 插件 | `apps/extension/src/application/port/SpeechRecognizer.ts` | `apps/extension/src/adapter/speech/webspeech/`（C-DREQ-01-8） |
| 發音 | 插件、網站 | `packages/core/src/application/port/SpeechSynthesizer.ts` | `apps/extension/src/adapter/speech/browser/`、`apps/website/src/adapter/speech/browser/`（C-DREQ-01-9） |
| 標音 | 後端 | `lookup/domain/TranscriptionSource.java` | `lookup/adapter/transcription/kk/`、`lookup/adapter/transcription/hiragana/`（C-DREQ-01-10） |

模組對照：
- 模組見 `specs/truth/domain/ood-linguaflow-architecture.json`。
- 後端目錄相對於 `apps/backend/src/main/java/linguaflow/`。

| 模組 | 端 | 目錄 | 理由 |
|---|---|---|---|
| L0S 設定與語言 | 後端、插件、`packages/core/`、網站 | 後端：`settings/domain/`、`shared/domain/`<br>插件：`apps/extension/src/domain/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>網站：`apps/website/src/adapter/api/` | 設定保存在後端（20261125-220826/FR-057）<br>插件在服務無法連線時仍要比對語言（20261125-220826/FR-058）<br>`LanguagePreference` 與取得的 `Settings` 給插件與網站共用的解釋檢視使用<br>`ShadowingStatus` 給插件與網站共用的解釋檢視使用（20261221-205519/FR-013）<br>每種學習語言的語音選擇保存在後端，插件與網站都讀取（FR-015、FR-017、R-03） |
| L0Q 查詢解釋 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/` | 辭典與 AI 由後端查詢（20261125-220826/R-05、20261218-234241/R-02）<br>插件與網站共用查詢規則（20261125-220826/R-20）<br>查詢時一併取得標音並顯示（FR-009、FR-014） |
| L0V 單字庫 | 後端、插件、`packages/core/`、網站 | 後端：`vocabulary/domain/`、`vocabulary/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 單字庫保存在後端（20261218-234241/FR-009）<br>插件標色，跟讀開啟時不依單字庫標色（20261221-205519/FR-013）<br>刪除與改成「已熟練」時清除複習進度（20261225-153844/FR-013、20261225-153844/FR-014）<br>後端保存加入的日期並計算當天加入的個數，是否提醒在 `packages/core/` 判定（20261225-153844/FR-019、20261225-153844/R-04） |
| L0T 學習時間 | 後端、插件、`packages/core/`、網站 | 後端：`studytime/domain/`、`studytime/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件計時與暫存補送（20261125-220826/FR-047～20261125-220826/FR-052）<br>後端保存與加總（20261125-220826/FR-053）<br>`StatisticsPeriod.contains` 判斷紀錄屬於哪個期間（20261221-205519/FR-032） |
| L0P 插件的字幕與學習輔助 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/`、`apps/extension/src/application/port/` | 只在影片頁發生：顯示句、顯示字幕翻譯、快速切換、噪音、影片聲音的模糊與它們的設定（20261225-154448/FR-001～20261225-154448/FR-009、20261225-154448/FR-013～20261225-154448/FR-018、20261225-154448/R-01～20261225-154448/R-04、20261223-190509/R-02）、跟讀時不顯示原文與翻譯（20261221-205519/FR-004）、`TranslationStatus`（20261221-205519/FR-007） |
| L0E 解釋檢視 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/` | 插件與網站共用（20261125-220826/R-20）<br>跟讀開啟時不能開啟面板（20261221-205519/FR-013）<br>等待 AI 解釋時不關閉也不換詞，使用者自己播放影片時關閉，發音與停止（FR-001～FR-007、R-05） |
| L0R 跟讀 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/`、`apps/extension/src/application/port/` | 逐句停下的狀態機（20261221-205519/FR-003、20261221-205519/R-05）、比對（20261221-205519/FR-019、20261221-205519/FR-020、20261221-205519/R-04）、錄音的續接（20261221-205519/FR-022、20261221-205519/R-02）與計入（20261221-205519/FR-029、20261221-205519/R-07）都在插件；錄音不得傳給服務（20261221-205519/NFR-003） |
| L0C 跟讀句數 | 後端、插件、`packages/core/`、網站 | 後端：`shadowing/domain/`、`shadowing/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件產生紀錄並暫存補送（20261221-205519/FR-031、20261221-205519/R-07）<br>後端保存、略過重送與計數（20261221-205519/FR-031、20261221-205519/FR-032、20261221-205519/R-07）<br>`ShadowingHistory` 的期間與總數規則在 `packages/core/`，網站不寫規則（20261221-205519/FR-032、20261221-205519/FR-037）<br>網站首頁顯示跟讀句數（20261221-205519/FR-032） |
| L0W 複習 | 後端、`packages/core/`、網站 | 後端：`vocabulary/domain/review/`、`vocabulary/application/review/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 進度保存在後端，排程與去重由後端決定（20261225-153844/FR-005～20261225-153844/FR-009、20261225-153844/FR-020、20261225-153844/R-02、20261225-153844/R-03、20261225-153844/R-05）<br>這次複習的結果由網站使用，網站不寫規則，所以 `ReviewSession` 放在 `packages/core/`（20261225-153844/FR-010、20261225-153844/R-03）<br>網站取得卡片與送出選擇（20261225-153844/FR-004、20261225-153844/FR-009）<br>取得卡片時附上標音（FR-010） |
| L0N 發音 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/` | 插件與網站用同一套挑選規則，網站不寫規則（FR-008、FR-015、FR-018、R-03） |
| L0K 標音 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/` | 標音由後端查出（FR-011、FR-012、R-02）<br>插件與網站共用顯示的型別（FR-013） |
| L0I 介面文字 | 後端、`packages/core/`、插件、網站 | 後端：`interfacetext/domain/`、`interfacetext/application/`、`interfacetext/adapter/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>插件：`apps/extension/src/adapter/api/`、`apps/extension/src/adapter/storage/`<br>網站：`apps/website/src/adapter/api/`、`apps/website/src/adapter/storage/` | 決定介面語言、補字、檢查與匯入在後端（20261225-153802/FR-001、20261225-153802/FR-004、20261225-153802/FR-013～20261225-153802/FR-020）<br>套用變動內容與保留的規則由插件與網站共用（20261225-153802/FR-003、20261225-153802/FR-011、20261225-153802/FR-012、20261225-153802/R-01、20261225-153802/R-03）<br>插件與網站各自取得與儲存（20261225-153802/FR-009、20261225-153802/FR-011） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫，匯入是手動命令（20261125-220826/R-05） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（20261125-220826/R-16） |
| P3 機器翻譯插件 | 插件、網站 | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（20261125-220826/R-10） |
| P4 日文斷詞插件 | 插件、後端 | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` | 插件分詞，跟讀以詞計算短句（20261221-205519/FR-036、20261125-220826/R-12）；後端取原形與讀音（20261125-220826/R-06） |
| P5 YouTube 讀取插件 | 插件 | `apps/extension/src/adapter/youtube/` | 讀取播放器、字幕與控制列，接收並攔下按鍵、讀取音量（20261223-190509/R-01、20261223-190509/R-03、20261221-205519/R-05、20261221-205519/R-06） |
| P6 語音辨識插件 | 插件 | `apps/extension/src/adapter/speech/webspeech/` | 瀏覽器內建的語音辨識只能在內容腳本使用（20261221-205519/R-01、20261221-205519/R-03） |
| P7 發音插件 | 插件、網站 | `apps/extension/src/adapter/speech/browser/`、`apps/website/src/adapter/speech/browser/` | 瀏覽器的語音只能在網頁使用：解釋面板在插件，卡片與試聽在網站（FR-005、FR-019、R-03） |
| P8 標音插件 | 後端 | `lookup/adapter/transcription/` | 英文的資料在本機資料庫，日文用後端的辭典與斷詞（FR-011、NFR-003、R-01、R-02） |
| A1 插件畫面 | 插件 | `apps/extension/src/ui/` | 畫在播放器與控制列上（20261221-205519/FR-005、20261221-205519/FR-034、20261221-205519/R-06）<br>解釋面板的發音按鈕與標音（FR-005、FR-008、FR-009） |
| A2 網站畫面 | 網站 | `apps/website/src/ui/` | 網站首頁的跟讀句數（20261221-205519/FR-032、20261221-205519/FR-037）<br>複習頁、側邊選單的到期張數與刪除前的說明（20261225-153844/FR-001～20261225-153844/FR-004、20261225-153844/FR-010～20261225-153844/FR-013、20261225-153844/FR-017、20261225-153844/FR-018）<br>設定頁的語音、試聽與新增語音的步驟，卡片的標音（FR-010、FR-017～FR-021） |
| A3 本機服務 | 後端、插件 | 後端：`config/`、各上下文的 `adapter/`<br>插件：`apps/extension/src/adapter/api/` | 保存與連線（20261125-220826/FR-057、20261125-220826/FR-058）；跟讀紀錄的送出（20261221-205519/FR-031）；複習進度的保存（20261225-153844/FR-009、20261225-153844/NFR-004）；語音選擇的保存（FR-017） |
| A4 麥克風 | 插件 | `apps/extension/src/adapter/microphone/` | `getUserMedia` 只能在內容腳本使用，並分辨沒有權限、沒有麥克風與拔除（20261221-205519/FR-016、20261221-205519/FR-023、20261221-205519/R-01） |
| A5 瀏覽器的聲音輸出 | 插件 | `apps/extension/src/adapter/noise/`、`apps/extension/src/adapter/video-sound/` | 噪音與影片聲音的模糊只能在播放影片的分頁中由瀏覽器處理，音檔隨插件提供（20261225-154448/FR-006、20261225-154448/NFR-005、20261225-154448/R-01、20261225-154448/R-02、20261223-190509/R-03） |

跨端概念：

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤、是否由右往左書寫（`isRightToLeft`）、是否為母語可選的語言（讀 `packages/core/shared/native-languages.json`）<br>規則：地區不同視為同一種語言 | 經由 `packages/core/`；跟讀另對照辨識語言標籤（20261221-205519/R-03） | 語言標籤與文字、各語言寫出的名稱（`nameIn`，20261225-153802/R-05）、是否為母語可選的語言（讀同一份清單）<br>規則：地區不同視為同一種語言<br>每行字數依文字 | 經由 `packages/core/` | `tests/test-data/language.json`（20261125-220826/R-04） |
| `Settings` | 全部資料與規則 | 母語、學習語言與語音選擇的快取 | 取得的母語、學習語言與語音選擇（實作 `LanguagePreference`） | 顯示與送出設定；依 `packages/core/shared/native-languages.json` 列出選單 | — |
| `VocabularyEntry` | 全部資料與規則 | 經由 `packages/core/`：文字、語言、狀態、類型 | 比對用的欄位 | 列表顯示用的欄位 | `tests/test-data/match-key.json`（20261125-220826/R-04） |
| `MasteryStatus`、`EntryType` | 列舉值 | 經由 `packages/core/` | 列舉值 | 經由 `packages/core/` | — |
| `DictionaryExplanation` | 原形、解釋與截取後的翻譯 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `AiExplanation` | 向 AI 取得的內容 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `ExplanationQuery` | 查辭典、依顯示句與上下文請 AI 解釋 | 經由 `packages/core/` | 沒有辭典解釋時改用機器翻譯的規則 | 經由 `packages/core/` | — |
| `ExplanationContext` | 收到的上下文句子，只送給 AI 服務 | 全部資料與規則：由顯示句找出所屬字幕句與前後各一句 | 傳給查詢的型別 | — | — |
| `DisplaySentence` | 例句的原文 | 全部資料與規則：切法、出現與消失時間、所含的詞、有沒有對白 | 選取與面板需要的原文與詞的型別 | — | — |
| `SpeakerChangeMark` | — | 經由 `packages/core/`：切句時去掉 | 規則：去掉連續兩個以上的「>」或「＞」（20261230-233539/FR-014）；面板的發音、標音與請 AI 解釋用的都是去掉後的文字 | 經由 `packages/core/`：顯示例句與請 AI 解釋前去掉 | — |
| `JapaneseTokenizer` | 原形與讀音 | 分詞；跟讀以詞計算短句 | — | — | — |
| `StudyTimeRecord` | 依識別碼略過重送後保存 | 依計時條件產生並暫存 | — | — | — |
| `StatisticsPeriod` | 依期間加總與計數的唯讀查詢 | — | 期間的起訖與前一個期間、`contains`<br>規則：加總後四捨五入到分鐘 | 選擇期間並顯示 | — |
| `StudyTimeHistory` | 依語言加總全部紀錄的唯讀查詢，回傳毫秒 | — | 規則：加總後四捨五入到分鐘 | 以小時與分鐘顯示 | — |
| `VocabularySize` | 計算總數、已熟練與記憶中 | — | 已熟練與記憶中的數量，規則：總數為兩者相加 | 顯示 | — |
| `ShadowingRecord` | 依識別碼略過重送後保存（20261221-205519/R-07） | 計入時產生並交給背景服務暫存（20261221-205519/R-07） | — | — | — |
| `ShadowingHistory` | 依語言計數全部紀錄、依期間計數的唯讀查詢 | — | 期間句數與總句數的型別 | 顯示「跟讀 {N} 句」與總跟讀句數 | — |
| `ShadowingStatus` | — | `Shadowing` 實作 | port 定義 | 永遠未開啟的實作 | — |
| `ReviewCard` | 由單字庫項目、複習進度與標音組成 | — | 卡片的識別、已選擇次數與顯示的內容的型別，含標音 | 顯示與送出選擇 | — |
| `ReviewAnswer` | 收到的識別碼、忘記或記得、已選擇次數與時刻，並判斷是否計入（20261225-153844/R-02） | — | — | 每次選擇產生識別碼與時刻，重試時沿用（20261225-153844/R-01、20261225-153844/R-02） | — |
| `ReviewOutcome`、`ReviewStatus` | 全部資料與規則 | — | 有沒有計入、要不要詢問、張數的型別 | 顯示 | — |
| `VoiceChoice` | 保存每種學習語言的一個選擇，沒有紀錄就是自動 | 經由 `packages/core/` | 語音的識別與名稱、是不是自動 | 顯示與送出選擇 | — |
| `Transcription` | 查出種類、全部念法與順序 | 經由 `packages/core/` | 種類與念法的型別 | 經由 `packages/core/` | — |
| `TranscriptionReading` | 一種念法的內容與標示，並決定有沒有標示 | 經由 `packages/core/` | 內容與標示的型別 | 經由 `packages/core/` | — |
| `TranscriptionKind`、`TranscriptionLabel` | 列舉值 | 經由 `packages/core/` | 列舉值 | 經由 `packages/core/` | — |
| `InterfaceTexts` | 決定介面語言並補字後的結果 | 經由 `packages/core/`；另保存最近一次的內容 | 依代號取得已補字的文字，都沒有時用備用文字（`textOf`） | 經由 `packages/core/`；另保存上次的內容 | — |
| `InterfaceTextSource` | 回覆目前母語的介面文字 | 以 API 取得的實作 | port 定義 | 以 API 取得的實作 | — |
| `InterfaceText` | 代號、內容與變動內容；和原文比對（`hasSamePlaceholdersAs`） | 經由 `packages/core/` | 代號、內容與所屬語言；放入變動內容並套用語序與單複數（`display`，20261225-153802/R-01） | 經由 `packages/core/` | — |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：解釋面板（等待 AI 解釋時維持開啟與不換詞、自己播放影片時關閉、發音按鈕與它的說明、標音） | 前端 | MOD | FR-001～FR-009、FR-011～FR-016、NFR-001、NFR-002、NFR-004～NFR-006 |
| UI-02 | 網站：複習頁（卡片正面與背面的標音、以選的語音發音、展開的解釋移除原本的音標） | 前端 | MOD | FR-010～FR-016、NFR-004～NFR-006 |
| UI-03 | 網站：單字庫頁（展開的解釋改用 KK 音標） | 前端 | MOD | FR-012、FR-014、FR-016、NFR-004、NFR-005 |
| UI-04 | 網站：設定頁（語音的選單、試聽、儲存、新增語音的提問與步驟、沒有語音與選的語音不見時的說明） | 前端 | MOD | FR-015～FR-021、NFR-002、NFR-005、NFR-006 |
| API-01 | 查詢解釋 API（回覆選取內容的標音，移除英文原本的音標） | 後端 | MOD | FR-009、FR-011～FR-014、FR-016、NFR-003、NFR-004 |
| API-02 | 複習 API（卡片附上標音） | 後端 | MOD | FR-010～FR-013、FR-016、NFR-003、NFR-004 |
| API-03 | 單字庫 API（一個項目的解釋附上標音，移除英文原本的音標） | 後端 | MOD | FR-011～FR-014、FR-016、NFR-003、NFR-004 |
| API-04 | 設定 API（取得與更改每種學習語言的語音選擇） | 後端 | MOD | FR-015、FR-016、FR-017 |
| DB-01 | 標音資料表（語言、比對鍵、念法、可沒有的時態或詞性標示與順序，以及每種語言已寫入的資料識別；不同寫法的比對鍵相同時先合併） | 資料庫端 | ADD | FR-009～FR-013、NFR-003 |
| DB-02 | 語音選擇資料表（每種學習語言一個） | 資料庫端 | ADD | FR-015、FR-017 |
| DB-03 | 辭典資料表（英文原本的音標停用，欄位保留供退回先前版本） | 資料庫端 | MOD | FR-014 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`data-correctness.md`（沒有這份檔案時略過）、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-04）**

- 分析重點：
  - 畫面要符合 `specs/truth/ui/DESIGN.md` 這次新增的發音按鈕、標音與語音設定，並與使用者已確認的原型 `ui/prototype/pronunciation.html` 一致。
  - 等待 AI 解釋的期間從什麼時候開始、什麼時候結束；期間內滑鼠離開、停在別的詞、點選、拖曳、字幕換句、使用者自己播放影片、按發音、按關閉與按重試各有什麼反應；結束時滑鼠在面板內、在外面、在另一個詞上各怎麼接回原本的規則。
  - 發音按鈕在可以念、念的途中、沒有語音、失敗與語音清單晚到時的呈現，面板關閉、換詞與離開頁面時怎麼停止。
  - 標音在載入中、查不到、多種念法（有標示與沒有標示）、內容很長與不同語言時的呈現。
  - 語音選單的內容與順序、選擇與儲存的狀態、試聽與停止、選的語音不見、只有線上語音、沒有語音、尚未選擇學習語言時的呈現；新增語音的提問什麼時候自動展開。
  - 每個操作需要後端提供哪些資料與動作，插件什麼時候重新取得語音的選擇（連續取得與取得失敗時依 `data-correctness.md`），哪些只在瀏覽器內完成。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

**Wave 2 — 後端（API-01～API-04）**

- 分析重點：
  - 滿足 Wave 1 顯示標音、取得與更改語音選擇需要的操作、請求與回應格式及錯誤回應。
  - 標音怎麼表示種類、一種以上的念法與每種念法可沒有的時態或詞性標示，讓之後增加語言時格式不變；查不到與查詢失敗時各回應什麼。
  - 移除英文原本的音標後，既有回應的哪些部分要改，加入單字庫用的日文讀音會不會受影響。
  - 語音的選擇改回自動、語言不正確與內容過長時的回應；重送時的回應依 `data-correctness.md`。
  - 每個操作需要讀寫哪些資料。
- 相依：Wave 1 前端的產出
- 委派：開 1 個 sub-agent，分別分析後端。

**Wave 3 — 資料庫端（DB-01～DB-03）**

- 分析重點：
  - 滿足 Wave 2 各操作讀寫的資料需要哪些欄位、主鍵、限制與索引；一個字多種念法與各自的標示怎麼保存與排序，之後增加語言時資料表不變。
  - 標音資料（含標示檔與更正清單）的識別怎麼保存，讓啟動時能判斷要不要更新；選擇語音與啟動時更新標音的保護依 `data-correctness.md`。
  - 辭典停用原本的音標怎麼處理，已匯入的辭典要不要重新匯入。
  - 使用者已在使用：遷移前的備份、遷移怎麼安全執行與還原，沒有語音選擇的既有資料怎麼視為自動。
- 相依：Wave 2 後端的產出
- 委派：開 1 個 sub-agent，分別分析資料庫端。

共盤點 3 個端點、11 個介面、3 個 Wave，介面之間沒有循環依賴。
