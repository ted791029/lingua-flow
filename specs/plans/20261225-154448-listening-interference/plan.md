# 實作計畫：LinguaFlow 聽力干擾

**Plan**：`20261225-154448-listening-interference` | **日期**：2026-12-25 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261225-154448-listening-interference/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261225-154448-listening-interference/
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
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（20261125-220826/R-05）、兩套字型的 OFL-1.1（20261218-234241/R-07），to-words 的授權（20261221-205519/R-04），噪音只留咖啡廳人聲的來源與授權（FR-010、R-04）

apps/
├── backend/
│   ├── pom.xml
│   ├── Dockerfile           # 三階段：建置網站 → 建置後端 → 執行（20261218-234241/R-10）
│   └── src/
│       ├── main/
│       │   ├── java/linguaflow/
│       │   │   ├── LinguaFlowApplication.java   # 進入點；--import-dictionary 時改走辭典匯入命令
│       │   │   ├── config/                      # 組裝：把 adapter 注入 port（含組成 VocabularyBook）；錯誤回應；資料庫準備好前的狀態
│       │   │   ├── shared/domain/               # 跨上下文共用的值物件：Language、比對鍵
│       │   │   ├── settings/
│       │   │   │   ├── domain/                  # Settings、LanguagePreference 的規則、repository 介面
│       │   │   │   ├── application/             # 更改母語、選擇學習語言的用例
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作
│       │   │   ├── lookup/
│       │   │   │   ├── domain/                  # DictionaryExplanation、AiExplanation、ExplanationContext 的後端資料、Dictionary port（含 import、isImported）
│       │   │   │   ├── application/             # ExplanationQuery 的後端部分：查詢辭典、請 AI 解釋、取原形與讀音
│       │   │   │   │   └── port/                # AiService、JapaneseTokenizer
│       │   │   │   └── adapter/
│       │   │   │       ├── web/                 # REST 控制器
│       │   │   │       ├── dictionary/          # ecdict/、wiktionary/：EcdictDictionary、WiktionaryDictionary
│       │   │   │       ├── ai/claude/           # ClaudeAiService
│       │   │   │       ├── tokenizer/kuromoji/  # KuromojiTokenizer
│       │   │   │       └── dictionaryimport/    # 辭典匯入的一次性命令，只呼叫 Dictionary.import
│       │   │   ├── vocabulary/
│       │   │   │   ├── domain/                  # VocabularyBook、VocabularyEntry、ExampleSentence、VocabularyCandidate、VocabularySize、repository 介面
│       │   │   │   ├── application/             # 加入、切換狀態（含已熟練切回記憶中時存例句）、修改翻譯、刪除的用例
│       │   │   │   │   └── port/                # 唯讀查詢：依類型分頁的列表與兩個類型的筆數、整份單字庫、詞彙量
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   ├── studytime/
│       │   │   │   ├── domain/                  # StudyTimeRecord、repository 介面
│       │   │   │   ├── application/             # 接收補送紀錄的用例
│       │   │   │   │   └── port/                # 唯讀查詢：依期間加總、依語言加總全部紀錄
│       │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   │   └── shadowing/
│       │   │       ├── domain/                  # ShadowingRecord、repository 介面
│       │   │       ├── application/             # 接收跟讀紀錄的用例，以識別碼略過重送（20261221-205519/R-07）
│       │   │       │   └── port/                # 唯讀查詢：依期間計數、依語言計數全部紀錄（ShadowingHistory）
│       │   │       └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   └── resources/
│       │       ├── application.yml              # 監聽位址、資料庫主機與網站目錄可由環境變數覆寫（20261218-234241/R-10）
│       │       └── db/migration/                # Flyway 遷移：使用者資料（含跟讀紀錄）與辭典
│       └── test/
│           ├── java/linguaflow/
│           │   ├── architecture/                # ArchUnit 架構測試：分層與上下文依賴
│           │   ├── backend/                     # 後端 feature 的 step 與測試入口
│           │   ├── database/                    # 資料庫 feature 的 step 與測試入口
│           │   └── support/                     # 測試資料清除、假 Claude API
│           └── resources/                       # 測試設定、小型固定辭典
├── extension/
│   ├── package.json         # 相依加入 to-words（20261221-205519/R-04）
│   ├── wxt.config.ts        # web_accessible_resources 含字型檔（20261218-234241/R-07）與噪音音檔（20261223-190509/R-03）；權限加入 alarms（20261221-205519/R-07）
│   ├── tsconfig.json
│   ├── public/dict/         # 日文分詞辭典檔
│   ├── tools/noise/         # 製作咖啡廳人聲音檔的腳本、來源網址與原始檔的 SHA-256；以容器執行 FFmpeg，不隨插件打包（R-04）
│   └── src/
│       ├── entrypoints/     # 只做組裝：page.ts、content/、background.ts（背景服務另負責跟讀紀錄的暫存與定時補送，20261221-205519/R-07）
│       ├── domain/          # SubtitleTrack、SubtitleSentence、DisplaySentence、CaptionSegment、WordTiming、ExplanationContext、PluginDisplaySettings（含快速切換、聽力干擾、模糊程度與噪音音量的設定，以及由舊的背景噪音開關換算選項，R-03）、ListeningInterference、PluginSwitch、AudioTrack、TabArbiter、TranslationStatus 的規則，標色的比對與加入區的判定；跟讀：ShadowingSentence（跟讀句的範圍與停下的時間點）、AnswerComparison（可接受寫法與對應，20261221-205519/R-04）、ShadowingCounter、ShadowingResult、ShadowingRecord、SelfCheckReason、ShadowingAction、RecordingStatus、ShadowingCondition
│       ├── application/     # BilingualSubtitle、HoverPause、StudyTimer、UnsentStudyTime、VocabularyMarker（標色）、插件持有的單字庫、加入區的用例；QuickSwitch（快速切換）、BackgroundNoise（噪音）、VideoBlur（影片聲音的模糊）；跟讀：Shadowing（狀態機，20261221-205519/R-05）、Recording（續接與 60 秒，20261221-205519/R-02）、UnsentShadowing
│       │   └── port/        # JapaneseTokenizer、ShadowingSink、AnswerComparer（介面定義在 domain/，port 重新匯出）、LanguagePreference、ExplanationPanel（介面定義在 packages/core/，port 重新匯出）、Playback、CaptionFeed、SubtitleScreen、MarkScreen、MarkedWords、ServiceStatus、StudyTimeStore、TabCoordinator、儲存；QuickSwitchScreen、NoiseScreen、VideoVolume、NoiseOutput、BlurScreen、VideoSound；跟讀：SpeechRecognizer、Microphone、ShadowingScreen、ShadowingStore、ShadowingSwitch
│       ├── adapter/
│       │   ├── youtube/     # YouTube：字幕事件與每個字的時間、播放器（播放位置、緩衝、音量與靜音）、控制列插入點；在 window 的捕獲階段接收按鍵並攔下要處理的按鍵（20261223-190509/R-01、20261221-205519/R-06）（YouTube 的選擇器集中於此）
│       │   ├── api/         # 呼叫後端的 API 用戶端與回應型別；實作 StudyTimeStore、ShadowingStore
│       │   ├── storage/     # chrome.storage 的開關、顯示字幕翻譯、快速切換與聽力干擾的設定、暫存與快取；讀取舊的背景噪音設定（R-03）
│       │   ├── messaging/   # 頁面環境、內容腳本、背景服務的訊息；PageCaptionFeed 在內容腳本端實作 CaptionFeed；背景服務協調多分頁的學習時間；內容腳本把計入的跟讀紀錄交給背景服務（實作 ShadowingSink，20261221-205519/R-07）
│       │   ├── translator/chrome/   # ChromeTranslator
│       │   ├── tokenizer/kuromoji/  # KuromojiTokenizer：日文詞的合併與分詞
│       │   ├── speech/webspeech/    # WebSpeechRecognizer：瀏覽器內建的語音辨識，辨識語言標籤的對照（20261221-205519/R-01、20261221-205519/R-03）
│       │   ├── microphone/          # BrowserMicrophone：getUserMedia 取得音軌與錯誤的分辨（20261221-205519/R-01）
│       │   ├── noise/               # BrowserNoiseOutput：以 Web Audio API 讀取、解碼、循環播放與調整噪音
│       │   │   └── audio/           # 咖啡廳人聲的 Opus 音檔，隨插件打包（R-04）
│       │   ├── video-sound/         # BrowserVideoSound：以 Web Audio API 接上影片的聲音，在原聲與模糊之間切換，依模糊程度決定截止頻率與補償；兩個版本共用的音訊圖（R-01、R-02）
│       │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址、噪音音檔的讀取、影片聲音的接入
│       │   └── platform-test/   # 測試版的假模組：時鐘、翻譯器、服務網址，假麥克風與假語音辨識（20261221-205519/R-08）；量測噪音與影片聲音的輸出，並讓讀取音檔與接入影片聲音失敗和恢復（R-05）
│       └── ui/              # PluginUi：持有畫面內容，把控制列、字幕、解釋面板與設定面板的操作轉達給用例，並實作 SubtitleScreen、MarkScreen、PanelDisplay、ExplanationDisplay、VocabularyActionDisplay、PointerPosition、ShadowingScreen、QuickSwitchScreen、NoiseScreen、BlurScreen；KeyMode 與它的具體類別：依目前的按鍵模式處理按鍵；控制列（插件按鈕組、ShadowingButton）、設定面板、字幕、解釋面板、跟讀的提示與按鈕列、跟讀結果、錄音指示的 React 元件、樣式（照原型移植）；介面文字一律以代號向 InterfaceTextKeeper 取得（20261225-153802/NFR-009）；字型註冊
└── website/
    ├── package.json
    ├── vite.config.ts       # 開發時轉發 API 請求
    ├── index.html
    └── src/
        ├── main.tsx         # 組裝；載入兩套字型
        ├── adapter/
        │   ├── api/         # 呼叫後端的 API 用戶端與回應型別，實作 packages/core/ 的 port（含跟讀句數的查詢）
        │   └── translator/chrome/   # ChromeTranslator
        └── ui/              # Website：網站的畫面內容，處理單字的解釋、語言設定的儲存與統計的顯示，實作 PanelDisplay、ExplanationDisplay；共用版面與側邊選單、首頁（統計，含跟讀句數）、單字庫（單字與片語分頁）、設定頁、元件、hooks、樣式（照原型移植）；介面文字一律以代號向 InterfaceTextKeeper 取得

packages/
└── core/
    ├── package.json         # 執行期相依只有 intl-messageformat（20261225-153802/R-01）
    ├── tsconfig.json        # lib 不含 DOM，不載入 chrome 型別
    ├── shared/              # 後端與前端共用的資料檔，只有一份
    │   ├── native-languages.json   # 母語可選的語言與順序
    │   └── translations/    # 5 種內建語言的翻譯檔，每種語言一份；繁體中文同時是備用文字與代號的基準（20261225-153802/R-02）；聽力干擾的文字加在這裡，舊的背景噪音開關與種類的文字刪除
    └── src/
        ├── domain/          # Language、比對鍵、Selection、Word、DictionaryExplanation、AiExplanation、EntryType、MasteryStatus、Script、StatisticsPeriod（含 contains）、PeriodUnit、StudyTimeHistory、ShadowingHistory、VocabularySize、顯示句與上下文在前端共用的型別
        └── application/     # ExplanationView、ExplanationQuery、VocabularyCollector 的用例，插件與網站共用的 Settings（取得的母語與學習語言）
            └── port/        # 辭典查詢、AiService、MachineTranslator、PanelDisplay、ExplanationDisplay、PointerPosition、VocabularyActionDisplay、ExplanationPanel、ShadowingStatus、LanguagePreference

tests/
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts # 讀取 frontend 端點的 feature
│   ├── steps/
│   ├── drivers/
│   ├── support/             # 假 YouTube 頁面（控制列、每個字的時間、Space 切換播放，20261221-205519/R-08；音量與響度標準化、緩衝、搜尋框、360 度影片的按鍵，20261223-190509/R-05；影片帶高低兩個固定音，R-05）、服務轉送器、資料庫清除、辭典匯入命令的執行（20261218-234241/R-10）；每個 worker 各用一套後端、資料庫、轉送器與假 Claude
│   ├── fixtures/            # 字幕、音軌與影片的固定資料（含說話停頓、短句、只有音效說明的字幕，20261221-205519/R-08）；假語音辨識依時間傳回的文字
│   └── perf/                # 效能與聲音量測腳本（噪音的循環接點、各種模糊程度前後的響度與峰值、更換選項與調整模糊程度的反應時間、100 次更換，R-05；含 20261221-205519/SC-001～20261221-205519/SC-003，20261221-205519/R-08）
├── test-data/               # 兩端各寫一份的規則共用的測試資料；先前的 plan 規劃，目前尚未建立，本 plan 沒有新增這種規則
│   ├── language.json        # 語言歸類（20261125-220826/R-04）
│   └── match-key.json       # 單字比對鍵（20261125-220826/R-04）
└── tools/
    ├── check-compose-start.mjs   # 實際啟動一次 Docker，檢查啟動、停止、資料保留與只限本機存取（20261218-234241/R-10）
    ├── cucumber-to-behave-json.mjs
    └── repeat-acceptance.sh
```

**結構決策**：
- 根層的 `apps/`、`packages/` 是產品程式；`tests/` 與 `apps/backend/src/test/` 是測試。
- 沿用既有的後端、插件、網站三端，加上插件與網站共用的 `packages/core/`，以 npm workspaces 管理，不新增 workspace 與端點。這次的產品程式只改插件：聽力干擾只在 YouTube 影片頁使用，設定只在插件、不得出現在網站（FR-015），LinguaFlow 服務無法連線時也要照常可用（FR-019）。
- 新增 `apps/extension/src/adapter/video-sound/`：接入影片聲音與切換模糊的方式都放在這裡，何時模糊、無法使用時顯示什麼的規則留在 `application/VideoBlur`，不靠人耳就能驗證規則（NFR-007）。它和 `adapter/noise/` 分開，兩者各用自己的音訊環境，噪音停止時的暫停不會讓影片停住（R-02）。
- 移除 `domain/NoiseType`、白噪音、街道與雨聲的音檔與它們的製作步驟，只留咖啡廳人聲（FR-006、FR-010、R-04）。
- 跟讀的流程、比對與計入都在插件執行，錄音與辨識不傳給 LinguaFlow 服務（20261221-205519/NFR-003）；後端的 `shadowing/` 只保存跟讀紀錄並計數（20261221-205519/R-07）。
- 模糊前後的響度與峰值、反應時間與連續更換，以 `tests/e2e/perf/` 的量測腳本檢查，不寫成 feature（NFR-001、NFR-002、NFR-004、R-05）。

**主圖名稱的別名**：

| 主圖名稱 | 端點 | 程式名稱 | 理由 |
|---|---|---|---|
| `Browser` | 插件 | `AudioContext` | 主圖標 `«C11、C13 Adaptee»`，瀏覽器以 Web Audio API 的 `AudioContext` 提供發出與處理聲音的能力 |
| `Dictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `EcdictDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `WiktionaryDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `Kuromoji` | 插件、後端 | `Tokenizer` | 主圖標 `«C8 Adaptee»`，插件的套件 `@sglkc/kuromoji` 與後端的套件 `kuromoji-ipadic` 提供的型別名稱都是 `Tokenizer` |
| `MediaDevices` | 插件 | `mediaDevices` | 主圖標 `«C10 Adaptee»`，瀏覽器以 `navigator.mediaDevices` 提供這個物件，程式直接使用它 |

依賴方向與分層：
- 三端依乾淨架構分層，依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`。插件與網站另外依賴 `packages/core/`，`packages/core/` 不依賴任何一端。
- 後端的 `domain/` 不引用 Spring、JPA（`jakarta.persistence`）與 Jackson。
- 插件與 `packages/core/` 的 `domain/`、`application/` 不引用 React、WXT、`chrome`／`browser` API 與 DOM；跟讀用到的 `navigator.mediaDevices`、`SpeechRecognition` 也只在 `adapter/`。
- JPA 實體只放在後端的 `adapter/`，由 adapter 和領域物件互相轉換；呼叫後端用的請求與回應型別只放在前端的 `adapter/`。
- 網站只有 `adapter/` 與 `ui/`，業務規則一律透過 `packages/core/` 的用例。
- 插件的控制列按鈕、設定面板、跟讀的按鈕與按鍵標示、找出滑鼠下的詞、拖曳選取與面板定位只在 `ui/` 與 `adapter/youtube/`，規則（顯示句、顯示字幕翻譯、快速切換到哪一句、噪音何時出聲、影片何時模糊、停留開啟與自動關閉、跟讀的停下、比對與計入）在 `domain/`、`application/` 與 `packages/core/`。這樣 YouTube 改版或畫面改變時不必改規則（C-DREQ-01-5、C-DREQ-01-6）。

後端上下文：
- 依 `settings`、`lookup`、`vocabulary`、`studytime`、`shadowing` 五個限界上下文分目錄。
- 上下文依賴：
  - `vocabulary` → `lookup`：加入時取翻譯、原形與日文讀音。
  - `vocabulary` → `settings`：取母語與學習語言。
  - `lookup` → `settings`：取母語。
  - `studytime` → `settings`：取學習語言。
  - `shadowing` → `settings`：取學習語言（20261221-205519/FR-032、20261221-205519/FR-037）。
- 沒有循環。上下文之間只呼叫對方 `application/` 的用例或唯讀 port；`shadowing` 與 `studytime` 互不依賴，跟讀紀錄與學習時間分開保存（20261221-205519/R-07）。

寫入與唯讀查詢：
- 寫入一律經領域物件：加入單字庫、切換狀態（已熟練切回記憶中時由 `VocabularyEntry.addExample` 存例句）、修改翻譯、刪除項目、更改母語、選擇學習語言、接收學習時間紀錄、接收跟讀紀錄、匯入辭典。
- 唯讀查詢走唯讀 port：
  - `vocabulary/application/port/`：依類型分頁的單字庫列表與兩個類型的筆數、插件取得整份單字庫、詞彙量。
  - `studytime/application/port/`：學習時間統計與總學習時數。
  - `shadowing/application/port/`：依期間的跟讀句數與總跟讀句數，由資料庫即時計數（20261221-205519/R-07）。
- 不使用領域事件、CQRS 與事件溯源。
- 單字、翻譯、狀態與例句的更新在用例以同一個交易完成。
- 插件把翻譯器、時鐘與媒體取樣、服務網址、麥克風與語音辨識、噪音音檔的讀取與影片聲音的接入放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯、真實 AI 與真實語音辨識服務的環境下重複驗證（20261221-205519/NFR-011、NFR-007）。
- 聽力干擾與快速切換的設定只寫進插件的 `chrome.storage.local`，不經過後端，也沒有新的唯讀查詢（FR-015、20261223-190509/FR-022）。

主圖類別的實作形式：
- 主圖的每個類別在下方模組對照列出的端，都以同名的類別、介面或型別實作，主圖的操作以同名的方法實作，沒有以其他形式實作的類別；名稱不同的列在「主圖名稱的別名」。第三方類別（主圖標 Adaptee）除外。
- 主圖標 Adaptee 的 6 個第三方類別由套件或瀏覽器提供，專案不宣告同名的類別，實際名稱和主圖不同的 `Kuromoji`、`MediaDevices`、`Browser` 列在「主圖名稱的別名」；只有轉接它的 Adapter 可以使用，其他類別一律透過 port：
  - `AnthropicClient`：Claude API 的官方 Java SDK，由 `ClaudeAiService` 轉接（20261125-220826/R-07）。
  - `Translator`：Chrome 內建的翻譯，由插件與網站各自的 `ChromeTranslator` 轉接（20261125-220826/R-10）。
  - `Kuromoji`：斷詞套件 kuromoji 的 `Tokenizer`，由插件與後端各自的 `KuromojiTokenizer` 轉接（20261125-220826/R-12）。
  - `SpeechRecognition`：瀏覽器內建的語音辨識，由 `WebSpeechRecognizer` 轉接（20261221-205519/R-01）。
  - `MediaDevices`：瀏覽器的 `navigator.mediaDevices`，由 `BrowserMicrophone` 轉接；`WebSpeechRecognizer` 也向它取得收音的音軌（20261221-205519/R-01）。
  - `Browser`：瀏覽器的 Web Audio API，由 `BrowserNoiseOutput` 轉接發出噪音，由 `BrowserVideoSound` 轉接影片聲音的模糊（20261223-190509/R-03、R-01）。
- 對應由 implement 的主圖檢查自動比對：專案自己的類別找不到同名對應、或只有宣告而沒有程式使用時失敗，第三方類別在轉接它的 Adapter 沒有用到時失敗；專案不另外建立檢查。
- 按鍵只有一個處理入口 `PluginUi.pressKey`：
  - `adapter/youtube/` 接收頁面的按鍵並交給它，它回答要處理時才攔下，不讓 YouTube 收到（20261223-190509/FR-007、20261223-190509/R-01）。
  - 正在輸入文字、按著修飾鍵與按住不放由 `PluginUi.pressKey` 判斷（20261223-190509/FR-005、20261223-190509/FR-006），其他的交給目前的 `KeyMode` 決定要不要處理與執行什麼操作。
  - `QuickSwitch.isTriggerable` 只判斷開關、字幕與廣告（20261223-190509/FR-005、20261223-190509/FR-021），不判斷輸入文字與修飾鍵，`application/` 因此不必認得鍵盤。
  - `KeyMode` 與它的具體類別放在 `apps/extension/src/ui/`，由 `entrypoints/` 建立後交給 `PluginUi`。
- 介面 `QuickSwitchScreen`、`NoiseScreen`、`BlurScreen` 由 `PluginUi` 實作，`ExplanationPanel` 定義在 `packages/core/`、由 `ExplanationView` 實作，`VideoVolume` 由 `YouTube` 實作，`NoiseOutput` 由 `BrowserNoiseOutput` 實作，`VideoSound` 由 `BrowserVideoSound` 實作。
- `ShadowingSwitch` 是插件的 port，由 `Shadowing` 實作，讓 `VideoBlur` 與 `BackgroundNoise` 得知跟讀的開關是否開啟；它和 `ShadowingStatus` 不同，跟讀暫停作用時仍回答開啟（FR-017）。
- 單字庫的 `MarkedWords` 在插件由持有整份單字庫的 `SyncedVocabulary` 實作：插件只有取得設定時的內容與加入、切換後的結果，`VocabularyBook` 的規則在後端。
- `ShadowingStatus` 是 `packages/core/` 的 port，由插件的 `Shadowing` 實作，讓 `ExplanationView`、`VocabularyMarker` 與 `BilingualSubtitle` 得知跟讀是否開啟（20261221-205519/FR-013）；網站沒有跟讀，組裝時給一個永遠回報未開啟的實作。

五種外部服務只能透過 port 使用，抽換時新增 adapter 子目錄並改組裝（`config/`、`entrypoints/`、`main.tsx`）：

| 服務 | 所在端 | port | 正式 adapter |
|---|---|---|---|
| 辭典 | 後端 | `lookup/domain/Dictionary.java` | `lookup/adapter/dictionary/ecdict/`、`lookup/adapter/dictionary/wiktionary/` |
| AI 解釋 | 後端 | `lookup/application/port/AiService.java` | `lookup/adapter/ai/claude/` |
| 機器翻譯 | 插件、網站 | `packages/core/src/application/port/MachineTranslator.ts` | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` |
| 日文斷詞 | 插件、後端 | `apps/extension/src/application/port/JapaneseTokenizer.ts`、`lookup/application/port/JapaneseTokenizer.java` | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` |
| 語音辨識 | 插件 | `apps/extension/src/application/port/SpeechRecognizer.ts` | `apps/extension/src/adapter/speech/webspeech/`（C-DREQ-01-8） |

模組對照：
- 模組見 `specs/truth/domain/ood-linguaflow-architecture.json`。
- 後端目錄相對於 `apps/backend/src/main/java/linguaflow/`。

| 模組 | 端 | 目錄 | 理由 |
|---|---|---|---|
| L0S 設定與語言 | 後端、插件、`packages/core/`、網站 | 後端：`settings/domain/`、`shared/domain/`<br>插件：`apps/extension/src/domain/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>網站：`apps/website/src/adapter/api/` | 設定保存在後端（20261125-220826/FR-057）<br>插件在服務無法連線時仍要比對語言（20261125-220826/FR-058）<br>`LanguagePreference` 與取得的 `Settings` 給插件與網站共用的解釋檢視使用<br>`ShadowingStatus` 給插件與網站共用的解釋檢視使用（20261221-205519/FR-013） |
| L0Q 查詢解釋 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/` | 辭典與 AI 由後端查詢（20261125-220826/R-05、20261218-234241/R-02）<br>插件與網站共用查詢規則（20261125-220826/R-20） |
| L0V 單字庫 | 後端、插件、`packages/core/`、網站 | 後端：`vocabulary/domain/`、`vocabulary/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 單字庫保存在後端（20261218-234241/FR-009）<br>插件標色，跟讀開啟時不依單字庫標色（20261221-205519/FR-013） |
| L0T 學習時間 | 後端、插件、`packages/core/`、網站 | 後端：`studytime/domain/`、`studytime/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件計時與暫存補送（20261125-220826/FR-047～20261125-220826/FR-052）<br>後端保存與加總（20261125-220826/FR-053）<br>`StatisticsPeriod.contains` 判斷紀錄屬於哪個期間（20261221-205519/FR-032） |
| L0P 插件的字幕與學習輔助 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/`、`apps/extension/src/application/port/` | 只在影片頁發生：顯示句、顯示字幕翻譯、快速切換、噪音、影片聲音的模糊與它們的設定（FR-001～FR-009、FR-013～FR-018、R-01～R-04、20261223-190509/R-02）、跟讀時不顯示原文與翻譯（20261221-205519/FR-004）、`TranslationStatus`（20261221-205519/FR-007） |
| L0E 解釋檢視 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/` | 插件與網站共用（20261125-220826/R-20）<br>跟讀開啟時不能開啟面板（20261221-205519/FR-013） |
| L0R 跟讀 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/`、`apps/extension/src/application/port/` | 逐句停下的狀態機（20261221-205519/FR-003、20261221-205519/R-05）、比對（20261221-205519/FR-019、20261221-205519/FR-020、20261221-205519/R-04）、錄音的續接（20261221-205519/FR-022、20261221-205519/R-02）與計入（20261221-205519/FR-029、20261221-205519/R-07）都在插件；錄音不得傳給服務（20261221-205519/NFR-003） |
| L0C 跟讀句數 | 後端、插件、`packages/core/`、網站 | 後端：`shadowing/domain/`、`shadowing/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件產生紀錄並暫存補送（20261221-205519/FR-031、20261221-205519/R-07）<br>後端保存、略過重送與計數（20261221-205519/FR-031、20261221-205519/FR-032、20261221-205519/R-07）<br>`ShadowingHistory` 的期間與總數規則在 `packages/core/`，網站不寫規則（20261221-205519/FR-032、20261221-205519/FR-037）<br>網站首頁顯示跟讀句數（20261221-205519/FR-032） |
| L0I 介面文字 | 後端、`packages/core/`、插件、網站 | 後端：`interfacetext/domain/`、`interfacetext/application/`、`interfacetext/adapter/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>插件：`apps/extension/src/adapter/api/`、`apps/extension/src/adapter/storage/`<br>網站：`apps/website/src/adapter/api/`、`apps/website/src/adapter/storage/` | 決定介面語言、補字、檢查與匯入在後端（20261225-153802/FR-001、20261225-153802/FR-004、20261225-153802/FR-013～20261225-153802/FR-020）<br>套用變動內容與保留的規則由插件與網站共用（20261225-153802/FR-003、20261225-153802/FR-011、20261225-153802/FR-012、20261225-153802/R-01、20261225-153802/R-03）<br>插件與網站各自取得與儲存（20261225-153802/FR-009、20261225-153802/FR-011） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫，匯入是手動命令（20261125-220826/R-05） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（20261125-220826/R-16） |
| P3 機器翻譯插件 | 插件、網站 | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（20261125-220826/R-10） |
| P4 日文斷詞插件 | 插件、後端 | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` | 插件分詞，跟讀以詞計算短句（20261221-205519/FR-036、20261125-220826/R-12）；後端取原形與讀音（20261125-220826/R-06） |
| P5 YouTube 讀取插件 | 插件 | `apps/extension/src/adapter/youtube/` | 讀取播放器、字幕、控制列、播放位置與音量，接收並攔下按鍵（20261223-190509/R-01、20261223-190509/R-03、20261221-205519/R-05、20261221-205519/R-06） |
| P6 語音辨識插件 | 插件 | `apps/extension/src/adapter/speech/webspeech/` | 瀏覽器內建的語音辨識只能在內容腳本使用（20261221-205519/R-01、20261221-205519/R-03） |
| A1 插件畫面 | 插件 | `apps/extension/src/ui/` | 畫在播放器與控制列上，並依目前的按鍵模式處理按鍵；設定面板的聽力干擾（FR-005、FR-007、FR-013、FR-017、20261223-190509/R-01、20261221-205519/FR-005、20261221-205519/FR-034、20261221-205519/R-06） |
| A2 網站畫面 | 網站 | `apps/website/src/ui/` | 網站首頁的跟讀句數（20261221-205519/FR-032、20261221-205519/FR-037） |
| A3 本機服務 | 後端、插件 | 後端：`config/`、各上下文的 `adapter/`<br>插件：`apps/extension/src/adapter/api/` | 保存與連線（20261125-220826/FR-057、20261125-220826/FR-058）；跟讀紀錄的送出（20261221-205519/FR-031） |
| A4 麥克風 | 插件 | `apps/extension/src/adapter/microphone/` | `getUserMedia` 只能在內容腳本使用，並分辨沒有權限、沒有麥克風與拔除（20261221-205519/FR-016、20261221-205519/FR-023、20261221-205519/R-01） |
| A5 瀏覽器的聲音輸出 | 插件 | `apps/extension/src/adapter/noise/`、`apps/extension/src/adapter/video-sound/` | 噪音與影片聲音的模糊只能在播放影片的分頁中由瀏覽器處理，音檔隨插件提供（FR-006、NFR-005、R-01、R-02、20261223-190509/R-03） |

跨端概念：

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤<br>規則：地區不同視為同一種語言 | 經由 `packages/core/`；跟讀另對照辨識語言標籤（20261221-205519/R-03） | 語言標籤與文字<br>規則：地區不同視為同一種語言 | 經由 `packages/core/` | `tests/test-data/language.json`（20261125-220826/R-04） |
| `Settings` | 全部資料與規則 | 母語與學習語言的快取 | 取得的母語與學習語言（實作 `LanguagePreference`） | 顯示與送出設定 | — |
| `VocabularyEntry` | 全部資料與規則 | 經由 `packages/core/`：文字、語言、狀態、類型 | 比對用的欄位 | 列表顯示用的欄位 | `tests/test-data/match-key.json`（20261125-220826/R-04） |
| `MasteryStatus`、`EntryType` | 列舉值 | 經由 `packages/core/` | 列舉值 | 經由 `packages/core/` | — |
| `DictionaryExplanation` | 原形、解釋與截取後的翻譯 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `AiExplanation` | 向 AI 取得的內容 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `ExplanationQuery` | 查辭典、依顯示句與上下文請 AI 解釋 | 經由 `packages/core/` | 沒有辭典解釋時改用機器翻譯的規則 | 經由 `packages/core/` | — |
| `ExplanationContext` | 收到的上下文句子，只送給 AI 服務 | 全部資料與規則：由顯示句找出所屬字幕句與前後各一句 | 傳給查詢的型別 | — | — |
| `DisplaySentence` | 例句的原文 | 全部資料與規則：切法、出現與消失時間、所含的詞、有沒有對白 | 選取與面板需要的原文與詞的型別 | — | — |
| `JapaneseTokenizer` | 原形與讀音 | 分詞；跟讀以詞計算短句 | — | — | — |
| `StudyTimeRecord` | 依識別碼略過重送後保存 | 依計時條件產生並暫存 | — | — | — |
| `StatisticsPeriod` | 依期間加總與計數的唯讀查詢 | — | 期間的起訖與前一個期間、`contains`<br>規則：加總後四捨五入到分鐘 | 選擇期間並顯示 | — |
| `StudyTimeHistory` | 依語言加總全部紀錄的唯讀查詢，回傳毫秒 | — | 規則：加總後四捨五入到分鐘 | 以小時與分鐘顯示 | — |
| `VocabularySize` | 計算總數、已熟練與記憶中 | — | 已熟練與記憶中的數量，規則：總數為兩者相加 | 顯示 | — |
| `ShadowingRecord` | 依識別碼略過重送後保存（20261221-205519/R-07） | 計入時產生並交給背景服務暫存（20261221-205519/R-07） | — | — | — |
| `ShadowingHistory` | 依語言計數全部紀錄、依期間計數的唯讀查詢 | — | 期間句數與總句數的型別 | 顯示「跟讀 {N} 句」與總跟讀句數 | — |
| `ShadowingStatus` | — | `Shadowing` 實作 | port 定義 | 永遠未開啟的實作 | — |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：設定面板的聽力干擾（三個選項的選單、模糊程度與噪音音量的顯示與隱藏、沿用舊設定、無法使用的訊息與重試、跟讀時沒有作用的說明） | 前端 | MOD | FR-002、FR-005、FR-007～FR-009、FR-013～FR-017、FR-019、FR-020、NFR-007 |
| UI-02 | 插件：噪音的播放（只有咖啡廳人聲、依選項與跟讀開始和停止、音檔與授權清單） | 前端 | MOD | FR-006、FR-008、FR-010、FR-013、FR-014、FR-016～FR-020、NFR-003、NFR-004、NFR-005、NFR-007 |
| UI-03 | 插件：影片聲音的模糊（模糊與恢復原聲、准許出聲前維持原聲、跟著音量與播放速度、廣告與跟讀時的原聲、無法模糊與重新嘗試） | 前端 | ADD | FR-001～FR-005、FR-013、FR-014、FR-016～FR-020、NFR-001、NFR-002、NFR-004、NFR-005、NFR-007 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-03）**

- 分析重點：
  - 只有插件的設定面板改變，網站與播放器控制列不變；設定面板要依既有的原型更新，並符合 `specs/truth/ui/DESIGN.md`。
  - 選單的操作、鍵盤順序與焦點，選項改變時噪音音量出現與消失後的焦點，播放器較小時的捲動，以及文案與定位。
  - 兩種無法使用的訊息在更換選項、關閉插件開關、打開跟讀、暫停與重試時各自的狀態；一次只有一種干擾，所以最多只有一則訊息。
  - 跟讀開啟、暫停作用與關閉時，選單、噪音音量與說明的狀態，以及聲音何時恢復。
  - 沿用舊的背景噪音設定時，設定面板第一次顯示的內容。
  - 沒有畫面的部分，怎麼描述影片聲音是原聲或模糊、噪音是否播放與多大聲，讓測試不靠人耳判定，並能讓高斯模糊無法使用與恢復。
  - 快速切換的按鍵在焦點位於選單時的結果是否改變。
  - 每個操作是否需要後端或資料庫提供或保存資料；不需要時寫明只在瀏覽器內完成。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

共盤點 1 個端點、3 個介面、1 個 Wave，介面之間沒有循環依賴。
