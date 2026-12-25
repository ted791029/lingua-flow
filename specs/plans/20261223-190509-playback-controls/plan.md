# 實作計畫：LinguaFlow 快速切換與背景噪音

**Plan**：`20261223-190509-playback-controls` | **日期**：2026-12-23 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261223-190509-playback-controls/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261223-190509-playback-controls/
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
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（20261125-220826/R-05），兩套字型的 OFL-1.1（20261218-234241/R-07），加上四種噪音的來源與授權（FR-019、20261223-190509/R-04）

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
│   ├── wxt.config.ts        # web_accessible_resources 含字型檔（20261218-234241/R-07）與噪音音檔（20261223-190509/R-03）；建置時把日文分詞辭典檔打包進插件；測試版的假模組替換
│   ├── tsconfig.json
│   ├── tools/noise/         # 製作噪音音檔的腳本、來源網址與原始檔的 SHA-256；以容器執行 FFmpeg，不隨插件打包（20261223-190509/R-04）
│   └── src/
│       ├── entrypoints/     # 只做組裝：page.ts、content/、background.ts
│       ├── domain/          # SubtitleTrack、SubtitleSentence、DisplaySentence、CaptionSegment、WordTiming、ExplanationContext、PluginDisplaySettings（含快速切換與背景噪音的設定）、NoiseType、PluginSwitch、AudioTrack、TabArbiter（多分頁只計一次的角色分配）的規則，標色的比對與加入區的判定
│       ├── application/     # BilingualSubtitle、HoverPause、StudyTimer、UnsentStudyTime、VocabularyMarker（標色）、插件持有的單字庫、加入區的用例；QuickSwitch（快速切換）、BackgroundNoise（背景噪音）
│       │   └── port/        # JapaneseTokenizer（介面定義在 domain/，port 重新匯出）、Playback、CaptionFeed、SubtitleScreen、MarkScreen、MarkedWords、ServiceStatus、StudyTimeStore、TabCoordinator、儲存；QuickSwitchScreen、ExplanationPanel（介面定義在 packages/core/，port 重新匯出）、NoiseScreen、VideoVolume、NoiseOutput
│       ├── adapter/
│       │   ├── youtube/     # YouTube：字幕事件與每個字的時間、播放器（播放位置、緩衝、音量與靜音）、控制列插入點（YouTube 的選擇器集中於此）；實作 Playback、CaptionFeed、VideoVolume；在 window 的捕獲階段接收按鍵並攔下要處理的按鍵（20261223-190509/R-01）
│       │   ├── api/         # 呼叫後端的 API 用戶端與回應型別
│       │   ├── storage/     # chrome.storage 的開關、顯示字幕翻譯、快速切換與背景噪音的設定、暫存與快取
│       │   ├── messaging/   # 頁面環境、內容腳本、背景服務的訊息；PageCaptionFeed 在內容腳本端實作 CaptionFeed；背景服務協調多分頁的學習時間
│       │   ├── translator/chrome/   # ChromeTranslator
│       │   ├── tokenizer/kuromoji/  # KuromojiTokenizer：日文詞的合併與分詞
│       │   ├── noise/           # BrowserNoiseOutput：以 Web Audio API 讀取、解碼、循環播放與調整噪音
│       │   │   └── audio/       # 四種噪音的 Opus 音檔，隨插件打包（FR-019、NFR-004）
│       │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址、噪音音檔的讀取
│       │   └── platform-test/   # 測試版的假模組；量測噪音的輸出、讓讀取音檔失敗與恢復（20261223-190509/R-05）
│       └── ui/              # PluginUi：持有畫面內容並實作 SubtitleScreen、MarkScreen、PanelDisplay、ExplanationDisplay、VocabularyActionDisplay、PointerPosition、QuickSwitchScreen、NoiseScreen；KeyMode 與它的具體類別：依目前的按鍵模式處理按鍵；控制列、設定面板、字幕、解釋面板、快速切換提示的 React 元件、樣式（照原型移植）與文字；字型註冊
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
        └── application/     # ExplanationView、ExplanationQuery、VocabularyCollector 的用例，插件與網站共用的 Settings（取得的母語與學習語言）
            └── port/        # 辭典查詢、AiService、MachineTranslator、PanelDisplay、ExplanationDisplay、PointerPosition、VocabularyActionDisplay、ExplanationPanel、LanguagePreference

tests/
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts # 讀取 frontend 端點的 feature
│   ├── steps/
│   ├── drivers/
│   ├── support/             # 假 YouTube 頁面（控制列、每個字的時間、音量與響度標準化、緩衝、搜尋框、360 度影片的按鍵）、服務轉送器、資料庫清除、辭典匯入命令的執行（20261218-234241/R-10）
│   ├── fixtures/            # 字幕、音軌與影片的固定資料
│   └── perf/                # 效能量測腳本；噪音的循環接點、平均響度與反應時間（20261223-190509/R-05）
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
- 沿用 20261218-234241 的後端、插件、網站三端與 `packages/core/`。這次的產品程式只改插件：快速切換與背景噪音只在 YouTube 影片頁使用，設定只在插件、不得出現在網站（FR-022），LinguaFlow 服務無法連線時也要照常播放噪音（故事 2 驗收情境 14）。
- 新增 `apps/extension/src/adapter/noise/`：把瀏覽器發出聲音的方式與四個音檔放在一起，噪音何時出聲、多大聲的規則留在 `application/`，不靠人耳就能驗證規則（NFR-005）。
- 新增 `apps/extension/tools/noise/`：製作音檔的腳本屬於插件的產品工具，不是測試，所以不放進 `tests/`。版控只放腳本、來源與完成的音檔，讓授權與改作過程查得到（FR-019）。
- 噪音的循環接點、平均響度與反應時間以 `tests/e2e/perf/` 的量測腳本檢查，不寫成 feature（NFR-001～NFR-003、NFR-006、20261223-190509/R-05）。

依賴方向與分層：
- 三端依乾淨架構分層，依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`。插件與網站另外依賴 `packages/core/`，`packages/core/` 不依賴任何一端。
- 後端的 `domain/` 不引用 Spring、JPA（`jakarta.persistence`）與 Jackson。
- 插件與 `packages/core/` 的 `domain/`、`application/` 不引用 React、WXT、`chrome`／`browser` API 與 DOM。
- JPA 實體只放在後端的 `adapter/`，由 adapter 和領域物件互相轉換；呼叫後端用的請求與回應型別只放在前端的 `adapter/`。
- 網站只有 `adapter/` 與 `ui/`，業務規則一律透過 `packages/core/` 的用例。
- 插件的控制列按鈕、設定面板、按鍵監聽、找出滑鼠下的詞、拖曳選取與面板定位只在 `ui/` 與 `adapter/youtube/`，規則（顯示句、顯示字幕翻譯、快速切換到哪一句、噪音何時出聲、停留開啟與自動關閉的判定）在 `domain/`、`application/` 與 `packages/core/`。這樣 YouTube 改版或畫面改變時不必改規則（C-DREQ-01-5、C-DREQ-01-6）。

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
- 插件把翻譯器、時鐘與媒體取樣、服務網址、噪音音檔的讀取放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯與真實 AI 服務的環境下重複驗證，噪音也不靠人耳判定（NFR-005）。
- 快速切換與背景噪音的設定只寫進插件的 `chrome.storage.local`，不經過後端，也沒有新的唯讀查詢（FR-022）。

主圖類別的實作形式：
- 主圖的每個類別在下方模組對照列出的端，都以同名的類別、介面或型別實作，主圖的操作以同名的方法實作。
- `Browser` 是第三方的瀏覽器，專案不實作，由 `BrowserNoiseOutput` 直接使用它的 Web Audio API。
- 按鍵只有一個處理入口 `PluginUi.pressKey`：
  - `adapter/youtube/` 接收頁面的按鍵並交給它，它回答要處理時才攔下，不讓 YouTube 收到（FR-007、20261223-190509/R-01）。
  - 正在輸入文字、按著修飾鍵與按住不放由 `PluginUi.pressKey` 判斷（FR-005、FR-006），其他的交給目前的 `KeyMode` 決定要不要處理與執行什麼操作。
  - `QuickSwitch.isTriggerable` 只判斷開關、字幕與廣告（FR-005、FR-021），不判斷輸入文字與修飾鍵，`application/` 因此不必認得鍵盤。
  - `KeyMode` 與它的具體類別放在 `apps/extension/src/ui/`，由 `entrypoints/` 建立後交給 `PluginUi`。
- 介面 `QuickSwitchScreen`、`NoiseScreen` 由 `PluginUi` 實作，`ExplanationPanel` 定義在 `packages/core/`、由 `ExplanationView` 實作（主圖 R77），`VideoVolume` 由 `YouTube` 實作，`NoiseOutput` 由 `BrowserNoiseOutput` 實作。
- 單字庫的 `MarkedWords` 在插件由持有整份單字庫的 `SyncedVocabulary` 實作，`VocabularyBook` 的規則在後端。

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
| L0S 設定與語言 | 後端、插件、`packages/core/`、網站 | 後端：`settings/domain/`、`shared/domain/`<br>插件：`apps/extension/src/domain/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/`、`packages/core/src/application/port/`<br>網站：`apps/website/src/adapter/api/` | 設定保存在後端（20261125-220826/FR-057）<br>插件在服務無法連線時仍要比對語言（20261125-220826/FR-058）<br>每行字數依語言的文字（20261218-234241/FR-001）<br>取得的母語與學習語言由插件與網站共用的解釋檢視使用（20261125-220826/R-20） |
| L0Q 查詢解釋 | 後端、`packages/core/` | 後端：`lookup/domain/`、`lookup/application/`<br>`packages/core/`：`packages/core/src/domain/`、`packages/core/src/application/` | 辭典與 AI 由後端查詢（20261125-220826/R-05、20261218-234241/R-02）<br>插件與網站共用查詢規則（20261125-220826/R-20）<br>尚未匯入辭典的判定在後端（20261218-234241/FR-024） |
| L0V 單字庫 | 後端、插件、`packages/core/`、網站 | 後端：`vocabulary/domain/`、`vocabulary/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/application/`<br>網站：`apps/website/src/adapter/api/` | 單字庫保存在後端，例句規則由後端把關（20261218-234241/FR-009、20261218-234241/FR-010）<br>插件標色（20261125-220826/FR-035）<br>`VocabularyCollector` 的加入區規則在 `packages/core/`（20261218-234241/FR-009）<br>網站列出兩個分頁（20261218-234241/FR-019） |
| L0T 學習時間 | 後端、插件、`packages/core/`、網站 | 後端：`studytime/domain/`、`studytime/application/`<br>插件：`apps/extension/src/domain/`、`apps/extension/src/application/`<br>`packages/core/`：`packages/core/src/domain/`<br>網站：`apps/website/src/adapter/api/` | 插件計時與暫存補送（20261125-220826/FR-047～20261125-220826/FR-052）<br>後端保存與加總（20261125-220826/FR-053、20261218-234241/FR-064）<br>期間的推算與加總後進位到分鐘的規則在 `packages/core/`，網站不寫規則<br>網站首頁顯示期間的時間與總學習時數（20261218-234241/FR-017、20261218-234241/FR-064） |
| L0P 插件的字幕與學習輔助 | 插件 | `apps/extension/src/domain/`、`apps/extension/src/application/` | 只在影片頁發生：顯示句、每個字的時間、顯示字幕翻譯、上下文的建立、快速切換、背景噪音與它們的設定（FR-001～FR-009、FR-012～FR-018、FR-020～FR-022、20261223-190509/R-02、20261223-190509/R-03、20261218-234241/FR-001、20261218-234241/FR-002、20261218-234241/FR-012～20261218-234241/FR-015、20261218-234241/FR-026、20261218-234241/R-01） |
| L0E 解釋檢視 | `packages/core/` | `packages/core/src/domain/`、`packages/core/src/application/` | 插件與網站共用（20261125-220826/FR-044、20261125-220826/R-20）<br>停留開啟與自動關閉的判定、`PointerPosition` port（20261218-234241/FR-006、20261218-234241/FR-063、20261218-234241/R-04） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫，匯入是手動命令（20261125-220826/R-05、20261218-234241/FR-024） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（20261218-234241/NFR-008、20261125-220826/R-16） |
| P3 機器翻譯插件 | 插件、網站 | `apps/extension/src/adapter/translator/chrome/`、`apps/website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（20261125-220826/R-10） |
| P4 日文斷詞插件 | 插件、後端 | `apps/extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` | 插件分詞（20261125-220826/R-12）；後端取原形與讀音（20261125-220826/R-06、20261125-220826/R-21） |
| P5 YouTube 讀取插件 | 插件 | `apps/extension/src/adapter/youtube/` | 讀取播放器、字幕、每個字的時間、控制列、播放位置與音量，接收並攔下按鍵（FR-003、FR-007、FR-014、20261223-190509/R-01、20261223-190509/R-03、20261218-234241/R-01、20261218-234241/R-05） |
| A1 插件畫面 | 插件 | `apps/extension/src/ui/` | 畫在播放器與控制列上，並依目前的按鍵模式處理按鍵（FR-005、FR-006、FR-010、FR-011、FR-024、20261223-190509/R-01、20261218-234241/R-03～20261218-234241/R-05、20261218-234241/R-08） |
| A2 網站畫面 | 網站 | `apps/website/src/ui/` | 網站頁面與側邊選單（20261218-234241/R-06、20261218-234241/R-08） |
| A3 本機服務 | 後端、插件 | 後端：`config/`、各上下文的 `adapter/`<br>插件：`apps/extension/src/adapter/api/` | 保存與連線（20261125-220826/FR-057、20261125-220826/FR-058）；容器啟動（20261218-234241/FR-022、20261218-234241/R-10） |
| A5 瀏覽器的聲音輸出 | 插件 | `apps/extension/src/adapter/noise/` | 噪音只能在播放影片的分頁中由瀏覽器發出，音檔隨插件提供（FR-012、FR-016、NFR-004、20261223-190509/R-03） |

跨端概念：

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤<br>規則：地區不同視為同一種語言 | 經由 `packages/core/` | 語言標籤與文字<br>規則：地區不同視為同一種語言<br>每行字數依文字 | 經由 `packages/core/` | `tests/test-data/language.json`（20261125-220826/R-04） |
| `Settings` | 全部資料與規則 | 母語與學習語言的快取 | 取得的母語與學習語言（實作 `LanguagePreference`） | 顯示與送出設定 | — |
| `VocabularyEntry` | 全部資料與規則<br>規則：語言相同且比對鍵相同為同一筆 | 經由 `packages/core/`：文字、語言、狀態、類型 | 比對用的欄位<br>規則：語言相同且比對鍵相同為同一筆 | 列表顯示用的欄位 | `tests/test-data/match-key.json`（20261125-220826/R-04） |
| `MasteryStatus`、`EntryType` | 列舉值 | 經由 `packages/core/` | 列舉值 | 經由 `packages/core/` | — |
| `DictionaryExplanation` | 原形、解釋與截取後的翻譯 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `AiExplanation` | 向 AI 取得的內容 | 經由 `packages/core/` | 面板顯示的內容 | 經由 `packages/core/` | — |
| `ExplanationQuery` | 查辭典、依顯示句與上下文請 AI 解釋 | 經由 `packages/core/` | 沒有辭典解釋時改用機器翻譯的規則 | 經由 `packages/core/` | — |
| `ExplanationContext` | 收到的上下文句子，只送給 AI 服務 | 全部資料與規則：由顯示句找出所屬字幕句與前後各一句 | 傳給查詢的型別 | — | — |
| `DisplaySentence` | 例句的原文 | 全部資料與規則：切法、出現與消失時間、所含的詞、是不是有人說話與說話開始時間 | 選取與面板需要的原文與詞的型別 | — | — |
| `JapaneseTokenizer` | 原形與讀音 | 分詞 | — | — | — |
| `StudyTimeRecord` | 依識別碼略過重送後保存 | 依計時條件產生並暫存 | — | — | — |
| `StatisticsPeriod` | 依期間加總的唯讀查詢，回傳毫秒 | — | 期間的起訖與前一個期間<br>規則：加總後四捨五入到分鐘 | 選擇期間並顯示 | — |
| `StudyTimeHistory` | 依語言加總全部紀錄的唯讀查詢，回傳毫秒 | — | 規則：加總後四捨五入到分鐘 | 以小時與分鐘顯示 | — |
| `VocabularySize` | 計算總數、已熟練與記憶中 | — | 已熟練與記憶中的數量，規則：總數為兩者相加 | 顯示 | — |

**主圖名稱的別名**：

| 主圖名稱 | 端點 | 程式名稱 | 理由 |
|---|---|---|---|
| `Browser` | 插件 | `AudioContext` | 第三方的實際名稱：瀏覽器以 Web Audio API 的 `AudioContext` 提供發出聲音的能力 |
| `Dictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `EcdictDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |
| `WiktionaryDictionary.import` | 後端 | `importDictionary` | `import` 是 Java 的保留字，不能當方法名稱 |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：控制列的開關與設定（設定面板的快速切換開關與按鍵說明、背景噪音的開關、種類與音量、無法播放的訊息與重試） | 前端 | MOD | FR-010、FR-011、FR-015、FR-018、FR-020、FR-022、FR-023、NFR-005 |
| UI-02 | 插件：雙語字幕介面（切換後提早播放的期間不顯示前一句、滑鼠停在字幕上時切換後不再暫停） | 前端 | MOD | FR-002、FR-003、FR-009、FR-023、NFR-005 |
| UI-03 | 插件：解釋面板介面（切換句子時關閉，不改變影片時維持開啟） | 前端 | MOD | FR-008、FR-023、NFR-005 |
| UI-04 | 插件：快速切換（A、S、D 按鍵、不觸發的情況、切換後的播放、短暫顯示的提示） | 前端 | ADD | FR-001～FR-009、FR-021～FR-024、NFR-001、NFR-005 |
| UI-05 | 插件：背景噪音的播放（隨影片開始與停止、跟著 YouTube 音量、更換種類、循環、無法播放與重新嘗試、四種噪音的音檔） | 前端 | ADD | FR-012～FR-019、FR-022、FR-023、NFR-002～NFR-006 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-05）**

- 分析重點：
  - 只有插件的畫面改變，網站不變；這次新增或改變的畫面要依 20261218-234241 的原型更新，並符合 `specs/truth/ui/DESIGN.md`。
  - 設定面板三組設定的操作、鍵盤順序與焦點、關閉時仍可調整的項目、播放器較小時的捲動，以及文案與定位。
  - 噪音音量的滑桿怎麼拖曳、每格多少、拖到兩端時如何，目前的百分比怎麼顯示；焦點在各個控制項時按 `A`、`S`、`D` 的結果。
  - 無法播放背景噪音的訊息在暫停、重試、關閉與再次打開時的狀態。
  - 快速切換在各種影片與字幕狀態下的結果、提示文字與消失時機；提示、解釋面板、設定面板與插件提示同時出現時的先後。
  - 切換句子時，字幕、滑鼠暫停、解釋面板與學習時間各自的改變與先後。
  - 背景噪音沒有畫面的部分，怎麼描述它的狀態，讓測試能判定是否播放、哪一種、多大聲。
  - 每個操作是否需要後端或資料庫提供或保存資料；不需要時寫明只在瀏覽器內完成。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

共盤點 1 個端點、5 個介面、1 個 Wave，介面之間沒有循環依賴。
