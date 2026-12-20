# 實作計畫：LinguaFlow 使用回饋修正

**Plan**：`20261218-234241-usage-feedback` | **日期**：2026-12-19 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261218-234241-usage-feedback/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261218-234241-usage-feedback/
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
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（20261125-220826/R-05），加上兩套字型的 OFL-1.1（20261218-234241/R-07）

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
│       │   │   └── studytime/
│       │   │       ├── domain/                  # StudyTimeRecord、repository 介面
│       │   │       ├── application/             # 接收補送紀錄的用例
│       │   │       │   └── port/                # 唯讀查詢：依期間加總、依語言加總全部紀錄
│       │   │       └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       │   └── resources/
│       │       ├── application.yml              # 監聽位址、資料庫主機與網站目錄可由環境變數覆寫（20261218-234241/R-10）
│       │       └── db/migration/                # Flyway 遷移：使用者資料與辭典
│       └── test/
│           ├── java/linguaflow/
│           │   ├── architecture/                # ArchUnit 架構測試：分層與上下文依賴
│           │   ├── backend/                     # 後端 feature 的 step 與測試入口
│           │   ├── database/                    # 資料庫 feature 的 step 與測試入口
│           │   └── support/                     # 測試資料清除、假 Claude API
│           └── resources/                       # 測試設定、小型固定辭典
├── extension/
│   ├── package.json
│   ├── wxt.config.ts        # web_accessible_resources 含字型檔（20261218-234241/R-07）
│   ├── tsconfig.json
│   ├── public/dict/         # 日文分詞辭典檔
│   └── src/
│       ├── entrypoints/     # 只做組裝：page.ts、content/、background.ts
│       ├── domain/          # SubtitleTrack、SubtitleSentence、DisplaySentence、CaptionSegment、WordTiming、ExplanationContext、PluginDisplaySettings、PluginSwitch、AudioTrack、TabArbiter（多分頁只計一次的角色分配）的規則，標色的比對與加入區的判定
│       ├── application/     # BilingualSubtitle、HoverPause、StudyTimer、UnsentStudyTime、VocabularyMarker（標色）、插件持有的單字庫、加入區的用例
│       │   └── port/        # JapaneseTokenizer（介面定義在 domain/，port 重新匯出）、Playback、CaptionFeed、SubtitleScreen、MarkScreen、MarkedWords、ServiceStatus、StudyTimeStore、TabCoordinator、儲存
│       ├── adapter/
│       │   ├── youtube/     # YouTube：字幕事件與每個字的時間、播放器、控制列插入點（YouTube 的選擇器集中於此）
│       │   ├── api/         # 呼叫後端的 API 用戶端與回應型別
│       │   ├── storage/     # chrome.storage 的開關、顯示字幕翻譯、暫存與快取
│       │   ├── messaging/   # 頁面環境、內容腳本、背景服務的訊息；PageCaptionFeed 在內容腳本端實作 CaptionFeed；背景服務協調多分頁的學習時間
│       │   ├── translator/chrome/   # ChromeTranslator
│       │   ├── tokenizer/kuromoji/  # KuromojiTokenizer：日文詞的合併與分詞
│       │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址
│       │   └── platform-test/   # 測試版的假模組
│       └── ui/              # PluginUi：持有畫面內容並實作 SubtitleScreen、MarkScreen、PanelDisplay、ExplanationDisplay、VocabularyActionDisplay、PointerPosition；控制列、設定面板、字幕、解釋面板的 React 元件、樣式（照原型移植）與文字；字型註冊
└── website/
    ├── package.json
    ├── vite.config.ts       # 開發時轉發 API 請求
    ├── index.html
    └── src/
        ├── main.tsx         # 組裝；載入兩套字型
        ├── adapter/
        │   ├── api/         # 呼叫後端的 API 用戶端與回應型別，實作 packages/core/ 的 port
        │   └── translator/chrome/   # ChromeTranslator
        └── ui/              # Website：網站的畫面內容，實作 PanelDisplay、ExplanationDisplay；共用版面與側邊選單、首頁（統計）、單字庫（單字與片語分頁）、設定頁、元件、hooks、樣式（照原型移植）與繁體中文文字

packages/
└── core/
    ├── package.json         # 沒有執行期相依
    ├── tsconfig.json        # lib 不含 DOM，不載入 chrome 型別
    └── src/
        ├── domain/          # Language、比對鍵、Selection、Word、DictionaryExplanation、AiExplanation、EntryType、MasteryStatus、Script、StatisticsPeriod、PeriodUnit、StudyTimeHistory、VocabularySize、顯示句與上下文在前端共用的型別
        └── application/     # ExplanationView、ExplanationQuery、VocabularyCollector 的用例
            └── port/        # 辭典查詢、AiService、MachineTranslator、PanelDisplay、ExplanationDisplay、PointerPosition、VocabularyActionDisplay

tests/
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts # 讀取 frontend 端點的 feature
│   ├── steps/
│   ├── drivers/
│   ├── support/             # 假 YouTube 頁面（控制列、每個字的時間）、服務轉送器、資料庫清除、辭典匯入命令的執行（20261218-234241/R-10）
│   ├── fixtures/            # 字幕、音軌與影片的固定資料
│   └── perf/                # 效能量測腳本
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
- 沿用 20261125-220826 的後端、插件、網站三端，加上插件與網站共用的 `packages/core/`，以 npm workspaces 管理 `packages/core`、`apps/extension`、`apps/website` 與 `tests/e2e`。
- 本 plan 新增 `apps/backend/Dockerfile` 與根層的 `.dockerignore`：後端 image 一併打包網站，並以 `docker-compose.yml` 一個指令啟動與停止資料庫和後端。這樣使用者不需另外安裝執行環境與資料庫（FR-022），資料庫資料放在具名 volume，停止再啟動後保留（FR-023）。辭典匯入是同一個 image 的一次性命令（FR-024）。
- 啟動方式由 `tests/tools/check-compose-start.mjs` 檢查，不寫成 feature；改動容器相關檔案時與交付前執行（NFR-009、20261218-234241/R-10）。辭典匯入的行為由 feature 在不經過 Docker 的測試環境驗證。

主圖名稱的別名：

| 主圖名稱 | 端點 | 程式名稱 | 理由 |
|---|---|---|---|
| `Dictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `EcdictDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `WiktionaryDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |

依賴方向與分層：
- 三端依乾淨架構分層，依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`。插件與網站另外依賴 `packages/core/`，`packages/core/` 不依賴任何一端。
- 後端的 `domain/` 不引用 Spring、JPA（`jakarta.persistence`）與 Jackson。
- 插件與 `packages/core/` 的 `domain/`、`application/` 不引用 React、WXT、`chrome`／`browser` API 與 DOM。
- JPA 實體只放在後端的 `adapter/`，由 adapter 和領域物件互相轉換；呼叫後端用的請求與回應型別只放在前端的 `adapter/`。
- 網站只有 `adapter/` 與 `ui/`，業務規則一律透過 `packages/core/` 的用例。
- 插件的控制列按鈕、設定面板、找出滑鼠下的詞、拖曳選取與面板定位只在 `ui/` 與 `adapter/youtube/`，規則（顯示句、顯示字幕翻譯、停留開啟與自動關閉的判定）在 `domain/`、`application/` 與 `packages/core/`。這樣 YouTube 改版或畫面改變時不必改規則（C-DREQ-01-5、C-DREQ-01-6）。

後端上下文：
- 依 `settings`、`lookup`、`vocabulary`、`studytime` 四個限界上下文分目錄。
- 上下文依賴：
  - `vocabulary` → `lookup`：加入時取翻譯、原形與日文讀音。
  - `vocabulary` → `settings`：取母語與學習語言。
  - `lookup` → `settings`：取母語。
  - `studytime` → `settings`：取學習語言。
- 沒有循環。上下文之間只呼叫對方 `application/` 的用例或唯讀 port。

寫入與唯讀查詢：
- 寫入一律經領域物件：加入單字庫、切換狀態（已熟練切回記憶中時由 `VocabularyEntry.addExample` 存例句）、修改翻譯、刪除項目、更改母語、選擇學習語言、接收學習時間紀錄、匯入辭典。
- 唯讀查詢走唯讀 port：
  - `vocabulary/application/port/`：依類型分頁的單字庫列表與兩個類型的筆數、插件取得整份單字庫、詞彙量。
  - `studytime/application/port/`：學習時間統計與總學習時數。
- 不使用領域事件、CQRS 與事件溯源。
- 單字、翻譯、狀態與例句的更新在用例以同一個交易完成。
- 插件把翻譯器、時鐘與媒體取樣、服務網址放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯與真實 AI 服務的環境下重複驗證（NFR-009）。

主圖類別的實作形式：
- 主圖的每個類別在下方模組對照列出的端，都以同名的類別、介面或型別實作，主圖的操作以同名的方法實作（NFR-010），沒有以其他形式實作的類別。
- 20261125-220826 已交付、名稱與主圖不同的程式，改名為主圖的名稱，行為不變（NFR-011）。例如插件的 `sentenceMerge.ts` 由 `SubtitleTrack.splitIntoSentences` 取代。
- 對應由 implement 的主圖檢查自動比對，找不到同名對應、或只有宣告而沒有程式使用時失敗（NFR-012）；專案不另外建立檢查。名稱不同的列在「主圖名稱的別名」。
- 單字庫的 `MarkedWords` 在插件由持有整份單字庫的 `SyncedVocabulary` 實作：插件只有取得設定時的內容與加入、切換後的結果，`VocabularyBook` 的規則在後端。

四種外部服務只能透過 port 使用，抽換時新增 adapter 子目錄並改組裝（`config/`、`entrypoints/`、`main.tsx`）：

| 服務 | 所在端 | port | 正式 adapter |
|---|---|---|---|
| 辭典 | 後端 | `lookup/domain/Dictionary.java` | `lookup/adapter/dictionary/ecdict/`、`lookup/adapter/dictionary/wiktionary/` |
| AI 解釋 | 後端 | `lookup/application/port/AiService.java` | `lookup/adapter/ai/claude/` |
| 機器翻譯 | 插件、網站 | `packages/core/src/application/port/MachineTranslator.ts` | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` |
| 日文斷詞 | 插件、後端 | `apps/extension/src/application/port/JapaneseTokenizer.ts`、`lookup/application/port/JapaneseTokenizer.java` | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` |

模組對照：
- 模組見 `specs/truth/domain/ood-linguaflow-architecture.json`。
- 後端目錄相對於 `apps/backend/src/main/java/linguaflow/`。

| 模組 | 端 | 目錄 | 理由 |
|---|---|---|---|
| L0S 設定與語言 | 後端、插件、`packages/core/`、網站 | 後端：`settings/domain/`、`shared/domain/`<br>插件：`apps/extension/src/domain/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/port/`<br>網站：`apps/website/src/adapter/api/` | 設定保存在後端（20261125-220826/FR-057）<br>插件在服務無法連線時仍要比對語言（20261125-220826/FR-058）<br>每行字數依語言的文字（FR-001） |
| L0Q 查詢解釋 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/` | 辭典與 AI 由後端查詢（20261125-220826/R-05、20261218-234241/R-02）<br>插件與網站共用查詢規則（20261125-220826/R-20）<br>尚未匯入辭典的判定在後端（FR-024） |
| L0V 單字庫 | 後端、插件、`packages/core/`、網站 | 後端：`vocabulary/domain/`、`vocabulary/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 單字庫保存在後端，例句規則由後端把關（FR-009、FR-010）<br>插件標色（20261125-220826/FR-035）<br>`VocabularyCollector` 的加入區規則在 `packages/core/`（FR-009）<br>網站列出兩個分頁（FR-019） |
| L0T 學習時間 | 後端、插件、`packages/core/`、網站 | 後端：`studytime/domain/`、`studytime/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件計時與暫存補送（20261125-220826/FR-047～20261125-220826/FR-052）<br>後端保存與加總（20261125-220826/FR-053、FR-064）<br>期間的推算與加總後進位到分鐘的規則在 `packages/core/`，網站不寫規則<br>網站首頁顯示期間的時間與總學習時數（FR-017、FR-064） |
| L0P 插件的字幕與學習輔助 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/` | 只在影片頁發生：顯示句、每個字的時間、顯示字幕翻譯、上下文的建立（FR-001、FR-002、FR-012～FR-015、FR-026、20261218-234241/R-01） |
| L0E 解釋檢視 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/` | 插件與網站共用（20261125-220826/FR-044、20261125-220826/R-20）<br>停留開啟與自動關閉的判定、`PointerPosition` port（FR-006、FR-063、20261218-234241/R-04） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫，匯入是手動命令（20261125-220826/R-05、FR-024） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（NFR-008、20261125-220826/R-16） |
| P3 機器翻譯插件 | 插件、網站 | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（20261125-220826/R-10） |
| P4 日文斷詞插件 | 插件、後端 | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` | 插件分詞（20261125-220826/R-12）；後端取原形與讀音（20261125-220826/R-06、20261125-220826/R-21） |
| P5 YouTube 讀取插件 | 插件 | `apps/extension/src/adapter/youtube/` | 讀取播放器、字幕、每個字的時間與控制列（20261218-234241/R-01、20261218-234241/R-05） |
| A1 插件畫面 | 插件 | `apps/extension/src/ui/` | 畫在播放器與控制列上（20261218-234241/R-03～20261218-234241/R-05、20261218-234241/R-08） |
| A2 網站畫面 | 網站 | `apps/website/src/ui/` | 網站頁面與側邊選單（20261218-234241/R-06、20261218-234241/R-08） |
| A3 本機服務 | 後端、插件 | 後端：`config/`、各上下文的 `adapter/`<br>插件：`apps/extension/src/adapter/api/` | 保存與連線（20261125-220826/FR-057、20261125-220826/FR-058）；容器啟動（FR-022、20261218-234241/R-10） |

跨端概念：

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤<br>規則：地區不同視為同一種語言 | 經由 `packages/core/` | 語言標籤與文字<br>規則：地區不同視為同一種語言<br>每行字數依文字 | 經由 `packages/core/` | `tests/test-data/language.json`（20261125-220826/R-04） |
| `Settings` | 全部資料與規則 | 母語與學習語言的快取 | — | 顯示與送出設定 | — |
| `VocabularyEntry` | 全部資料與規則<br>規則：語言相同且比對鍵相同為同一筆 | 經由 `packages/core/`：文字、語言、狀態、類型 | 比對用的欄位<br>規則：語言相同且比對鍵相同為同一筆 | 列表顯示用的欄位 | `tests/test-data/match-key.json`（20261125-220826/R-04） |
| `MasteryStatus`、`EntryType` | 列舉值 | 經由 `packages/core/` | 列舉值 | 經由 `packages/core/` | — |
| `DictionaryExplanation` | 原形、解釋與截取後的翻譯 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `AiExplanation` | 向 AI 取得的內容 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `ExplanationQuery` | 查辭典、依顯示句與上下文請 AI 解釋 | 經由 `packages/core/` | 沒有辭典解釋時改用機器翻譯的規則 | 經由 `packages/core/` | — |
| `ExplanationContext` | 收到的上下文句子，只送給 AI 服務 | 全部資料與規則：由顯示句找出所屬字幕句與前後各一句 | 傳給查詢的型別 | — | — |
| `DisplaySentence` | 例句的原文 | 全部資料與規則：切法、出現與消失時間、所含的詞 | 選取與面板需要的原文與詞的型別 | — | — |
| `JapaneseTokenizer` | 原形與讀音 | 分詞 | — | — | — |
| `StudyTimeRecord` | 依識別碼略過重送後保存 | 依計時條件產生並暫存 | — | — | — |
| `StatisticsPeriod` | 依期間加總的唯讀查詢，回傳毫秒 | — | 期間的起訖與前一個期間<br>規則：加總後四捨五入到分鐘 | 選擇期間並顯示 | — |
| `StudyTimeHistory` | 依語言加總全部紀錄的唯讀查詢，回傳毫秒 | — | 規則：加總後四捨五入到分鐘 | 以小時與分鐘顯示 | — |
| `VocabularySize` | 計算總數、已熟練與記憶中 | — | 已熟練與記憶中的數量，規則：總數為兩者相加 | 顯示 | — |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：控制列的開關與設定（開關與設定按鈕的位置、設定面板、顯示字幕翻譯） | 前端 | MOD | FR-013～FR-015、FR-021、FR-028、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011 |
| UI-02 | 插件：雙語字幕介面（顯示句逐條出現、整句翻譯持續顯示、隱藏翻譯、拖曳選取片語與選取標示、跨顯示句的標色、滑鼠停在詞上的判定） | 前端 | MOD | FR-001～FR-005、FR-014、FR-021、FR-025、FR-026、FR-063、NFR-001、NFR-002、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011 |
| UI-03 | 插件：解釋面板介面（停留或點選開啟、停在另一個詞上時換詞、在整個字幕框上方、自動關閉、原句為顯示句、AI 依上下文、只有記憶中與已熟練兩個按鈕、已在單字庫時改為顯示實際的狀態） | 前端 | MOD | FR-006～FR-012、FR-021、FR-025、FR-027、FR-063、NFR-003、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011 |
| UI-04 | 網站：共用版面與側邊選單（首頁、單字庫、設定，標示目前頁，720px 以下的版面） | 前端 | ADD | FR-016、FR-021、NFR-004、NFR-005、NFR-006、NFR-007、NFR-009 |
| UI-05 | 網站：首頁（統計：頁首的學習語言、總學習時數、學習時間的計數器窗、詞彙量卡片、不存在的網址顯示首頁） | 前端 | MOD | FR-017、FR-018、FR-021、FR-064、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011 |
| UI-06 | 網站：單字庫頁（單字與片語分頁、分頁筆數、共用的篩選與搜尋、各分頁的空狀態與沒有符合的說明） | 前端 | MOD | FR-019～FR-021、FR-025、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011 |
| UI-07 | 網站：設定頁（外觀符合設計原型） | 前端 | MOD | FR-016、FR-021、NFR-006、NFR-007、NFR-009 |
| API-01 | 查詢解釋 API（請 AI 解釋時附上所屬字幕句與前後各一句、尚未匯入辭典時比照沒有可用的辭典） | 後端 | MOD | FR-012、FR-024、FR-025、NFR-003、NFR-008、NFR-010、NFR-011、NFR-012 |
| API-02 | 單字庫 API（加入時存顯示句例句、內容已在單字庫時不更改並回覆實際的狀態、已熟練切回記憶中時存例句、依類型分頁的列表與兩個類型的筆數） | 後端 | MOD | FR-009～FR-011、FR-019、FR-020、FR-025、NFR-010、NFR-011、NFR-012 |
| API-03 | 服務的啟動與辭典匯入（一個指令啟動與停止、資料庫準備好前比照無法連線、手動匯入辭典的命令、再次匯入時整批取代） | 後端 | ADD | FR-022～FR-024、NFR-008、NFR-009 |
| API-04 | 學習時間 API（首頁顯示的當前學習語言總學習時數） | 後端 | MOD | FR-064、NFR-010、NFR-011、NFR-012 |
| DB-01 | 使用者資料表（設定、單字庫項目、例句、學習時間紀錄；停止再啟動後保留；加入與切換狀態的交易範圍；加總一種語言全部學習時間的查詢） | 資料庫端 | MOD | FR-009～FR-011、FR-023、FR-064 |
| DB-02 | 辭典資料表（是否已匯入、再次匯入時整批取代） | 資料庫端 | MOD | FR-024 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-07）**

- 分析重點：
  - 插件與網站是兩個獨立的程式，分開描述，畫面要與 20261125-220826 交付的設計原型一致；這次新增或改變的畫面要依 20261125-220826 原型更新原型。
  - 插件控制列在一般、劇院與全螢幕模式的開關與設定按鈕、設定面板的開關與鍵盤操作。
  - 顯示句出現與消失時的字幕畫面、整句翻譯在各條之間的顯示、隱藏翻譯後的畫面。
  - 停留、點選與拖曳三種選取方式的狀態與先後；解釋面板的位置、停留開啟與換詞、自動關閉的時機與載入中的 AI 解釋；加入區兩個按鈕的狀態。
  - 網站共用版面與側邊選單的鍵盤操作與窄版版面；首頁、單字庫分頁與設定頁的狀態（成功、錯誤、載入、空狀態、尚未選擇學習語言）與繁體中文文案。
  - 每個操作需要後端多提供或改變哪些資料與動作，哪些只在瀏覽器內完成。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

**Wave 2 — 後端（API-01～API-04）**

- 分析重點：
  - 滿足 Wave 1 各畫面需要的操作改變、請求與回應格式與錯誤回應。
  - 請 AI 解釋時上下文的內容與上限，以及送出本機的資料。
  - 加入與切換狀態時例句的規則、內容已在單字庫時的回應與重送的結果；依類型分頁的列表與筆數。
  - 服務啟動中、資料庫還沒準備好時對插件與網站的回應。
  - 辭典匯入命令的輸入、重複執行的結果與尚未匯入的判定。
  - 總學習時數與期間的學習時間如何一起取得，以及先加總再進位的規則在哪一端。
  - 每個操作需要讀寫哪些資料。
- 相依：Wave 1 前端的產出
- 委派：開 1 個 sub-agent，分別分析後端。

**Wave 3 — 資料庫端（DB-01～DB-02）**

- 分析重點：
  - 滿足 Wave 2 各操作讀寫的資料是否需要新的欄位、索引或遷移。
  - 辭典是否已匯入要怎麼判定。
  - 依類型分頁與兩個類型筆數的查詢索引；加總一種語言全部學習時間的查詢是否能用既有索引。
  - 容器停止再啟動後使用者資料與辭典資料的保存。
- 相依：Wave 2 後端的產出
- 委派：開 1 個 sub-agent，分別分析資料庫端。

共盤點 3 個端點、13 個介面、3 個 Wave，介面之間沒有循環依賴。
