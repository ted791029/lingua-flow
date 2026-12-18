# 技術堆疊

本文件列出系統目前採用的全部技術與專案自行實作的模組。各技術的選用理由見研究紀錄，編號寫成 `<plan>/R-xx`，對應 `specs/plans/<plan>-*/research.md`（例如 `002/R-08` 是編號 002 的 plan 的 research.md 中的 R-08）。API 路徑、資料表、元件與檔案名稱、遷移版本不在本文件，以各端點的介面文檔與程式為準。

---

## 執行環境

| 項目 | 技術 | 版本 | 研究紀錄 |
|------|------|------|----------|
| 後端執行環境與語言 | Java | 17 | 001/R-01 |
| 前端、插件與測試的執行環境 | Node.js | 24 | 001/R-01 |
| 資料庫 | MySQL | 8.4 LTS | 001/R-01 |
| 資料庫的執行方式 | Docker Compose | 隨 Docker 29 | 001/R-01 |
| 瀏覽器 | Chrome | 138 以上 | 001/R-01 |
| 後端套件管理 | Maven | 3.9.11 | 001/R-01 |
| 前端套件管理 | npm workspaces（`packages/core`、`apps/extension`、`apps/website`、`tests/e2e`） | 11 | 001/R-01、001/R-18、001/R-20、002/R-01 |

## 前端共用

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 插件與網站共用的領域型別與用例 | `core`（本專案的 workspace，不依賴框架與瀏覽器 API，外部服務以 port 定義） | 套件 | * | 001/R-18、001/R-20 |

## 插件

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 插件規格 | Chrome Manifest V3 | 內建 | — | 001/R-08 |
| 插件建置 | `wxt` | 套件 | ^0.21.5 | 001/R-08 |
| 插件的 React 整合 | `@wxt-dev/module-react` | 套件 | ^1.2.2 | 001/R-08 |
| 介面 | `react` | 套件 | ^19.3.1 | 001/R-08、001/R-15 |
| 介面繪製 | `react-dom` | 套件 | ^19.3.1 | 001/R-08、001/R-15 |
| 畫面隔離 | Shadow DOM | 內建 | — | 001/R-08 |
| 開關、暫存與快取 | `chrome.storage.local` | 內建 | — | 001/R-08、001/R-13、001/R-14 |
| 字幕取得 | 在頁面環境攔截播放器的字幕請求並解析字幕事件 | 自行實作 | — | 001/R-09 |
| 播放器狀態偵測 | 讀取播放器的字幕軌、音軌與 `video` 事件 | 自行實作 | — | 001/R-09 |
| 斷句合併 | 依句末標點、段數與間隔合併字幕段的純函式 | 自行實作 | — | 001/R-10 |
| 字幕與單字的機器翻譯 | Chrome 內建 `Translator` | 內建 | — | 001/R-10 |
| 翻譯排程 | 目前句優先、提前翻譯後續句子並快取結果的佇列 | 自行實作 | — | 001/R-10 |
| 滑鼠暫停 | 以 Pointer Events 的座標變化驅動的狀態機 | 自行實作 | — | 001/R-11 |
| 日文分詞 | `@sglkc/kuromoji` | 套件 | ^1.1.0 | 001/R-12 |
| 日文詞的合併 | 把自立語與後接的助動詞、接續助詞合併為一個詞 | 自行實作 | — | 001/R-12 |
| 其他語言分詞 | `Intl.Segmenter` | 內建 | — | 001/R-12 |
| 標色比對 | 單字雜湊表與片語前綴樹 | 自行實作 | — | 001/R-12 |
| 學習時間累計 | 取實際時間與影片前進時間較小值的取樣累計，跨分頁只計一處 | 自行實作 | — | 001/R-13 |
| 學習時間補送 | `chrome.alarms` 定時送出暫存紀錄 | 內建 | — | 001/R-13 |
| 設定與單字庫同步 | 載入影片頁時取得設定與當前學習語言的整份單字庫，失敗時沿用上次內容 | 自行實作 | — | 001/R-14 |

## 網站

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 建置工具 | `vite`（開發時以 proxy 把 API 請求轉發至後端） | 套件 | ^8.3.8 | 001/R-15 |
| 網站的 React 整合 | `@vitejs/plugin-react` | 套件 | ^6.3.0 | 001/R-15 |
| 路由 | `react-router` | 套件 | ^8.5.3 | 001/R-15 |
| 資料取得 | 以 `fetch` 統一處理載入、空狀態、錯誤與重試的 React hook | 自行實作 | — | 001/R-15 |
| 樣式 | CSS Modules ＋ CSS 自訂屬性 | 內建 | — | 001/R-15 |

## 後端

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 框架與版本管理 | `org.springframework.boot:spring-boot-starter-parent` | 套件 | 3.4.1 | 001/R-02 |
| HTTP 服務與靜態檔案 | `org.springframework.boot:spring-boot-starter-web` | 套件 | 3.4.1 | 001/R-02、001/R-15 |
| 輸入驗證 | `org.springframework.boot:spring-boot-starter-validation` | 套件 | 3.4.1 | 001/R-02 |
| 資料存取 | `org.springframework.boot:spring-boot-starter-data-jpa` | 套件 | 3.4.1 | 001/R-02、001/R-03 |
| 資料庫驅動 | `com.mysql:mysql-connector-j` | 套件 | 9.1.0 | 001/R-02 |
| 資料庫遷移 | `org.flywaydb:flyway-mysql` | 套件 | 10.20.1 | 001/R-02、001/R-03 |
| 交易 | Spring 宣告式交易 | 內建 | — | 001/R-03、001/R-20 |
| 領域物件與 JPA 實體的轉換 | 在 adapter 手寫的轉換 | 自行實作 | — | 001/R-20 |
| 唯讀查詢 | 以 `JdbcTemplate` 直接查出畫面欄位的唯讀 port | 自行實作 | — | 001/R-20 |
| 單字與例句的唯一判定 | 正規化比對鍵與原文雜湊的唯一索引 | 自行實作 | — | 001/R-04 |
| 語言歸類 | 以 BCP 47 主語言子標籤歸類 | 自行實作 | — | 001/R-04 |
| 辭典匯入 | 串流讀取 ECDICT 與中文維基詞典（日文含 `ruby` 的讀音）並批次寫入的一次性命令 | 自行實作 | — | 001/R-05 |
| 簡體轉臺灣繁體 | `com.github.houbb:opencc4j` | 套件 | 1.14.0 | 001/R-02、001/R-05 |
| 英文原形 | 依 ECDICT 的詞形變化欄位取得原形 | 自行實作 | — | 001/R-06 |
| 日文原形與讀音 | `com.atilika.kuromoji:kuromoji-ipadic` | 套件 | 0.9.0 | 001/R-02、001/R-06、001/R-21 |
| 原形的保存 | 加入單字庫時記下原形，網站以記下的原形查詢 | 自行實作 | — | 001/R-06 |
| 單字庫的排列 | 加入時決定的排列鍵（日文為平假名讀音），以二進位定序排序，取不到讀音的排在最後 | 自行實作 | — | 001/R-21 |
| 單字庫的翻譯 | 取辭典的第一項解釋並截到第一個逗號或分號，查詢辭典與加入單字共用 | 自行實作 | — | 001/R-19 |
| AI 解釋 | `com.anthropic:anthropic-java`（Claude API） | 套件 | 3.14.0 | 001/R-02、001/R-07 |
| 學習時間去重 | 以紀錄識別碼的唯一索引略過重送 | 自行實作 | — | 001/R-13 |
| 存取範圍 | 只監聽回送位址 | 內建 | — | 001/R-16 |
| 來源檢查 | 檢查請求的主機與來源是否在允許清單 | 自行實作 | — | 001/R-16 |

## 測試

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 前端 BDD | `playwright-bdd` | 套件 | ^9.2.1 | 001/R-17 |
| 瀏覽器自動化 | `@playwright/test` | 套件 | 1.65.1 | 001/R-17 |
| 前端測試的資料準備 | `mysql2` | 套件 | ^3.24.6 | 001/R-17 |
| 假 YouTube 頁面 | Playwright 路由提供的固定頁面與字幕 | 自行實作 | — | 001/R-17 |
| 插件測試版 | 建置時替換翻譯器、時鐘與服務網址的假模組 | 自行實作 | — | 001/R-17 |
| 假 Claude API | 測試啟動的假 HTTP 服務 | 自行實作 | — | 001/R-17 |
| 後端與資料庫 BDD | `io.cucumber:cucumber-java` | 套件 | 7.15.0 | 001/R-17 |
| Cucumber 的 Spring 整合 | `io.cucumber:cucumber-spring` | 套件 | 7.15.0 | 001/R-17 |
| Cucumber 的執行引擎 | `io.cucumber:cucumber-junit-platform-engine` | 套件 | 7.15.0 | 001/R-17 |
| 測試套件入口 | `org.junit.platform:junit-platform-suite` | 套件 | 1.11.4 | 001/R-17 |
| 後端測試支援 | `org.springframework.boot:spring-boot-starter-test` | 套件 | 3.4.1 | 001/R-17 |
| 效能量測 | Playwright 量測腳本 | 自行實作 | — | 001/R-17 |
| 後端架構測試 | `com.tngtech.archunit:archunit` | 套件 | 1.5.1 | 001/R-20 |
| 前端架構測試 | `eslint` 內建的 `no-restricted-imports` 與 `no-restricted-globals` | 內建 | — | 001/R-20 |

## 開發工具

| 項目 | 技術 | 類型 | 版本 | 研究紀錄 |
|------|------|------|------|----------|
| 前端語言 | `typescript` | 套件 | ~6.0.3 | 001/R-01 |
| Lint | `eslint` | 套件 | ^10.15.0 | 001/R-18 |
| TypeScript 的 Lint | `typescript-eslint` | 套件 | ^8.74.0 | 001/R-18 |
| React hooks 的 Lint | `eslint-plugin-react-hooks` | 套件 | ^7.1.1 | 001/R-18 |
| 格式化 | `prettier` | 套件 | ^3.10.1 | 001/R-18 |
| React 型別 | `@types/react` | 套件 | ^19.3.3 | 001/R-18 |
| React DOM 型別 | `@types/react-dom` | 套件 | ^19.3.0 | 001/R-18 |
| Chrome 型別 | `@types/chrome` | 套件 | ^0.3.8 | 001/R-18 |

## 套件安裝清單

| Workspace | 相依類型 | 套件與版本 |
|-----------|----------|------------|
| `apps/backend` | parent | `org.springframework.boot:spring-boot-starter-parent@3.4.1` |
| `apps/backend` | compile | `org.springframework.boot:spring-boot-starter-web@3.4.1`、`org.springframework.boot:spring-boot-starter-validation@3.4.1`、`org.springframework.boot:spring-boot-starter-data-jpa@3.4.1`、`org.flywaydb:flyway-mysql@10.20.1`、`com.anthropic:anthropic-java@3.14.0`、`com.atilika.kuromoji:kuromoji-ipadic@0.9.0`、`com.github.houbb:opencc4j@1.14.0` |
| `apps/backend` | runtime | `com.mysql:mysql-connector-j@9.1.0` |
| `apps/backend` | test | `io.cucumber:cucumber-java@7.15.0`、`io.cucumber:cucumber-spring@7.15.0`、`io.cucumber:cucumber-junit-platform-engine@7.15.0`、`org.junit.platform:junit-platform-suite@1.11.4`、`org.springframework.boot:spring-boot-starter-test@3.4.1`、`com.tngtech.archunit:archunit@1.5.1` |
| `packages/core` | dependencies | — |
| `apps/extension` | dependencies | `core@*`、`react@^19.3.1`、`react-dom@^19.3.1`、`@sglkc/kuromoji@^1.1.0` |
| `apps/extension` | devDependencies | `wxt@^0.21.5`、`@wxt-dev/module-react@^1.2.2`、`@types/chrome@^0.3.8` |
| `apps/website` | dependencies | `core@*`、`react@^19.3.1`、`react-dom@^19.3.1`、`react-router@^8.5.3` |
| `apps/website` | devDependencies | `vite@^8.3.8`、`@vitejs/plugin-react@^6.3.0` |
| `tests/e2e` | devDependencies | `@playwright/test@1.65.1`、`playwright-bdd@^9.2.1`、`mysql2@^3.24.6` |
| `.` | devDependencies | `typescript@~6.0.3`、`eslint@^10.15.0`、`typescript-eslint@^8.74.0`、`eslint-plugin-react-hooks@^7.1.1`、`prettier@^3.10.1`、`@types/react@^19.3.3`、`@types/react-dom@^19.3.0` |
