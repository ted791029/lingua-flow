# 實作計畫：LinguaFlow 跟讀模式

**Plan**：`20261221-205519-shadowing-mode` | **日期**：2026-12-22 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261221-205519-shadowing-mode/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261221-205519-shadowing-mode/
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
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（20261125-220826/R-05）、兩套字型的 OFL-1.1（20261218-234241/R-07），加上 to-words 的授權（R-04）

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
│       │   │   └── shadowing/                   # 本 plan 新增
│       │   │       ├── domain/                  # ShadowingRecord、repository 介面
│       │   │       ├── application/             # 接收跟讀紀錄的用例，以識別碼略過重送（R-07）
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
│   ├── package.json         # 相依加入 to-words（R-04）
│   ├── wxt.config.ts        # web_accessible_resources 含字型檔（20261218-234241/R-07）；權限加入 alarms（R-07）
│   ├── tsconfig.json
│   ├── public/dict/         # 日文分詞辭典檔
│   └── src/
│       ├── entrypoints/     # 只做組裝：page.ts、content/、background.ts（背景服務另負責跟讀紀錄的暫存與定時補送，R-07）
│       ├── domain/          # SubtitleTrack、SubtitleSentence、DisplaySentence、CaptionSegment、WordTiming、ExplanationContext、PluginDisplaySettings、PluginSwitch、AudioTrack、TabArbiter、TranslationStatus 的規則，標色的比對與加入區的判定；跟讀：ShadowingSentence（跟讀句的範圍與停下的時間點）、AnswerComparison（可接受寫法與對應，R-04）、ShadowingCounter、ShadowingResult、ShadowingRecord、SelfCheckReason、ShadowingAction、RecordingStatus、ShadowingCondition
│       ├── application/     # BilingualSubtitle、HoverPause、StudyTimer、UnsentStudyTime、VocabularyMarker（標色）、插件持有的單字庫、加入區的用例；跟讀：Shadowing（狀態機，R-05）、Recording（續接與 60 秒，R-02）、UnsentShadowing
│       │   └── port/        # JapaneseTokenizer、ShadowingSink、AnswerComparer（介面定義在 domain/，port 重新匯出）、LanguagePreference（介面定義在 packages/core/，port 重新匯出）、Playback、CaptionFeed、SubtitleScreen、MarkScreen、MarkedWords、ServiceStatus、StudyTimeStore、TabCoordinator、儲存；跟讀：SpeechRecognizer、Microphone、ShadowingScreen、ShadowingStore
│       ├── adapter/
│       │   ├── youtube/     # YouTube：字幕事件與每個字的時間、播放器、控制列插入點、在捕獲階段攔截跟讀的按鍵（R-06）（YouTube 的選擇器集中於此）
│       │   ├── api/         # 呼叫後端的 API 用戶端與回應型別；實作 StudyTimeStore、ShadowingStore
│       │   ├── storage/     # chrome.storage 的開關、顯示字幕翻譯、暫存與快取
│       │   ├── messaging/   # 頁面環境、內容腳本、背景服務的訊息；PageCaptionFeed 在內容腳本端實作 CaptionFeed；背景服務協調多分頁的學習時間；內容腳本把計入的跟讀紀錄交給背景服務（實作 ShadowingSink，R-07）
│       │   ├── translator/chrome/   # ChromeTranslator
│       │   ├── tokenizer/kuromoji/  # KuromojiTokenizer：日文詞的合併與分詞
│       │   ├── speech/webspeech/    # WebSpeechRecognizer：瀏覽器內建的語音辨識，辨識語言標籤的對照（R-01、R-03）
│       │   ├── microphone/          # BrowserMicrophone：getUserMedia 取得音軌與錯誤的分辨（R-01）
│       │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址
│       │   └── platform-test/   # 測試版的假模組：時鐘、翻譯器、服務網址，加上假麥克風與假語音辨識（R-08）
│       └── ui/              # PluginUi：持有畫面內容，把控制列、字幕、解釋面板與設定面板的操作轉達給用例，並實作 SubtitleScreen、MarkScreen、PanelDisplay、ExplanationDisplay、VocabularyActionDisplay、PointerPosition、ShadowingScreen；控制列（插件按鈕組、ShadowingButton）、設定面板、字幕、解釋面板、跟讀的提示與按鈕列、跟讀結果、錄音指示的 React 元件、樣式（照原型移植）與文字；字型註冊
└── website/
    ├── package.json
    ├── vite.config.ts       # 開發時轉發 API 請求
    ├── index.html
    └── src/
        ├── main.tsx         # 組裝；載入兩套字型
        ├── adapter/
        │   ├── api/         # 呼叫後端的 API 用戶端與回應型別，實作 packages/core/ 的 port（含跟讀句數的查詢）
        │   └── translator/chrome/   # ChromeTranslator
        └── ui/              # Website：網站的畫面內容，處理單字的解釋、語言設定的儲存與統計的顯示，實作 PanelDisplay、ExplanationDisplay；共用版面與側邊選單、首頁（統計，含跟讀句數）、單字庫（單字與片語分頁）、設定頁、元件、hooks、樣式（照原型移植）與繁體中文文字

packages/
└── core/
    ├── package.json         # 沒有執行期相依
    ├── tsconfig.json        # lib 不含 DOM，不載入 chrome 型別
    └── src/
        ├── domain/          # Language、比對鍵、Selection、Word、DictionaryExplanation、AiExplanation、EntryType、MasteryStatus、Script、StatisticsPeriod（含 contains）、PeriodUnit、StudyTimeHistory、ShadowingHistory、VocabularySize、顯示句與上下文在前端共用的型別
        └── application/     # ExplanationView、ExplanationQuery、VocabularyCollector 的用例，插件與網站共用的 Settings（取得的母語與學習語言）
            └── port/        # 辭典查詢、AiService、MachineTranslator、PanelDisplay、ExplanationDisplay、PointerPosition、VocabularyActionDisplay、ShadowingStatus、LanguagePreference

tests/
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts # 讀取 frontend 端點的 feature
│   ├── steps/
│   ├── drivers/
│   ├── support/             # 假 YouTube 頁面（控制列、每個字的時間、Space 切換播放，R-08）、服務轉送器、資料庫清除、辭典匯入命令的執行（20261218-234241/R-10）；每個 worker 各用一套後端、資料庫、轉送器與假 Claude
│   ├── fixtures/            # 字幕、音軌與影片的固定資料（含說話停頓、短句、只有音效說明的字幕，R-08）；假語音辨識依時間傳回的文字
│   └── perf/                # 效能量測腳本（含 SC-001～SC-003，R-08）
├── test-data/               # 兩端各寫一份的規則共用的測試資料
│   ├── language.json        # 語言歸類（20261125-220826/R-04）
│   └── match-key.json       # 單字比對鍵（20261125-220826/R-04）
└── tools/
    ├── check-compose-start.mjs   # 實際啟動一次 Docker，檢查啟動、停止、資料保留與只限本機存取（20261218-234241/R-10）
    ├── cucumber-to-behave-json.mjs
    └── repeat-acceptance.sh
```

**結構決策**：
- 根層的 `apps/`、`packages/` 是產品程式；`tests/` 與 `apps/backend/src/test/` 是測試。
- 沿用 20261218-234241 的後端、插件、網站三端，加上插件與網站共用的 `packages/core/`，以 npm workspaces 管理 `packages/core`、`apps/extension`、`apps/website` 與 `tests/e2e`。本 plan 不新增 workspace 與端點。
- 跟讀的流程、比對與計入都在插件執行：錄音與辨識不得傳給 LinguaFlow 服務（NFR-003），停下與對答案要在時限內反應（NFR-001、NFR-005），因此 `Shadowing` 的狀態機、`AnswerComparison` 與 `ShadowingCounter` 放在插件的 `domain/`、`application/`（R-04、R-05）。後端只新增 `shadowing/` 上下文保存跟讀紀錄並計數（FR-031、FR-032、R-07）。
- 麥克風與語音辨識在內容腳本中使用瀏覽器 API（R-01），所以 `BrowserMicrophone` 與 `WebSpeechRecognizer` 放在插件的 `adapter/`；測試版以 `adapter/platform-test/` 的假模組替換，驗收情境不需要真實麥克風與辨識服務（NFR-011、R-08）。
- 跟讀紀錄的暫存與定時補送由背景服務負責（R-07），組裝在 `entrypoints/background.ts`，訊息與暫存的實作在 `adapter/messaging/`、`adapter/storage/`。

**主圖名稱的別名**：

| 主圖名稱 | 端點 | 程式名稱 | 理由 |
|---|---|---|---|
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
- 插件的控制列按鈕、設定面板、跟讀的按鈕與按鍵標示、找出滑鼠下的詞、拖曳選取與面板定位只在 `ui/` 與 `adapter/youtube/`，規則（顯示句、顯示字幕翻譯、停留開啟與自動關閉、跟讀的停下、比對與計入）在 `domain/`、`application/` 與 `packages/core/`。這樣 YouTube 改版或畫面改變時不必改規則（C-DREQ-01-5、C-DREQ-01-6）。

後端上下文：
- 依 `settings`、`lookup`、`vocabulary`、`studytime`、`shadowing` 五個限界上下文分目錄。
- 上下文依賴：
  - `vocabulary` → `lookup`：加入時取翻譯、原形與日文讀音。
  - `vocabulary` → `settings`：取母語與學習語言。
  - `lookup` → `settings`：取母語。
  - `studytime` → `settings`：取學習語言。
  - `shadowing` → `settings`：取學習語言（FR-032、FR-037）。
- 沒有循環。上下文之間只呼叫對方 `application/` 的用例或唯讀 port；`shadowing` 與 `studytime` 互不依賴，跟讀紀錄與學習時間分開保存（R-07）。

寫入與唯讀查詢：
- 寫入一律經領域物件：加入單字庫、切換狀態（已熟練切回記憶中時由 `VocabularyEntry.addExample` 存例句）、修改翻譯、刪除項目、更改母語、選擇學習語言、接收學習時間紀錄、接收跟讀紀錄、匯入辭典。
- 唯讀查詢走唯讀 port：
  - `vocabulary/application/port/`：依類型分頁的單字庫列表與兩個類型的筆數、插件取得整份單字庫、詞彙量。
  - `studytime/application/port/`：學習時間統計與總學習時數。
  - `shadowing/application/port/`：依期間的跟讀句數與總跟讀句數，由資料庫即時計數（R-07）。
- 不使用領域事件、CQRS 與事件溯源。
- 單字、翻譯、狀態與例句的更新在用例以同一個交易完成。
- 插件把翻譯器、時鐘與媒體取樣、服務網址、麥克風與語音辨識放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯、真實 AI 與真實語音辨識服務的環境下重複驗證（NFR-011）。

主圖類別的實作形式：
- 主圖的每個類別在下方模組對照列出的端，都以同名的類別、介面或型別實作，主圖的操作以同名的方法實作，沒有以其他形式實作的類別；名稱不同的列在「主圖名稱的別名」。第三方類別（主圖標 Adaptee）除外。
- 主圖標 Adaptee 的 5 個第三方類別由套件或瀏覽器提供，專案不宣告同名的類別，實際名稱和主圖不同的 `Kuromoji`、`MediaDevices` 列在「主圖名稱的別名」；只有轉接它的 Adapter 可以使用，其他類別一律透過 port：
  - `AnthropicClient`：Claude API 的官方 Java SDK，由 `ClaudeAiService` 轉接（20261125-220826/R-07）。
  - `Translator`：Chrome 內建的翻譯，由插件與網站各自的 `ChromeTranslator` 轉接（20261125-220826/R-10）。
  - `Kuromoji`：斷詞套件 kuromoji 的 `Tokenizer`，由插件與後端各自的 `KuromojiTokenizer` 轉接（20261125-220826/R-12）。
  - `SpeechRecognition`：瀏覽器內建的語音辨識，由 `WebSpeechRecognizer` 轉接（R-01）。
  - `MediaDevices`：瀏覽器的 `navigator.mediaDevices`，由 `BrowserMicrophone` 轉接；`WebSpeechRecognizer` 也向它取得收音的音軌（R-01）。
- 對應由 implement 的主圖檢查自動比對：專案自己的類別找不到同名對應、或只有宣告而沒有程式使用時失敗，第三方類別在轉接它的 Adapter 沒有用到時失敗；專案不另外建立檢查。
- 單字庫的 `MarkedWords` 在插件由持有整份單字庫的 `SyncedVocabulary` 實作：插件只有取得設定時的內容與加入、切換後的結果，`VocabularyBook` 的規則在後端。
- `ShadowingStatus` 是 `packages/core/` 的 port，由插件的 `Shadowing` 實作，讓 `ExplanationView`、`VocabularyMarker` 與 `BilingualSubtitle` 得知跟讀是否開啟（FR-013）；網站沒有跟讀，組裝時給一個永遠回報未開啟的實作。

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
| L0S 設定與語言 | 後端、插件、`packages/core/`、網站 | 後端：`settings/domain/`、`shared/domain/`<br>插件：`apps/extension/src/domain/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>網站：`apps/website/src/adapter/api/` | 設定保存在後端（20261125-220826/FR-057）<br>插件在服務無法連線時仍要比對語言（20261125-220826/FR-058）<br>`LanguagePreference` 與取得的 `Settings` 給插件與網站共用的解釋檢視使用<br>`ShadowingStatus` 給插件與網站共用的解釋檢視使用（FR-013） |
| L0Q 查詢解釋 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/` | 辭典與 AI 由後端查詢（20261125-220826/R-05、20261218-234241/R-02）<br>插件與網站共用查詢規則（20261125-220826/R-20） |
| L0V 單字庫 | 後端、插件、`packages/core/`、網站 | 後端：`vocabulary/domain/`、`vocabulary/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 單字庫保存在後端（20261218-234241/FR-009）<br>插件標色，跟讀開啟時不依單字庫標色（FR-013） |
| L0T 學習時間 | 後端、插件、`packages/core/`、網站 | 後端：`studytime/domain/`、`studytime/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件計時與暫存補送（20261125-220826/FR-047～20261125-220826/FR-052）<br>後端保存與加總（20261125-220826/FR-053）<br>`StatisticsPeriod.contains` 判斷紀錄屬於哪個期間（FR-032） |
| L0P 插件的字幕與學習輔助 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/` | 只在影片頁發生：顯示句、顯示字幕翻譯、跟讀時不顯示原文與翻譯（FR-004）、`TranslationStatus`（FR-007） |
| L0E 解釋檢視 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/` | 插件與網站共用（20261125-220826/R-20）<br>跟讀開啟時不能開啟面板（FR-013） |
| L0R 跟讀 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/`、`apps/extension/src/application/port/` | 逐句停下的狀態機（FR-003、R-05）、比對（FR-019、FR-020、R-04）、錄音的續接（FR-022、R-02）與計入（FR-029、R-07）都在插件；錄音不得傳給服務（NFR-003） |
| L0C 跟讀句數 | 後端、插件、`packages/core/`、網站 | 後端：`shadowing/domain/`、`shadowing/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件產生紀錄並暫存補送（FR-031、R-07）<br>後端保存、略過重送與計數（FR-031、FR-032、R-07）<br>`ShadowingHistory` 的期間與總數規則在 `packages/core/`，網站不寫規則（FR-032、FR-037）<br>網站首頁顯示跟讀句數（FR-032） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫，匯入是手動命令（20261125-220826/R-05） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（20261125-220826/R-16） |
| P3 機器翻譯插件 | 插件、網站 | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（20261125-220826/R-10） |
| P4 日文斷詞插件 | 插件、後端 | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` | 插件分詞，跟讀以詞計算短句（FR-036、20261125-220826/R-12）；後端取原形與讀音（20261125-220826/R-06） |
| P5 YouTube 讀取插件 | 插件 | `apps/extension/src/adapter/youtube/` | 讀取播放器、字幕與控制列，攔截跟讀的按鍵（R-05、R-06） |
| P6 語音辨識插件 | 插件 | `apps/extension/src/adapter/speech/webspeech/` | 瀏覽器內建的語音辨識只能在內容腳本使用（R-01、R-03） |
| A1 插件畫面 | 插件 | `apps/extension/src/ui/` | 畫在播放器與控制列上（FR-005、FR-034、R-06） |
| A2 網站畫面 | 網站 | `apps/website/src/ui/` | 網站首頁的跟讀句數（FR-032、FR-037） |
| A3 本機服務 | 後端、插件 | 後端：`config/`、各上下文的 `adapter/`<br>插件：`apps/extension/src/adapter/api/` | 保存與連線（20261125-220826/FR-057、20261125-220826/FR-058）；跟讀紀錄的送出（FR-031） |
| A4 麥克風 | 插件 | `apps/extension/src/adapter/microphone/` | `getUserMedia` 只能在內容腳本使用，並分辨沒有權限、沒有麥克風與拔除（FR-016、FR-023、R-01） |

跨端概念：

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤<br>規則：地區不同視為同一種語言 | 經由 `packages/core/`；跟讀另對照辨識語言標籤（R-03） | 語言標籤與文字<br>規則：地區不同視為同一種語言 | 經由 `packages/core/` | `tests/test-data/language.json`（20261125-220826/R-04） |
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
| `ShadowingRecord` | 依識別碼略過重送後保存（R-07） | 計入時產生並交給背景服務暫存（R-07） | — | — | — |
| `ShadowingHistory` | 依語言計數全部紀錄、依期間計數的唯讀查詢 | — | 期間句數與總句數的型別 | 顯示「跟讀 {N} 句」與總跟讀句數 | — |
| `ShadowingStatus` | — | `Shadowing` 實作 | port 定義 | 永遠未開啟的實作 | — |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：控制列的按鈕組（插件開關、以圖示表示的「跟讀」與設定按鈕的同一組外框、「跟讀」的開啟與關閉、不能使用時說明原因、暫停作用時維持開啟、關閉插件開關時一併關閉跟讀） | 前端 | MOD | FR-001、FR-002、FR-014、FR-015、FR-033、FR-034、NFR-002、NFR-009～NFR-011 |
| UI-02 | 插件：雙語字幕介面（跟讀開啟時不顯示原文與翻譯、逐句停下與短句併入、停下時滑鼠移入移出不播放、跟讀暫停作用時恢復平常顯示、跟讀開啟時停用 `A`、`S`、`D` 快速切換） | 前端 | MOD | FR-003、FR-004、FR-010、FR-012、FR-015、FR-033、FR-036、NFR-001、NFR-008、NFR-010、NFR-011 |
| UI-03 | 插件：解釋面板介面（跟讀開啟時不能開啟、已開啟的面板關閉、跟讀時不能加入單字，關閉或暫停作用後恢復） | 前端 | MOD | FR-013、FR-033、NFR-010、NFR-011 |
| UI-04 | 插件：跟讀的提示、按鈕與結果（停下時的提示與帶按鍵標示的按鈕列、重播、對答案的原文與翻譯、沒辨識到的標示與聽到的內容、合併下一句、跳過這句與下一句、改成自己核對的原因說明、跟讀句數的計入與暫存補送） | 前端 | ADD | FR-005～FR-007、FR-009、FR-011、FR-013、FR-019～FR-021、FR-023～FR-031、FR-038、NFR-001、NFR-002、NFR-004～NFR-011 |
| UI-05 | 插件：錄音（瀏覽器的麥克風權限要求、開始、停止與重新錄音、影片右下角的紅點與已錄時間、沒有聲音時不中斷、錄滿 60 秒自動停止） | 前端 | ADD | FR-016～FR-018、FR-022、FR-023、NFR-003、NFR-004、NFR-006、NFR-008、NFR-010、NFR-011 |
| UI-06 | 網站：首頁（「學習時間與跟讀」卡片：總學習時數與總跟讀句數、該期間的學習時間與跟讀句數） | 前端 | MOD | FR-032、FR-033、FR-037、NFR-009、NFR-011 |
| API-01 | 跟讀句數 API（接收跟讀紀錄並略過重送、當前學習語言依期間的跟讀句數與總跟讀句數） | 後端 | ADD | FR-029～FR-032、FR-037、NFR-007、NFR-011 |
| DB-01 | 跟讀紀錄資料表（識別碼、語言、當地日期；依期間與語言計數） | 資料庫端 | ADD | FR-030～FR-032、FR-037、NFR-007 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-06）**

- 分析重點：
  - 插件與網站是兩個獨立的程式，分開描述；畫面要符合 `specs/truth/ui/DESIGN.md` 這次新增或修改的插件按鈕組、跟讀開關、插件說明文字、跟讀的提示與按鈕列、錄音指示、跟讀結果、分段按鈕、圖示按鈕、統計卡片與計數器，並與既有原型一致。
  - 跟讀在一般、劇院與全螢幕模式下的狀態：開啟、播放中、停下、錄音中、顯示結果、暫停作用、不能使用，以及各狀態下按鈕與按鍵能不能按、畫面顯示什麼。
  - 停下、重播、對答案、合併下一句、跳過這句與下一句、直接按播放鍵與拖動進度條時，字幕、提示、按鈕與結果的先後。
  - 麥克風權限、沒有麥克風、拔除、連不上辨識服務、辨識服務不支援當前學習語言時的畫面與原因說明。
  - 跟讀開啟時與既有的字幕、滑鼠暫停、解釋面板、單字標色和快速切換按鍵的互動。
  - 首頁「學習時間與跟讀」卡片（以總數為主、期間區為輔，與詞彙量卡片上下排）的成功、載入、空狀態、錯誤與尚未選擇學習語言的呈現。
  - 每個操作需要後端多提供哪些資料與動作，哪些只在瀏覽器內完成；跟讀紀錄送出與補送時要交給後端什麼。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

**Wave 2 — 後端（API-01）**

- 分析重點：
  - 滿足 Wave 1 送出跟讀紀錄與首頁顯示跟讀句數需要的操作、請求與回應格式與錯誤回應。
  - 重送同一筆紀錄時的結果，以及服務無法連線後補送的處理。
  - 跟讀句數依哪種語言與哪一天歸類，期間句數與總句數如何和學習時間一起取得。
  - 每個操作需要讀寫哪些資料。
- 相依：Wave 1 前端的產出
- 委派：開 1 個 sub-agent，分別分析後端。

**Wave 3 — 資料庫端（DB-01）**

- 分析重點：
  - 滿足 Wave 2 各操作讀寫的資料需要哪些欄位、主鍵、索引與遷移。
  - 重送時如何不重複保存，依期間與語言計數的查詢能否在時限內完成。
  - 跟讀紀錄與學習時間紀錄分開保存，容器停止再啟動後資料保留。
- 相依：Wave 2 後端的產出
- 委派：開 1 個 sub-agent，分別分析資料庫端。

共盤點 3 個端點、8 個介面、3 個 Wave，介面之間沒有循環依賴。
