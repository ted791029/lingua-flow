# 實作計畫：LinguaFlow 看 YouTube 學語言

**Plan**：`001-youtube-language-learning` | **日期**：2026-11-26 | **規格**：[spec.md](./spec.md) | **研究紀錄**：[research.md](./research.md) | **技術堆疊**：[techstack.md](../../truth/techstack.md)

**輸入**：來自 `specs/plans/001-youtube-language-learning/spec.md` 的功能規格

## 專案結構

### 文件（這個 plan）

```text
specs/plans/001-youtube-language-learning/
├── spec.md              # 功能規格（由 /specify 產生）
├── research.md          # 技術決策與理由（由 /technical-research 產生）
├── truth-changes.md     # 這個 plan 對 truth 的異動紀錄（由修改 truth 的各個指令記錄）
├── plan.md              # 本文件
└── tasks.md             # 實作任務（由後續任務拆解產生，不由本指令建立）
```

### 原始碼（repo 根目錄）

```text
package.json                 # npm workspaces：extension、website、e2e；共用的 lint 與格式化指令
tsconfig.base.json
eslint.config.js
.prettierrc
docker-compose.yml           # MySQL，只綁定本機
.env.example
THIRD_PARTY_LICENSES.md      # 辭典來源與授權（R-05）

backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/linguaflow/
    │   │   ├── LinguaFlowApplication.java   # 進入點
    │   │   ├── common/                      # 錯誤回應、來源檢查、語言歸類、比對鍵
    │   │   ├── settings/                    # 設定：路由、服務、資料存取
    │   │   ├── vocabulary/                  # 單字庫、例句與詞彙量
    │   │   ├── lookup/                      # 辭典查詢、原形、單字庫翻譯的截取、AI 解釋
    │   │   ├── studytime/                   # 學習時間的補送與統計
    │   │   └── dictionaryimport/            # 辭典匯入的一次性命令
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/                # Flyway 遷移：使用者資料與辭典
    └── test/
        ├── java/linguaflow/
        │   ├── backend/                     # 後端 feature 的 step 與測試入口
        │   ├── database/                    # 資料庫 feature 的 step 與測試入口
        │   └── support/                     # 測試資料清除、假 Claude API
        └── resources/                       # 測試設定、小型固定辭典、語言歸類的測試資料

extension/
├── package.json
├── wxt.config.ts
├── tsconfig.json
├── public/dict/                             # 日文分詞辭典檔
└── src/
    ├── entrypoints/
    │   ├── page.ts                          # 頁面環境：字幕攔截、字幕軌、音軌與播放器狀態
    │   ├── content/                         # 內容腳本：畫面掛載、翻譯、滑鼠暫停、計時
    │   └── background.ts                    # 背景服務：呼叫後端、分詞、暫存補送、跨分頁協調
    ├── page/                                # 字幕事件解析、播放器讀取（YouTube 的選擇器集中於此）
    ├── subtitles/                           # 斷句合併、翻譯排程、標色比對
    ├── hover/                               # 滑鼠暫停狀態機
    ├── studytime/                           # 取樣累計、音軌判定、暫記、補送
    ├── tokenizer/                           # 日文詞的合併與其他語言分詞
    ├── messaging/                           # 頁面環境、內容腳本、背景服務的訊息格式
    ├── ui/                                  # 開關、字幕、解釋面板的 React 元件、樣式與文字
    ├── platform/                            # 正式版的翻譯器、時鐘與媒體取樣、服務網址
    └── platform-test/                       # 測試版的假模組

website/
├── package.json
├── vite.config.ts                           # 開發時轉發 API 請求
├── index.html
└── src/
    ├── main.tsx
    ├── api/                                 # 呼叫後端與錯誤轉換
    ├── hooks/                               # 載入、空狀態、錯誤與重試
    ├── pages/                               # 設定、單字庫、統計
    ├── components/
    ├── translation/                         # 單字的機器翻譯
    ├── styles/
    └── strings.ts                           # 繁體中文介面文字

e2e/
├── package.json
├── playwright.config.ts                     # 讀取 frontend 端點的 feature
├── steps/
├── support/                                 # 假 YouTube 頁面、服務轉送器、資料庫清除
├── fixtures/                                # 字幕、音軌與影片的固定資料
└── perf/                                    # SC-001～SC-005 的量測腳本
```

**結構決策**：採用後端、插件、網站三個專案的結構，並以 npm workspaces 管理插件、網站與 e2e 驗收測試專案；資料庫遷移放在存取它的後端內。
插件與網站是前端中兩個獨立的程式，分開是因為插件在服務無法連線時仍要顯示字幕與翻譯、不能影響 YouTube 的播放（FR-058、NFR-009），網站則只由本機服務提供（NFR-010）。
後端依功能分資料夾，每個功能內再分路由 → 服務 → 資料存取，讓單字、翻譯、狀態與例句的更新在服務層以同一個交易完成（NFR-008）。
插件把翻譯器、時鐘與媒體取樣、服務網址集中在可替換的一處，讓驗收情境能在不連線真實 YouTube、真實翻譯與真實 AI 服務的環境下重複驗證（NFR-016）。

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
| DB-02 | 單字庫項目資料表（文字、翻譯、類型、語言、狀態） | 資料庫端 | ADD | FR-028、FR-030～FR-032、FR-034、FR-038～FR-043、FR-055～FR-057、FR-062、NFR-007、NFR-008 |
| DB-03 | 例句資料表（原文） | 資料庫端 | ADD | FR-030、FR-032、FR-033、FR-042、NFR-007、NFR-008 |
| DB-04 | 學習時間紀錄資料表（語言、當地日期、長度） | 資料庫端 | ADD | FR-038、FR-050、FR-051、FR-053、FR-054、FR-057、NFR-007 |
| DB-05 | 辭典資料表（英文、日文的解釋與英文詞形變化） | 資料庫端 | ADD | FR-020～FR-022、FR-044、NFR-004、NFR-011 |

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
