# 實作計畫：LinguaFlow 看 YouTube 學語言

**Plan**：`20261125-220826-youtube-language-learning` | **日期**：2026-11-26 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/20261125-220826-youtube-language-learning/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/20261125-220826-youtube-language-learning/
├── spec.md              # 功能規格（由 /specify 產生）
├── research.md          # 技術決策與理由（由 /technical-research 產生）
├── truth-changes.md     # 這個 plan 對 truth 的異動紀錄（由修改 truth 的各個指令記錄）
├── plan.md              # 本文件
└── tasks.md             # 實作任務（由後續任務拆解產生，不由本指令建立）
```

### 原始碼（repo 根目錄）

```text
package.json                 # npm workspaces：core、extension、website、e2e；共用的 lint 與格式化指令
tsconfig.base.json
eslint.config.js             # 含前端分層的 no-restricted-imports、no-restricted-globals
.prettierrc
docker-compose.yml           # MySQL，只綁定本機
.env.example
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（R-05）
test-data/                   # 兩端各寫一份的規則所共用的測試資料
├── language.json            # 語言歸類（R-04）
└── match-key.json           # 單字比對鍵（R-04）

backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/linguaflow/
    │   │   ├── LinguaFlowApplication.java   # 進入點
    │   │   ├── config/                      # 組裝：把 adapter 注入 port；錯誤回應與來源檢查
    │   │   ├── shared/domain/               # 跨上下文共用的值物件：語言、比對鍵
    │   │   ├── settings/
    │   │   │   ├── domain/                  # 設定、母語與學習語言的規則、repository 介面
    │   │   │   ├── application/             # 更改母語、選擇學習語言的用例
    │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作
    │   │   ├── lookup/
    │   │   │   ├── domain/                  # 辭典解釋、翻譯截取規則、Dictionary port
    │   │   │   ├── application/             # 查詢辭典、請 AI 解釋、取原形與讀音的用例
    │   │   │   │   └── port/                # AiService、JapaneseTokenizer
    │   │   │   └── adapter/
    │   │   │       ├── web/                 # REST 控制器
    │   │   │       ├── dictionary/          # ecdict/、wiktionary/：正式辭典
    │   │   │       ├── ai/claude/           # Claude AI 解釋
    │   │   │       ├── tokenizer/kuromoji/  # 日文原形與讀音
    │   │   │       └── dictionaryimport/    # 辭典匯入的一次性命令
    │   │   ├── vocabulary/
    │   │   │   ├── domain/                  # 單字庫項目、例句、排列鍵、repository 介面
    │   │   │   ├── application/             # 加入、切換狀態、修改翻譯、刪除的用例
    │   │   │   │   └── port/                # 唯讀查詢：列表、整份單字庫、詞彙量
    │   │   │   └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
    │   │   └── studytime/
    │   │       ├── domain/                  # 學習時間紀錄、統計期間、repository 介面
    │   │       ├── application/             # 接收補送紀錄的用例
    │   │       │   └── port/                # 唯讀查詢：依期間統計
    │   │       └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/                # Flyway 遷移：使用者資料與辭典
    └── test/
        ├── java/linguaflow/
        │   ├── architecture/                # ArchUnit 架構測試
        │   ├── backend/                     # 後端 feature 的 step 與測試入口
        │   ├── database/                    # 資料庫 feature 的 step 與測試入口
        │   └── support/                     # 測試資料清除、假 Claude API
        └── resources/                       # 測試設定、小型固定辭典

core/
├── package.json             # 沒有執行期相依
├── tsconfig.json            # lib 不含 DOM，不載入 chrome 型別
└── src/
    ├── domain/              # 語言、比對鍵、選取內容、解釋、狀態與類型
    └── application/         # 查詢解釋與解釋檢視的用例
        └── port/            # 辭典查詢、AI 解釋、MachineTranslator、面板顯示

extension/
├── package.json
├── wxt.config.ts
├── tsconfig.json
├── public/dict/             # 日文分詞辭典檔
└── src/
    ├── entrypoints/         # 只做組裝：page.ts、content/、background.ts
    ├── domain/              # 斷句合併、字幕軌、滑鼠暫停、計時判定、標色比對、加入單字的規則、暫存紀錄
    ├── application/         # 字幕翻譯、標色、加入單字、計時與補送的用例
    │   └── port/            # JapaneseTokenizer、播放器、字幕來源、畫面、儲存、服務狀態
    ├── adapter/
    │   ├── youtube/         # 字幕事件解析、播放器讀取（YouTube 的選擇器集中於此）
    │   ├── api/             # 呼叫後端的 API 用戶端與回應型別
    │   ├── storage/         # chrome.storage 的暫存與快取
    │   ├── messaging/       # 頁面環境、內容腳本、背景服務的訊息
    │   ├── translator/chrome/
    │   ├── tokenizer/kuromoji/   # 日文詞的合併與分詞
    │   ├── platform/        # 正式版的時鐘與媒體取樣、服務網址
    │   └── platform-test/   # 測試版的假模組
    └── ui/                  # 開關、字幕、解釋面板的 React 元件、樣式與文字

website/
├── package.json
├── vite.config.ts           # 開發時轉發 API 請求
├── index.html
└── src/
    ├── main.tsx             # 組裝
    ├── adapter/
    │   ├── api/             # 呼叫後端的 API 用戶端與回應型別，實作 core/ 的 port
    │   └── translator/chrome/
    └── ui/                  # 頁面（設定、單字庫、統計）、元件、hooks、樣式與繁體中文文字

e2e/
├── package.json
├── playwright.config.ts     # 讀取 frontend 端點的 feature
├── steps/
├── support/                 # 假 YouTube 頁面、服務轉送器、資料庫清除
├── fixtures/                # 字幕、音軌與影片的固定資料
└── perf/                    # SC-001～SC-005 的量測腳本
```

**結構決策**：採用後端、插件、網站三端，加上插件與網站共用的 `core` 套件，以 npm workspaces 管理 `core`、`extension`、`website` 與 `e2e`；資料庫遷移放在存取它的後端內。
插件與網站是兩個獨立的程式，分開是因為插件在服務無法連線時仍要顯示字幕與翻譯、不能影響 YouTube 的播放（FR-058、NFR-009），網站則只由本機服務提供（NFR-010）。
三端依乾淨架構分層（R-20），依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`，插件與網站另外依賴 `core/`，`core/` 不依賴任何一端。後端的 `domain/` 不引用 Spring、JPA（`jakarta.persistence`）與 Jackson；插件與 `core/` 的 `domain/`、`application/` 不引用 React、WXT、`chrome`／`browser` API 與 DOM。JPA 實體只放在後端的 `adapter/`，由 adapter 和領域物件互相轉換；呼叫後端用的請求與回應型別只放在前端的 `adapter/`。
後端依 `settings`、`lookup`、`vocabulary`、`studytime` 四個限界上下文分目錄，上下文依賴：`vocabulary` → `lookup`（加入時取翻譯、原形與日文讀音）、`vocabulary` → `settings`（取母語與學習語言）、`lookup` → `settings`（取母語）、`studytime` → `settings`（取學習語言）；沒有循環。上下文之間只呼叫對方 `application/` 的用例或唯讀 port。
寫入一律經領域物件：加入單字庫、切換狀態、修改翻譯、刪除項目、更改母語、選擇學習語言、接收學習時間紀錄。唯讀查詢走唯讀 port：單字庫列表、插件取得整份單字庫、詞彙量（`vocabulary/application/port/`）、學習時間統計（`studytime/application/port/`）。不使用領域事件、CQRS 與事件溯源。
單字、翻譯、狀態與例句的更新在用例以同一個交易完成（NFR-008）。插件把翻譯器、時鐘與媒體取樣、服務網址放在可替換的 adapter，讓驗收情境能在不連線真實 YouTube、真實翻譯與真實 AI 服務的環境下重複驗證（NFR-016）。

四種外部服務只能透過 port 使用，抽換時新增 adapter 子目錄並改組裝（`config/`、`entrypoints/`、`main.tsx`）：

| 服務 | 所在端 | port | 正式 adapter |
|---|---|---|---|
| 辭典 | 後端 | `lookup/domain/Dictionary.java` | `lookup/adapter/dictionary/ecdict/`、`lookup/adapter/dictionary/wiktionary/` |
| AI 解釋 | 後端 | `lookup/application/port/AiService.java` | `lookup/adapter/ai/claude/` |
| 機器翻譯 | 插件、網站 | `core/src/application/port/MachineTranslator.ts` | `extension/src/adapter/translator/chrome/`、`website/src/adapter/translator/chrome/` |
| 日文斷詞 | 插件、後端 | `extension/src/application/port/JapaneseTokenizer.ts`、`lookup/application/port/JapaneseTokenizer.java` | `extension/src/adapter/tokenizer/kuromoji/`、`lookup/adapter/tokenizer/kuromoji/` |

模組對照（模組見 `specs/truth/domain/ood-linguaflow-architecture.json`；後端目錄相對於 `backend/src/main/java/linguaflow/`）：

| 模組 | 端 | 目錄 | 理由 |
|---|---|---|---|
| L0S 設定與語言 | 後端、插件、`core/`、網站 | `settings/domain/`、`shared/domain/`；`extension/src/domain/`；`core/src/domain/`、`core/src/application/port/`；`website/src/adapter/api/` | 設定保存在後端（FR-057）；插件在服務無法連線時仍要比對語言（FR-058）；網站設定母語與學習語言（FR-001、FR-027） |
| L0Q 查詢解釋 | 後端、`core/` | `lookup/domain/`、`lookup/application/`；`core/src/domain/`、`core/src/application/` | 辭典與 AI 由後端查詢（R-05、R-07）；插件與網站共用查詢規則（R-20） |
| L0V 單字庫 | 後端、插件、網站 | `vocabulary/domain/`、`vocabulary/application/`；`extension/src/domain/`、`extension/src/application/`；`website/src/adapter/api/` | 單字庫保存在後端（FR-057）；插件要加入與標色（FR-028、FR-035、FR-058）；網站只列出與操作（FR-039） |
| L0T 學習時間 | 後端、插件、網站 | `studytime/domain/`、`studytime/application/`；`extension/src/domain/`、`extension/src/application/`；`website/src/adapter/api/` | 插件計時與暫存補送（FR-047～FR-052）；後端保存與統計（FR-053）；網站顯示 |
| L0P 插件的字幕與學習輔助 | 插件 | `extension/src/domain/`、`extension/src/application/` | 只在影片頁發生（R-09～R-13） |
| L0E 解釋檢視 | `core/` | `core/src/domain/`、`core/src/application/` | 插件與網站共用（FR-044、R-20） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料在本機資料庫（R-05） |
| P2 AI 解釋插件 | 後端 | `lookup/adapter/ai/claude/` | 金鑰只放在後端（NFR-012、R-16） |
| P3 機器翻譯插件 | 插件、網站 | `extension/src/adapter/translator/chrome/`；`website/src/adapter/translator/chrome/` | Chrome 內建翻譯只能在瀏覽器使用（R-10） |
| P4 日文斷詞插件 | 插件、後端 | `extension/src/adapter/tokenizer/kuromoji/`；`lookup/adapter/tokenizer/kuromoji/` | 插件分詞（R-12）；後端取原形與讀音（R-06、R-21） |
| P5 YouTube 讀取插件 | 插件 | `extension/src/adapter/youtube/` | 讀取播放器、字幕與音軌（R-09） |
| A1 插件畫面 | 插件 | `extension/src/ui/` | 畫在播放器上（R-08） |
| A2 網站畫面 | 網站 | `website/src/ui/` | 網站頁面（R-15） |
| A3 本機服務 | 後端、插件 | `config/`、各上下文的 `adapter/`；`extension/src/adapter/api/` | 保存與連線（FR-057、FR-058） |

跨端概念：

| 概念 | 後端 | 插件 | `core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤；規則：地區不同視為同一種語言 | 經由 `core/` | 語言標籤；規則：地區不同視為同一種語言 | 經由 `core/` | `test-data/language.json`（R-04） |
| `Settings` | 全部資料與規則 | 母語與學習語言的快取 | — | 顯示與送出設定 | — |
| `VocabularyEntry` | 全部資料與規則；規則：語言相同且比對鍵相同為同一筆 | 經由 `core/`：文字、語言、狀態、類型 | 比對用的欄位；規則：語言相同且比對鍵相同為同一筆 | 列表顯示用的欄位 | `test-data/match-key.json`（R-04） |
| `MasteryStatus`、`EntryType` | 列舉值 | 經由 `core/` | 列舉值 | 經由 `core/` | — |
| `DictionaryExplanation` | 原形、解釋與截取後的翻譯 | 經由 `core/` | 面板顯示的內容 | 經由 `core/` | — |
| `AiExplanation` | 向 AI 取得的內容 | 經由 `core/` | 面板顯示的內容 | 經由 `core/` | — |
| `ExplanationQuery` | 查辭典、請 AI 解釋 | 經由 `core/` | 沒有辭典解釋時改用機器翻譯的規則 | 經由 `core/` | — |
| `JapaneseTokenizer` | 原形與讀音 | 分詞 | — | — | — |
| `StudyTimeRecord` | 依識別碼略過重送後保存 | 依計時條件產生並暫存 | — | — | — |
| `StatisticsPeriod` | 依期間加總 | — | — | 選擇期間並顯示 | — |
| `VocabularySize` | 計算總數、已熟練與記憶中 | — | — | 顯示 | — |

## 分析流程規劃

### 介面盤點

| 介面 ID | 介面 | 所屬端點 | 異動 | 依據需求 |
|---|---|---|---|---|
| UI-01 | 插件：播放器開關介面（開關、服務未啟動提示） | 前端 | ADD | FR-002～FR-004、FR-058、FR-060、NFR-009、NFR-013、NFR-015、NFR-016 |
| UI-02 | 插件：雙語字幕介面（原文與翻譯、各種提示、滑鼠暫停、點選與拖曳選取、標色） | 前端 | ADD | FR-003、FR-005～FR-019、FR-035、FR-036、FR-038、FR-057～FR-059、FR-064、NFR-001～NFR-003、NFR-005、NFR-009、NFR-013、NFR-015、NFR-016 |
| UI-03 | 插件：解釋面板介面（選取的內容與原句、辭典解釋、機器翻譯、AI 解釋、將存的翻譯、加入與切換狀態、不能加入的原因） | 前端 | ADD | FR-018、FR-020～FR-026、FR-028～FR-030、FR-032、FR-034、FR-037、FR-057、FR-058、FR-061、FR-064、NFR-004、NFR-011、NFR-013、NFR-015、NFR-016 |
| UI-04 | 插件：學習時間記錄（沒有畫面：計時條件、音軌判定與暫記、跨分頁、暫存與補送） | 前端 | ADD | FR-003、FR-047～FR-052、FR-057、FR-058、FR-063、FR-064、NFR-006、NFR-016、NFR-017 |
| UI-05 | 網站：設定頁（母語、選擇與切換當前學習語言） | 前端 | ADD | FR-001、FR-027、FR-038、FR-064、NFR-013、NFR-014 |
| UI-06 | 網站：單字庫頁（當前學習語言的列表與分頁、狀態篩選與搜尋、切換狀態、刪除確認、修改單字的翻譯、查看解釋、尚未選擇學習語言的提示） | 前端 | ADD | FR-020～FR-024、FR-038～FR-046、FR-062、FR-064、NFR-011、NFR-013、NFR-014 |
| UI-07 | 網站：統計頁（當前學習語言每天／每週／每月的學習時間與詞彙量、尚未選擇學習語言的提示） | 前端 | ADD | FR-038、FR-053～FR-056、FR-064、NFR-013、NFR-014、NFR-017 |
| API-01 | 設定 API（取得與更改母語、選擇與切換當前學習語言） | 後端 | ADD | FR-001、FR-027、FR-038、FR-057、FR-058、FR-064、NFR-007、NFR-010 |
| API-02 | 單字庫 API（當前學習語言的分頁列表、插件取得當前學習語言的整份單字庫、加入與再次加入、切換狀態、刪除、修改單字的翻譯） | 後端 | ADD | FR-028～FR-034、FR-037～FR-043、FR-046、FR-057、FR-058、FR-062、FR-064、NFR-007、NFR-008、NFR-010、NFR-011 |
| API-03 | 查詢解釋 API（辭典查詢與將存的翻譯、請 AI 解釋） | 後端 | ADD | FR-020～FR-024、FR-026、FR-030、FR-044、FR-057、NFR-004、NFR-010～NFR-012、NFR-016 |
| API-04 | 學習時間 API（補送紀錄、依期間統計當前學習語言） | 後端 | ADD | FR-038、FR-050、FR-051、FR-053、FR-054、FR-057、NFR-007、NFR-010、NFR-011、NFR-017 |
| API-05 | 詞彙量 API（當前學習語言的總數、已熟練與記憶中） | 後端 | ADD | FR-038、FR-055、FR-056、FR-064、NFR-010 |
| DB-01 | 設定資料表（母語、當前學習語言） | 資料庫端 | ADD | FR-001、FR-027、FR-038、FR-057、FR-064、NFR-007 |
| DB-02 | 單字庫項目資料表（文字、翻譯、類型、語言、狀態） | 資料庫端 | ADD | FR-028、FR-030～FR-032、FR-034、FR-038～FR-044、FR-055～FR-057、FR-062、NFR-007、NFR-008 |
| DB-03 | 例句資料表（原文） | 資料庫端 | ADD | FR-030、FR-032、FR-033、FR-042、NFR-007、NFR-008 |
| DB-04 | 學習時間紀錄資料表（語言、當地日期、長度） | 資料庫端 | ADD | FR-038、FR-050、FR-051、FR-053、FR-054、FR-057、NFR-007 |
| DB-05 | 辭典資料表（英文、日文的解釋與英文詞形變化） | 資料庫端 | ADD | FR-020～FR-022、FR-031、FR-039、FR-044、NFR-004、NFR-011 |

### 分析 Wave

**共用輸入**（每個 Wave 的 sub-agent 皆須讀取）：`spec.md`、`specs/truth/techstack.md`

**Wave 1 — 前端（UI-01～UI-07）**

- 分析重點：插件與網站是兩個獨立的程式，彼此不直接溝通，只經後端取得對方的更改，兩者分開描述。插件在一般、劇院與全螢幕模式的畫面區塊，以及網站每個頁面的操作、狀態（成功、錯誤、載入、空狀態、服務無法連線）與繁體中文文案；學習時間記錄在哪些條件下開始、停止、暫記與補送，以及從播放器讀取哪些狀態；每個操作需要後端提供哪些資料與動作，哪些只在瀏覽器內完成。
- 相依：無
- 委派：開 1 個 sub-agent，分別分析前端。

**Wave 2 — 後端（API-01～API-05）**

- 分析重點：滿足 Wave 1 各畫面與插件需要的操作、請求與回應格式、分頁與錯誤回應；哪些規則由後端把關、重送與重複操作的結果、AI 解釋失敗與逾時的回應、只允許本機與指定來源存取；每個操作需要讀寫哪些資料，以及會送出本機的資料。
- 相依：Wave 1 前端的產出
- 委派：開 1 個 sub-agent，分別分析後端。

**Wave 3 — 資料庫端（DB-01～DB-05）**

- 分析重點：滿足 Wave 2 各操作讀寫的資料表、欄位、唯一性、索引與交易邊界；不分大小寫的同一筆判定、例句上限與重複、學習時間的去重與依期間加總；辭典資料與使用者資料的區隔，以及單筆查詢的索引。
- 相依：Wave 2 後端的產出
- 委派：開 1 個 sub-agent，分別分析資料庫端。

共盤點 3 個端點、17 個介面、3 個 Wave，介面之間沒有循環依賴。
