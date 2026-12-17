---
description: 'LinguaFlow 看 YouTube 學語言的實作任務清單'
---

# 任務：LinguaFlow 看 YouTube 學語言

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

- [X] T001 建立根目錄 `package.json`（npm workspaces：`core`、`extension`、`website`、`e2e`；devDependencies `typescript@~6.0.3`、`eslint@^10.15.0`、`typescript-eslint@^8.74.0`、`eslint-plugin-react-hooks@^7.1.1`、`prettier@^3.10.1`、`@types/react@^19.3.3`、`@types/react-dom@^19.3.0`；scripts `lint`（`eslint .`）、`format`（`prettier --write .`））、`tsconfig.base.json`（`strict: true`、`target` 與 `module` 為 `ES2023`、`moduleResolution: bundler`、`jsx: react-jsx`）、`eslint.config.js`（`typescript-eslint` 的 recommended 與 `eslint-plugin-react-hooks` 的 recommended，忽略各 workspace 的 `dist`、`.output`、`.wxt`）與 `.prettierrc`
  - 📎 必讀：`techstack.md › 套件安裝清單` — 根目錄（`.`）的 devDependencies 與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 開發工具` — Lint、格式化與型別宣告的工具以此為準
  - 📎 必讀：`research.md › R-18` — 檢查工具在根目錄共用的決定以此為準
- [X] T002 建立 `backend/pom.xml`：parent `org.springframework.boot:spring-boot-starter-parent:3.4.1`，`java.version` 為 17；compile 相依 `spring-boot-starter-web`、`spring-boot-starter-validation`、`spring-boot-starter-data-jpa`、`org.flywaydb:flyway-mysql:10.20.1`、`com.anthropic:anthropic-java:3.14.0`、`com.atilika.kuromoji:kuromoji-ipadic:0.9.0`、`com.github.houbb:opencc4j:1.14.0`；runtime 相依 `com.mysql:mysql-connector-j:9.1.0`；test 相依 `io.cucumber:cucumber-java:7.15.0`、`io.cucumber:cucumber-spring:7.15.0`、`io.cucumber:cucumber-junit-platform-engine:7.15.0`、`org.junit.platform:junit-platform-suite:1.11.4`、`spring-boot-starter-test`、`com.tngtech.archunit:archunit:1.5.1`；`maven-compiler-plugin` 加上 `-Xlint:all`
  - 📎 必讀：`techstack.md › 套件安裝清單 › backend` — backend 的相依與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`research.md › R-02、R-18` — 後端框架與只使用編譯器警告的決定以此為準
- [X] T003 建立 `core/package.json`（名稱 `core`、`type: module`、`exports` 指向 `./src/index.ts`，沒有任何 dependencies）、`core/tsconfig.json`（繼承 `tsconfig.base.json`，`lib` 只有 `ES2023`、不含 `DOM`，`types` 為空陣列）與 `core/src/index.ts`（空的匯出）
  - 📎 必讀：`techstack.md › 套件安裝清單 › core` — core 沒有執行期相依以此為準
  - 📎 必讀：`research.md › R-20` — core 的 `lib` 不含 DOM、不載入 chrome 型別以此為準
- [X] T004 建立 `extension/package.json`（dependencies `core@workspace:*`、`react@^19.3.1`、`react-dom@^19.3.1`、`@sglkc/kuromoji@^1.1.0`；devDependencies `wxt@^0.21.5`、`@wxt-dev/module-react@^1.2.2`、`@types/chrome@^0.3.8`；scripts `dev`（`wxt`）、`build`（`wxt build`）、`postinstall`（`wxt prepare`））、`extension/wxt.config.ts`（`srcDir: 'src'`、`modules: ['@wxt-dev/module-react']`）與 `extension/tsconfig.json`（繼承 `.wxt/tsconfig.json`）
  - 📎 必讀：`techstack.md › 套件安裝清單 › extension` — extension 的相依與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 插件` — 插件建置與 React 整合的工具以此為準
- [X] T005 建立 `website/package.json`（dependencies `core@workspace:*`、`react@^19.3.1`、`react-dom@^19.3.1`、`react-router@^8.5.3`；devDependencies `vite@^8.3.8`、`@vitejs/plugin-react@^6.3.0`；scripts `dev`（`vite`）、`build`（`vite build`））、`website/vite.config.ts`（`@vitejs/plugin-react`，`server.proxy` 把 `/api` 轉發到 `http://127.0.0.1:8080`，`build.outDir` 為 `dist`）、`website/tsconfig.json`（繼承 `tsconfig.base.json`，`lib` 含 `DOM`）與 `website/index.html`（`lang="zh-Hant"`、掛載點 `#root`、不載入任何外部資源）
  - 📎 必讀：`techstack.md › 套件安裝清單 › website` — website 的相依與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 網站` — 建置工具與開發時轉發 API 的方式以此為準
- [X] T006 建立 `e2e/package.json`（devDependencies `@playwright/test@1.65.1`、`playwright-bdd@^9.2.1`、`mysql2@^3.24.6`；scripts `test`（`bddgen && playwright test`））
  - 📎 必讀：`techstack.md › 套件安裝清單 › e2e` — e2e 的 devDependencies 與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 測試` — 前端 BDD 與資料準備的工具以此為準
- [X] T007 建立 `docker-compose.yml`（服務 `mysql` 使用映像 `mysql:8.4`，連接埠只綁定 `127.0.0.1:3306:3306`，具名 volume `mysql-data` 保存資料，`env_file: .env`，預設字元集 `utf8mb4`、定序 `utf8mb4_bin`）與 `.env.example`（`MYSQL_ROOT_PASSWORD`、`DB_USERNAME`、`DB_PASSWORD`、`ANTHROPIC_API_KEY`，值留空）；`.env` 加入 `.gitignore`
  - 📎 必讀：`techstack.md › 執行環境` — MySQL 版本與以 Docker Compose 執行的決定以此為準
  - 📎 必讀：`research.md › R-01、R-03、R-16` — 資料庫只綁定本機、資料保存方式與憑證只放在 `.env` 的決定以此為準

## Phase 2：Setup

- [X] T008 修改 `extension/package.json` 與 `website/package.json` 的 dependencies，把 `core@workspace:*` 改為 `core@*`，其餘相依、版本與 scripts 不變；在根目錄執行 `npm install` 成功，`npm ls core` 顯示 `extension` 與 `website` 的 `core` 都連到本機的 `core` workspace
  - 📎 必讀：`techstack.md › 套件安裝清單 › extension` — extension 對 core 的相依寫法以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 套件安裝清單 › website` — website 對 core 的相依寫法以此為準，不得增列清單以外的套件
  - 📎 必讀：`research.md › R-18` — npm workspaces 以 `core@*` 連到本機 workspace 的決定以此為準

## Phase 3：Foundational

- [X] T009 實作 `backend/src/main/java/linguaflow/LinguaFlowApplication.java`（`@SpringBootApplication` 進入點）與 `backend/src/main/resources/application.yml`：`spring.config.import` 匯入根目錄的 `.env`（`optional:file:../.env[.properties]`）、`server.address: 127.0.0.1`、`server.port: 8080`、資料來源以 `DB_USERNAME`、`DB_PASSWORD` 連到 `127.0.0.1:3306`、`spring.jpa.hibernate.ddl-auto: validate`、`spring.flyway.schemas` 為 `linguaflow`、`linguaflow_dict`，Claude 金鑰只由環境變數 `ANTHROPIC_API_KEY` 讀入、不寫入任何設定檔與回應
  - NFR 約束：NFR-010、NFR-012
  - 📎 必讀：`research.md › R-02、R-16、R-18` — 進入點、只監聽回送位址與以 `.env` 提供設定的決定以此為準
  - 📎 必讀：`spec.md › NFR-010` — 網站與資料只能由這台電腦存取的要求以此為準
  - 📎 必讀：`spec.md › NFR-012` — AI 憑證不得從插件或網站取得的要求以此為準
- [X] T010 建立 Flyway 遷移骨架 `backend/src/main/resources/db/migration/V1__create_schemas.sql`：以 placeholder `${user_schema}`、`${dict_schema}` 建立兩個 schema（字元集 `utf8mb4`、定序 `utf8mb4_bin`），正式設定在 `backend/src/main/resources/application.yml` 的 `spring.flyway.placeholders` 指定為 `linguaflow`、`linguaflow_dict`；資料表一律由後續 Phase 的綠燈以新的遷移檔加入
  - 📎 必讀：`data-migration.md › 遷移步驟` — 兩個 schema 的建立順序、字元集與定序以此為準
  - 📎 必讀：`research.md › R-03` — 以 Flyway 遷移的做法以此為準
- [X] T011 建立 `backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`：以 ArchUnit（JUnit Jupiter 執行，每條規則加 `allowEmptyShould(true)`）匯入 `linguaflow` 套件並檢查（1）每個限界上下文 `..adapter..` → `..application..` → `..domain..` 的依賴方向，`..domain..` 不得引用 `..application..`、`..adapter..`，`..application..` 不得引用 `..adapter..`；（2）`..domain..` 不得引用 `org.springframework..`、`jakarta.persistence..`、`com.fasterxml.jackson..`；（5）`settings`、`lookup`、`vocabulary`、`studytime` 之間只能引用對方的 `..application..`（含 `application.port`），且以 slices 檢查沒有循環；只建立檢查、不撰寫任何業務程式，以 `mvn -f backend/pom.xml test -Dtest=LayerRulesTest` 執行並在空的分層目錄上通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 後端的限界上下文、分層目錄與上下文之間允許的依賴以此為準
  - 📎 必讀：`research.md › R-20` — 架構測試的工具與檢查項目以此為準
- [X] T012 在 `eslint.config.js` 加入架構規則並在根目錄 `package.json` 加上 script `arch`（`eslint --no-error-on-unmatched-pattern core/src extension/src website/src`）：以 `no-restricted-imports` 檢查（1）`extension/src/domain/**` 不得引用 `application/`、`adapter/`、`ui/`、`entrypoints/`，`extension/src/application/**` 不得引用 `adapter/`、`ui/`、`entrypoints/`，`core/src/domain/**` 不得引用 `core/src/application/`；（3）`extension/src/domain/**`、`extension/src/application/**`、`core/src/**` 不得引用 `react`、`react-dom`、`wxt`、`#imports`，並以 `no-restricted-globals` 禁用 `chrome`、`browser`、`window`、`document`，以 ESLint 內建的 `no-restricted-syntax` 禁用 `Document`、`Window`、`Element`、`Node`、`Event` 與 `HTML*Element` 型別參照；（4）`core/src/**` 不得引用 `extension`、`website` 與指向這兩個目錄的相對路徑，`website/src/domain/**`、`website/src/application/**` 一律以 `no-restricted-syntax` 的 `Program` 選擇器回報錯誤；只建立檢查、不撰寫任何業務程式，以 `npm run arch` 執行並在空的分層目錄上通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 插件、`core` 與網站的分層目錄以此為準
  - 📎 必讀：`research.md › R-20` — 前端以 ESLint 內建規則做架構檢查的決定以此為準
- [X] T013 建立後端與資料庫端的 Cucumber 測試入口：`backend/src/test/java/linguaflow/backend/RunBackendFeaturesTest.java`（`@Suite`、`@IncludeEngines("cucumber")`、`@SelectDirectories("../specs/truth/features/backend")`、glue 為 `linguaflow.backend`）與 `backend/src/test/java/linguaflow/backend/CucumberSpringConfiguration.java`（`@CucumberContextConfiguration`、`@SpringBootTest(webEnvironment = RANDOM_PORT)`、`@ActiveProfiles("test")`）；`backend/src/test/java/linguaflow/database/RunDatabaseFeaturesTest.java`（選取 `../specs/truth/features/database`、glue 為 `linguaflow.database`）與 `backend/src/test/java/linguaflow/database/CucumberSpringConfiguration.java`（`webEnvironment = NONE`）；`backend/src/test/resources/application-test.yml`（測試資料庫 `linguaflow_test`、`linguaflow_dict_test` 與對應的 Flyway placeholder，`ANTHROPIC_BASE_URL` 指向假 Claude API）；`backend/src/test/java/linguaflow/support/FakeClaudeApi.java`（測試啟動的假 HTTP 服務，可切換成功、錯誤與逾時並保留收到的呼叫紀錄）；以 `mvn -f backend/pom.xml test -Dtest=RunBackendFeaturesTest` 與 `mvn -f backend/pom.xml test -Dtest=RunDatabaseFeaturesTest` 執行；不撰寫任何 step definitions 與起點
  - 📎 必讀：`research.md › R-17` — 後端與資料庫 BDD 的工具、測試資料庫與假 Claude API 的做法以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 測試入口、step 與測試支援的目錄以此為準
- [X] T014 實作機器翻譯的 port 與正式 adapter：`core/src/application/port/MachineTranslator.ts`（依來源語言與目標語言翻譯文字、回報無法翻譯），`extension/src/adapter/translator/chrome/ChromeTranslator.ts` 與 `website/src/adapter/translator/chrome/ChromeTranslator.ts` 以 Chrome 內建 `Translator` 在瀏覽器內翻譯並快取已建立的翻譯器，不得把字幕或選取的內容送到任何服務
  - NFR 約束：NFR-002
  - 📎 必讀：`research.md › R-10` — Chrome 內建翻譯的使用方式與快取以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — port 與兩個正式 adapter 的位置以此為準
  - 📎 必讀：`spec.md › NFR-002` — 字幕翻譯必須在瀏覽器內完成的要求以此為準
- [X] T015 實作插件的進入點骨架：`extension/src/entrypoints/background.ts`、`extension/src/entrypoints/content/index.ts`（在 YouTube 影片頁建立 open 模式的 Shadow DOM 掛載點並載入樣式）、`extension/src/entrypoints/page.ts`（頁面環境的空組裝）、`extension/src/ui/styles/tokens.css`（複製設計代幣）；在 `extension/wxt.config.ts` 寫入 manifest：固定的 `key`、`permissions` 為 `storage`、`alarms`，`host_permissions` 為 `https://www.youtube.com/*`、`http://127.0.0.1:8080/*`，`page.ts` 列入 `web_accessible_resources`
  - 📎 必讀：`research.md › R-08、R-16` — 插件架構、Shadow DOM 與以固定 `key` 產生插件識別碼的決定以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 插件畫面的定位方式與設計代幣以此為準
  - 📎 必讀：`ui/tokens.css › :root` — 設計代幣的值以此為準
- [X] T016 實作插件可替換的平台 adapter 與測試版：`extension/src/application/port/Clock.ts`、`MediaSampler.ts`、`ServiceEndpoint.ts`，正式版 `extension/src/adapter/platform/` 下的 `systemClock.ts`、`videoMediaSampler.ts`、`serviceEndpoint.ts`（服務網址 `http://127.0.0.1:8080`），測試版 `extension/src/adapter/platform-test/` 下的 `fakeClock.ts`、`fakeMediaSampler.ts`、`fakeTranslator.ts`、`relayEndpoint.ts`（由測試設定時間、取樣、翻譯結果與服務網址）；`extension/wxt.config.ts` 依建置模式 `test` 以別名把 `platform/` 與翻譯器換成 `platform-test/`，`extension/package.json` 加上 script `build:test`（`wxt build --mode test`），正式版的建置結果不得含 `platform-test/`
  - NFR 約束：NFR-016
  - 📎 必讀：`research.md › R-17、R-20` — 插件測試版替換的三種 adapter 與正式版不含假 adapter 的決定以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 測試替換的範圍以此為準
  - 📎 必讀：`spec.md › NFR-016` — 驗收情境不連線真實服務、重複 10 次結果一致的要求以此為準
- [X] T017 實作網站骨架與後端提供網站的方式：`website/src/main.tsx`（`react-router` 的路由 `/settings`、`/vocabulary`、`/stats`，三頁先掛空的頁面元件）、`website/src/ui/styles/tokens.css`（複製設計代幣）與 `website/src/ui/styles/base.css`；`backend/src/main/java/linguaflow/config/WebsiteConfig.java`：由設定值 `linguaflow.website-dir`（預設 `../website/dist`）提供網站靜態檔，`/settings`、`/vocabulary`、`/stats` 轉到 `index.html`，`/api/**` 不受影響
  - 📎 必讀：`research.md › R-15` — 網站架構與由本機服務提供網站的決定以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 網站的定位方式、版面與設計代幣以此為準
  - 📎 必讀：`ui/tokens.css › :root` — 設計代幣的值以此為準
- [X] T018 實作辭典匯入的一次性命令 `backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/DictionaryImportCommand.java`（以啟動參數 `--import-dictionary=<語言>` 與 `--source=<檔案>` 執行，完成後結束程式）、`backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/EcdictReader.java`（串流讀取 `ecdict.csv` 的單字、音標、中文解釋與詞形變化，略過沒有中文解釋的列）、`backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/WiktionaryReader.java`（串流讀取 `raw-wiktextract-data.jsonl.gz` 中 `lang_code` 為 `ja` 的詞條、轉址與 `ruby` 讀音）：解釋以 `opencc4j` 轉成臺灣繁體，保存詞條原寫法與比對鍵，在同一個交易中刪除該語言的 `dictionary_entries`、`dictionary_inflections` 再批次寫入；建立 `THIRD_PARTY_LICENSES.md` 記下 ECDICT（MIT）與中文維基詞典（CC BY-SA 4.0）的來源與授權，辭典檔不納入版控
  - 📎 必讀：`research.md › R-04、R-05、R-06` — 辭典來源、欄位取捨、讀音、原寫法、比對鍵與匯入方式以此為準
  - 📎 必讀：`data/data-model.dbml › Project linguaflow › 交易邊界 › 匯入一種語言的辭典` — 匯入的交易範圍與失敗處理以此為準
  - 📎 必讀：`data/查詢解釋.dbml › Table dictionary_entries、Table dictionary_inflections` — 匯入寫入的欄位以此為準
- [X] T019 建立前端 BDD 的測試設定與執行環境：`e2e/playwright.config.ts`（`defineBddConfig` 讀取 `../specs/truth/features/frontend/*.feature`、steps 為 `e2e/steps/**/*.ts` 與 `e2e/support/**/*.ts`，`workers: 1`，`PLAYWRIGHT_BROWSERS_PATH` 指向 `%LOCALAPPDATA%\ms-playwright`，`globalSetup`、`globalTeardown`）；`e2e/support/globalSetup.ts`（建置插件測試版 `npm run build:test -w extension` 與網站 `npm run build -w website`，以 `e2e/fixtures/dictionary/` 的小型辭典檔執行 T018 的匯入命令寫入 `linguaflow_dict_test`，啟動假 Claude API、插件專用的服務轉送器與連接測試資料庫 `linguaflow_test`、`linguaflow_dict_test` 的後端 `http://127.0.0.1:8080`）、`e2e/support/globalTeardown.ts`、`e2e/support/fakeClaudeApi.ts`（可切換正常、錯誤與逾時）、`e2e/support/serviceRelay.ts`（轉送到後端，可停止與恢復以模擬服務無法連線）、`e2e/support/db.ts`（`mysql2` 連線池）、`e2e/support/browser.ts`（以全新的使用者資料夾啟動載入插件測試版的 Chrome 持久情境）；不撰寫任何 step definitions 與起點
  - 📎 必讀：`research.md › R-17` — 前端 BDD 的工具、插件測試版、假 Claude API、服務轉送器與測試資料庫的做法以此為準
  - 📎 必讀：`research.md › R-05` — 辭典以匯入命令寫入的做法以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 測試替換與插件畫面定位以此為準
- [X] T020 建立假 YouTube 頁面與固定資料：`e2e/support/fakeYoutube.ts`（以 Playwright 路由攔截 `https://www.youtube.com/watch?v=*`，提供有 `video` 元素、字幕軌、音軌清單與字幕請求回應的固定頁面，可設定音軌語言、是否自動配音、延後讀到字幕的時間，不覆寫 `video.currentTime`）；`e2e/fixtures/videos/` 下五部影片的字幕、音軌與每句時間：`morning-talk.json`（英文原音；英文依序 "I ate an apple this morning."（在 YouTube 分成 "I ate an apple" 與 "this morning." 兩段）、"Apple pie is great."、"Let's call it a day."，另有 "So long story short, we stayed home."、"He left the room."；日文 "映画を見に行きました。"、"明後日また会いましょう。"、"YouTubeを見ました。"、"彼は百歳まで生きた。"）、`silent-walk.json`（字幕已打開但沒有內容）、`tokyo-walk.json`（日文原音）、`bonjour-paris.json`（法文字幕，含 "J'aime ce café."，可自動翻譯成英文）、`daily-habits.json`（英文，含 "She learns day by day."）；`e2e/fixtures/dictionary/` 下的小型辭典檔 `ecdict.csv`（apple、home、short、leave、left、go、call it a day 等，詞條小寫，詞形變化 went→go、left→leave）與 `ja-wiktextract.jsonl`（映画（えいが）、行く、明後日（ruby 為あさって、第一個意思「後天」）、生きる（いきる，第一個意思「活」）；不收錄 YouTube、生きた）
  - 📎 必讀：`research.md › R-09、R-17` — 假 YouTube 頁面、字幕請求與播放器狀態的模擬方式以此為準
  - 📎 必讀：`research.md › R-05、R-21` — 辭典檔的格式、讀音與排列所用的讀音以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 假頁面要提供的播放器與字幕元素以此為準

## Phase 4：backend/雙語字幕.feature

**驗收 AC**：AC-02

**NFR 約束**：NFR-007、NFR-008、NFR-010、NFR-011

**預計修改**：`backend/src/main/java/linguaflow/settings/domain/Settings.java`、`SettingsRepository.java`，`backend/src/main/java/linguaflow/settings/application/GetSettings.java`、`ChangeNativeLanguage.java`、`ChooseLearningLanguage.java`，`backend/src/main/java/linguaflow/settings/adapter/SettingsController.java`、`SettingsEntity.java`、`JpaSettingsRepository.java`，`backend/src/main/java/linguaflow/shared/domain/LanguageCode.java`，`backend/src/main/resources/db/migration/V2__create_settings_and_dictionary.sql`、`V3__create_user_data_tables.sql`

**📎 必讀**：

- `data/設定.dbml › Table settings` — 設定資料表的欄位與唯一一列以此為準
- `data/查詢解釋.dbml › Table dictionary_entries、Table dictionary_inflections` — 起點寫入的辭典資料表欄位以此為準
- `data/單字庫.dbml › Table vocabulary_entries、Table example_sentences` — 起點會清空的單字庫資料表欄位以此為準
- `data/學習時間.dbml › Table study_time_records` — 起點會清空的學習時間資料表欄位以此為準
- `data-migration.md › 遷移步驟` — 各資料表建立的順序以此為準
- `research.md › R-03、R-04` — 遷移方式與語言歸類以此為準
- `spec.md › NFR-007、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 設定上下文的分層與遷移檔的位置以此為準

- [X] T021 [紅燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions 與 Driver，確認因 `settings` 資料表與設定 API 尚未建立而失敗
- [X] T022 [綠燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：新增遷移建立 `settings`（含唯一一列）、`dictionary_entries`、`dictionary_inflections`，以及起點會清空的 `vocabulary_entries`、`example_sentences`、`study_time_records` 的欄位（唯一索引、外鍵與 `study_time_records` 的主鍵留給 database 的 Phase）；實作設定上下文的領域物件、取得設定、更改母語與選擇學習語言的用例與 `GET /api/settings`、`PUT /api/settings/native-language`、`PUT /api/settings/learning-language`，讓 feature 通過
- [X] T023 [重構] 範疇：`specs/truth/features/backend/雙語字幕.feature`：整理設定上下文的領域物件、JPA 轉換與 step，不改變行為

## Phase 5：frontend/雙語字幕.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-04

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-009、NFR-013、NFR-014、NFR-015、NFR-016

**預計修改**：`extension/src/domain/sentenceMerge.ts`、`captionTrack.ts`，`extension/src/application/translateSubtitles.ts`、`syncSettings.ts`，`extension/src/application/port/SubtitleSource.ts`、`Player.ts`、`SettingsStore.ts`，`extension/src/adapter/youtube/captionInterceptor.ts`、`playerReader.ts`，`extension/src/adapter/messaging/bridge.ts`，`extension/src/adapter/api/apiClient.ts`，`extension/src/adapter/storage/switchStore.ts`、`settingsCache.ts`，`extension/src/ui/SwitchButton.tsx`、`SubtitleOverlay.tsx`、`strings.ts`，`extension/src/entrypoints/page.ts`，`extension/src/entrypoints/content/index.ts`，`website/src/ui/pages/SettingsPage.tsx`，`website/src/adapter/api/settingsApi.ts`

**📎 必讀**：

- `contracts/paths/設定/api_settings.yaml › getSettings` — 插件與網站取得設定呼叫的 API 與回應以此為準
- `contracts/paths/設定/api_settings_native-language.yaml › setNativeLanguage` — 網站更改母語呼叫的 API 與錯誤以此為準
- `contracts/paths/單字庫/api_vocabulary_all.yaml › getAllVocabulary` — 插件載入影片頁時取得整份單字庫呼叫的 API 以此為準
- `research.md › R-08、R-09、R-10、R-14、R-15` — 插件架構、字幕與播放器狀態的取得、斷句合併與翻譯、同步與網站架構的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-009、NFR-013、NFR-014、NFR-015、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 插件各層與網站頁面的位置以此為準

- [X] T024 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：撰寫 11 條 Rule、14 個 Example 的 step definitions 與頁面 Driver，確認因影片頁沒有插件的開關而失敗
- [X] T025 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：實作插件開關與保留、字幕攔截與斷句合併、原文與母語翻譯的雙語字幕、隱藏 YouTube 原本的字幕、切換字幕語言、字幕未打開與沒有內容的提示、載入影片頁時取得設定，以及網站設定頁的母語選擇，讓 feature 通過
- [X] T026 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：整理字幕攔截、翻譯排程、開關元件與 step，不改變行為

## Phase 6：frontend/滑鼠暫停.feature

**驗收 AC**：AC-04、AC-05、AC-06

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-009、NFR-013、NFR-015、NFR-016

**預計修改**：`extension/src/domain/hoverPause.ts`，`extension/src/application/hoverPauseController.ts`，`extension/src/adapter/youtube/playerReader.ts`，`extension/src/ui/SubtitleOverlay.tsx`

**📎 必讀**：

- `research.md › R-11` — 以 Pointer Events 驅動的滑鼠暫停狀態機以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-009、NFR-013、NFR-015、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 插件領域、用例與畫面的位置以此為準

- [X] T027 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：撰寫 8 條 Rule、8 個 Example 的 step definitions 與頁面 Driver，確認因滑鼠移到插件字幕上時影片沒有暫停而失敗
- [X] T028 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：實作滑鼠暫停狀態機：移入暫停並停留在該句、移開時只恢復由插件暫停的影片、關閉開關時恢復播放、使用者暫停或手動播放後不再介入、離開後再次移入再暫停，讓 feature 通過
- [X] T029 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：整理滑鼠暫停狀態機與 step，不改變行為

## Phase 7：backend/查詢解釋.feature

**驗收 AC**：AC-07、AC-08、AC-09、AC-12、AC-15、AC-27、AC-28、AC-29

**NFR 約束**：NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016

**預計修改**：`backend/src/main/java/linguaflow/lookup/domain/Dictionary.java`、`DictionaryExplanation.java`、`TranslationExcerpt.java`，`backend/src/main/java/linguaflow/lookup/application/LookUpDictionary.java`、`RequestAiExplanation.java`，`backend/src/main/java/linguaflow/lookup/application/port/AiService.java`、`JapaneseTokenizer.java`，`backend/src/main/java/linguaflow/lookup/adapter/web/LookupController.java`，`backend/src/main/java/linguaflow/lookup/adapter/dictionary/ecdict/EcdictDictionary.java`，`backend/src/main/java/linguaflow/lookup/adapter/dictionary/wiktionary/WiktionaryDictionary.java`，`backend/src/main/java/linguaflow/lookup/adapter/ai/claude/ClaudeAiService.java`，`backend/src/main/java/linguaflow/lookup/adapter/tokenizer/kuromoji/KuromojiTokenizer.java`，`backend/src/main/java/linguaflow/vocabulary/domain/VocabularyEntry.java`、`VocabularyEntryRepository.java`，`backend/src/main/java/linguaflow/vocabulary/application/AddVocabularyEntry.java`、`ChangeTranslation.java`、`LookUpVocabularyEntry.java`，`backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`VocabularyEntryEntity.java`、`JpaVocabularyEntryRepository.java`，`backend/src/main/java/linguaflow/config/ApiErrorHandler.java`

**📎 必讀**：

- `data/查詢解釋.dbml › Table dictionary_entries、Table dictionary_inflections` — 辭典查詢、原形與讀音的欄位與索引以此為準
- `data/單字庫.dbml › Table vocabulary_entries、Table example_sentences` — 起點加入單字與修改翻譯寫入的欄位以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 加入單字或片語、修改單字的翻譯` — 起點用到的寫入的交易範圍以此為準
- `research.md › R-05、R-06、R-07、R-19` — 辭典查詢、詞形變化的原形、AI 解釋與將存的翻譯的做法以此為準
- `spec.md › NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 查詢解釋上下文、四種外部服務的 port 與 adapter 的位置以此為準

- [X] T030 [紅燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：撰寫 7 條 Rule、10 個 Example 的 step definitions 與 Driver，確認因 `GET /api/dictionary` 回 404 而失敗
- [X] T031 [綠燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：實作查詢辭典（母語辭典、原形、沒有收錄、沒有可用的辭典、將存的翻譯）、經 `AiService` 請 AI 解釋與失敗回覆，以及起點與步驟用到的加入單字、修改翻譯、列出單字庫與在單字庫查看解釋的 API，讓 feature 通過
- [X] T032 [重構] 範疇：`specs/truth/features/backend/查詢解釋.feature`：整理查詢解釋的用例、辭典與 AI 的 adapter 與 step，不改變行為

## Phase 8：frontend/查詢解釋.feature

**驗收 AC**：AC-07、AC-08、AC-09、AC-22、AC-27、AC-28、AC-29

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016

**預計修改**：`core/src/domain/selection.ts`、`explanation.ts`，`core/src/application/lookUpExplanation.ts`、`requestAiExplanation.ts`，`core/src/application/port/DictionaryLookup.ts`、`AiExplainer.ts`、`ExplanationView.ts`，`extension/src/domain/japaneseWordMerge.ts`，`extension/src/application/selectWord.ts`，`extension/src/application/port/JapaneseTokenizer.ts`，`extension/src/adapter/tokenizer/kuromoji/kuromojiTokenizer.ts`，`extension/src/adapter/api/apiClient.ts`，`extension/src/ui/ExplanationPanel.tsx`、`SubtitleOverlay.tsx`、`strings.ts`，`extension/public/dict/`

**📎 必讀**：

- `contracts/paths/查詢解釋/api_dictionary.yaml › lookUpDictionary` — 解釋面板查詢辭典呼叫的 API、回應與錯誤以此為準
- `contracts/paths/查詢解釋/api_explanations.yaml › requestAiExplanation` — 解釋面板請 AI 解釋呼叫的 API、回應與錯誤以此為準
- `contracts/paths/設定/api_settings_native-language.yaml › setNativeLanguage` — 步驟中在網站更改母語呼叫的 API 以此為準
- `research.md › R-06、R-10、R-12` — 詞形變化、機器翻譯與分詞、選取的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — `core` 的用例與 port、插件分詞與解釋面板的位置以此為準

- [X] T033 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：撰寫 15 條 Rule、18 個 Example 的 step definitions 與頁面 Driver，確認因點選字幕中的單字後沒有開啟解釋面板而失敗
- [X] T034 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：實作點選與拖曳選取、日文詞尾合併、解釋面板的選取內容、原句、辭典解釋、原形、沒有收錄時標示過的機器翻譯、手動請 AI 解釋與失敗提示、面板開啟時維持暫停、換影片時關閉面板與服務無法連線的提示，讓 feature 通過
- [X] T035 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：整理 `core` 的查看解釋用例、解釋面板與 step，不改變行為

## Phase 9：database/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-007、NFR-008

**預計修改**：`backend/src/main/resources/db/migration/V4__vocabulary_unique_keys.sql`

**📎 必讀**：

- `research.md › R-04` — 比對鍵與原文雜湊的唯一判定以此為準
- `spec.md › NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 遷移檔的位置以此為準

- [X] T036 [紅燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions 與資料表 Driver，確認因 `uk_vocabulary_entries_language_key` 尚未建立、重複的單字仍能寫入而失敗
- [X] T037 [綠燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：新增遷移建立 `uk_vocabulary_entries_language_key` 與 `uk_example_sentences_entry_original`，讓 feature 通過
- [X] T038 [重構] 範疇：`specs/truth/features/database/加入單字庫.feature`：整理遷移檔與資料表 Driver，不改變行為

## Phase 10：backend/加入單字庫.feature

**驗收 AC**：AC-10、AC-11、AC-13、AC-14、AC-31

**NFR 約束**：NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016

**預計修改**：`backend/src/main/java/linguaflow/vocabulary/domain/VocabularyEntry.java`、`ExampleSentences.java`、`SortKey.java`、`VocabularyEntryRepository.java`，`backend/src/main/java/linguaflow/vocabulary/application/AddVocabularyEntry.java`、`ChangeStatus.java`，`backend/src/main/java/linguaflow/vocabulary/application/port/VocabularyQuery.java`，`backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`VocabularyEntryEntity.java`、`JpaVocabularyEntryRepository.java`、`JdbcVocabularyQuery.java`，`backend/src/main/java/linguaflow/shared/domain/LanguageCode.java`、`MatchKey.java`，`test-data/language.json`、`match-key.json`

**📎 必讀**：

- `data/單字庫.dbml › Table vocabulary_entries、Table example_sentences` — 單字庫項目與例句的欄位、唯一索引以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 加入單字或片語、再次加入、切換狀態` — 加入、再次加入與切換狀態的交易範圍以此為準
- `data/查詢解釋.dbml › Table dictionary_entries` — 加入時取得詞條原寫法、原形與讀音的欄位以此為準
- `research.md › R-04、R-06、R-19、R-21` — 語言歸類、比對鍵、原形、將存的翻譯與排列鍵的做法以此為準
- `spec.md › NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 單字庫上下文與共用值物件的位置、`test-data/` 共用測試資料以此為準

- [X] T039 [紅燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：撰寫 15 條 Rule、19 個 Example 的 step definitions 與 Driver，確認因再次加入、例句上限、語言歸類與辭典詞條大小寫的規則尚未實作而失敗
- [X] T040 [綠燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：實作單字庫項目的領域規則（同語言比對鍵唯一、再次加入更新狀態並多存一句例句、例句不重複與達上限刪除最舊、翻譯取自辭典且再次加入時保留、地區不同歸入同一語言、以辭典詞條的大小寫存入）、切換狀態與插件取得整份單字庫的唯讀查詢，並以 `test-data/` 的語言歸類與比對鍵案例對照 `LanguageCode` 與 `MatchKey`，讓 feature 通過
- [X] T041 [重構] 範疇：`specs/truth/features/backend/加入單字庫.feature`：整理單字庫項目的領域物件、JPA 轉換、唯讀查詢與 step，不改變行為

## Phase 11：frontend/加入單字庫.feature

**驗收 AC**：AC-10、AC-11、AC-12、AC-26、AC-31、AC-41

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016

**預計修改**：`core/src/domain/vocabulary.ts`、`matchKey.ts`、`language.ts`，`extension/src/domain/highlightMatcher.ts`、`addEligibility.ts`，`extension/src/application/addToVocabulary.ts`、`highlightSubtitles.ts`，`extension/src/adapter/api/apiClient.ts`，`extension/src/adapter/storage/vocabularyCache.ts`，`extension/src/ui/ExplanationPanel.tsx`、`SubtitleOverlay.tsx`、`strings.ts`，`website/src/ui/pages/VocabularyPage.tsx`，`website/src/adapter/api/vocabularyApi.ts`

**📎 必讀**：

- `contracts/paths/單字庫/api_vocabulary.yaml › addVocabularyEntry、listVocabulary` — 解釋面板加入單字與網站列出單字庫呼叫的 API 與錯誤以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml › setVocabularyStatus` — 解釋面板切換狀態呼叫的 API 以此為準
- `contracts/paths/單字庫/api_vocabulary_all.yaml › getAllVocabulary` — 插件標色取得整份單字庫呼叫的 API 以此為準
- `contracts/paths/查詢解釋/api_dictionary.yaml › lookUpDictionary` — 面板顯示將存的翻譯取自的回應以此為準
- `research.md › R-04、R-12、R-14、R-19` — 比對鍵、分詞與標色、同步與將存的翻譯的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — `core` 的領域型別、插件標色與網站單字庫頁的位置以此為準

- [X] T042 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：撰寫 16 條 Rule、16 個 Example 的 step definitions 與頁面 Driver，確認因解釋面板沒有加入單字庫的操作而失敗
- [X] T043 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：實作解釋面板的將存的翻譯、加入與切換狀態、已在單字庫的狀態、不能加入的原因，插件字幕依單字庫立即標色（片語與單字重疊同時可見、同長片語取先出現者、重新整理後依單字庫標色），以及網站單字庫頁的列表，讓 feature 通過
- [X] T044 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：整理標色比對、加入流程、解釋面板與 step，不改變行為

## Phase 12：backend/設定.feature

**驗收 AC**：AC-25、AC-26、AC-30

**NFR 約束**：NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016、NFR-017

**預計修改**：`backend/src/main/java/linguaflow/settings/domain/Settings.java`，`backend/src/main/java/linguaflow/settings/application/ChooseLearningLanguage.java`、`ChangeNativeLanguage.java`，`backend/src/main/java/linguaflow/vocabulary/application/port/VocabularyQuery.java`，`backend/src/main/java/linguaflow/vocabulary/adapter/JdbcVocabularyQuery.java`、`VocabularyCountsController.java`，`backend/src/main/java/linguaflow/studytime/application/port/StudyTimeQuery.java`，`backend/src/main/java/linguaflow/studytime/adapter/StudyTimeController.java`、`JdbcStudyTimeQuery.java`，`backend/src/main/java/linguaflow/config/ApiErrorHandler.java`

**📎 必讀**：

- `data/設定.dbml › Table settings` — 母語與學習語言的欄位以此為準
- `data/單字庫.dbml › Table vocabulary_entries` — 依學習語言列出與計數的欄位與索引以此為準
- `data/學習時間.dbml › Table study_time_records` — 依學習語言統計的欄位與索引以此為準
- `research.md › R-04、R-20` — 語言歸類與唯讀 port 的做法以此為準
- `spec.md › NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 設定、單字庫與學習時間上下文的位置，以及上下文之間的依賴以此為準

- [X] T045 [紅燈] 範疇：`specs/truth/features/backend/設定.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions 與 Driver，確認因學習語言與母語相同仍被接受、學習時間與詞彙量的 API 回 404 而失敗
- [X] T046 [綠燈] 範疇：`specs/truth/features/backend/設定.feature`：實作學習語言不能與母語相同、不能改回沒有學習語言、尚未選擇學習語言時單字庫為空且學習時間與詞彙量回覆沒有當前學習語言、切換學習語言後列表與插件取得的單字庫只含該語言、尚未設定母語時設定沒有母語，讓 feature 通過
- [X] T047 [重構] 範疇：`specs/truth/features/backend/設定.feature`：整理設定的領域規則、唯讀查詢的語言條件與 step，不改變行為

## Phase 13：frontend/設定.feature

**驗收 AC**：AC-25、AC-26、AC-30

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-006、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016、NFR-017

**預計修改**：`website/src/ui/pages/SettingsPage.tsx`、`VocabularyPage.tsx`、`StatsPage.tsx`，`website/src/ui/components/LanguagePrompt.tsx`，`website/src/adapter/api/settingsApi.ts`、`studyTimeApi.ts`、`vocabularyCountsApi.ts`，`extension/src/domain/addEligibility.ts`、`studyTimer.ts`，`extension/src/application/syncSettings.ts`，`extension/src/ui/ExplanationPanel.tsx`、`strings.ts`

**📎 必讀**：

- `contracts/paths/設定/api_settings.yaml › getSettings` — 插件與網站取得設定呼叫的 API 以此為準
- `contracts/paths/設定/api_settings_learning-language.yaml › setLearningLanguage` — 網站選擇學習語言呼叫的 API 與錯誤以此為準
- `contracts/paths/設定/api_settings_native-language.yaml › setNativeLanguage` — 網站設定母語呼叫的 API 與錯誤以此為準
- `contracts/paths/單字庫/api_vocabulary.yaml › listVocabulary` — 網站單字庫頁列出項目呼叫的 API 以此為準
- `contracts/paths/學習時間/api_study-time.yaml › getStudyTimeSummary` — 統計頁的學習時間呼叫的 API 與沒有學習語言的回應以此為準
- `contracts/paths/詞彙量/api_vocabulary-counts.yaml › getVocabularyCounts` — 統計頁的詞彙量呼叫的 API 與沒有學習語言的回應以此為準
- `contracts/paths/查詢解釋/api_dictionary.yaml › lookUpDictionary` — 尚未設定母語時不呼叫查詢的對照以此為準
- `research.md › R-13、R-14、R-15` — 計時、同步與網站資料取得的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-006、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 網站頁面、元件與插件設定同步的位置以此為準

- [X] T048 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature`：撰寫 14 條 Rule、15 個 Example 的 step definitions 與頁面 Driver，確認因網站設定頁沒有學習語言的選擇而失敗
- [X] T049 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature`：實作網站設定頁的學習語言選擇與限制、單字庫頁與統計頁尚未選擇學習語言的提示與前往設定，插件在尚未選擇學習語言或尚未設定母語時的面板提示、不計時與依學習語言標色，讓 feature 通過
- [X] T050 [重構] 範疇：`specs/truth/features/frontend/設定.feature`：整理設定頁、學習語言提示元件與 step，不改變行為

## Phase 14：backend/詞彙量.feature

**驗收 AC**：AC-19、AC-20

**NFR 約束**：NFR-007、NFR-008、NFR-010、NFR-011

**預計修改**：`backend/src/main/java/linguaflow/vocabulary/application/port/VocabularyQuery.java`，`backend/src/main/java/linguaflow/vocabulary/adapter/JdbcVocabularyQuery.java`、`VocabularyCountsController.java`

**📎 必讀**：

- `data/單字庫.dbml › Table vocabulary_entries` — 依語言與狀態計數的欄位與索引以此為準
- `research.md › R-20` — 詞彙量走唯讀 port 的做法以此為準
- `spec.md › NFR-007、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 單字庫唯讀查詢的位置以此為準

- [X] T051 [紅燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions 與 Driver，確認因詞彙量沒有回傳總數、已熟練數與記憶中數而失敗
- [X] T052 [綠燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：實作依當前學習語言計算總數、已熟練數與記憶中數的唯讀查詢，讓 feature 通過
- [X] T053 [重構] 範疇：`specs/truth/features/backend/詞彙量.feature`：整理詞彙量的唯讀查詢與 step，不改變行為

## Phase 15：frontend/詞彙量.feature

**驗收 AC**：AC-19、AC-20

**NFR 約束**：NFR-011、NFR-013、NFR-014、NFR-017

**預計修改**：`website/src/ui/pages/StatsPage.tsx`，`website/src/ui/components/VocabularyCounts.tsx`，`website/src/adapter/api/vocabularyCountsApi.ts`

**📎 必讀**：

- `contracts/paths/詞彙量/api_vocabulary-counts.yaml › getVocabularyCounts` — 統計頁的詞彙量呼叫的 API 與回應以此為準
- `research.md › R-15` — 網站資料取得與四種狀態呈現的做法以此為準
- `spec.md › NFR-011、NFR-013、NFR-014、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 統計頁與元件的位置以此為準

- [X] T054 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions 與頁面 Driver，確認因統計頁沒有詞彙量而失敗
- [X] T055 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：實作統計頁的詞彙量區塊，顯示當前學習語言的總數、已熟練數與記憶中數，讓 feature 通過
- [X] T056 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature`：整理詞彙量元件與 step，不改變行為

## Phase 16：database/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-007、NFR-008

**預計修改**：`backend/src/main/resources/db/migration/V5__example_sentences_cascade.sql`

**📎 必讀**：

- `spec.md › NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 遷移檔的位置以此為準

- [X] T057 [紅燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因刪除單字庫項目後它的例句仍留著而失敗
- [X] T058 [綠燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：新增遷移建立刪除時串聯的 `fk_example_sentences_entry_id`，讓 feature 通過
- [X] T059 [重構] 範疇：`specs/truth/features/database/管理單字庫.feature`：整理遷移檔與資料表 Driver，不改變行為

## Phase 17：backend/管理單字庫.feature

**驗收 AC**：AC-13、AC-14、AC-15、AC-21、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-38、AC-40

**NFR 約束**：NFR-007、NFR-008、NFR-010、NFR-011

**預計修改**：`backend/src/main/java/linguaflow/vocabulary/domain/VocabularyEntry.java`、`SortKey.java`，`backend/src/main/java/linguaflow/vocabulary/application/ChangeTranslation.java`、`DeleteVocabularyEntry.java`、`LookUpVocabularyEntry.java`，`backend/src/main/java/linguaflow/vocabulary/application/port/VocabularyQuery.java`，`backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`JdbcVocabularyQuery.java`，`backend/src/main/java/linguaflow/lookup/application/ReadingOf.java`，`backend/src/main/java/linguaflow/lookup/adapter/tokenizer/kuromoji/KuromojiTokenizer.java`

**📎 必讀**：

- `data/單字庫.dbml › Table vocabulary_entries、Table example_sentences` — 篩選、搜尋、分區、排列鍵與分頁所用的欄位與索引以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 刪除單字庫項目、修改單字的翻譯` — 刪除與修改翻譯的交易範圍以此為準
- `data/查詢解釋.dbml › Table dictionary_entries` — 日文詞條讀音的欄位以此為準
- `research.md › R-06、R-19、R-21` — 原形的保存、翻譯修改與單字庫排列、日文讀音的做法以此為準
- `spec.md › NFR-007、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 單字庫用例、唯讀查詢與日文斷詞 adapter 的位置以此為準

- [X] T060 [紅燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：撰寫 14 條 Rule、15 個 Example 的 step definitions 與 Driver，確認因單字庫列表沒有依狀態篩選、分成單字與片語兩區並依讀音排列而失敗
- [X] T061 [綠燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：實作單字庫列表的狀態篩選、搜尋、分頁、單字與片語兩區、依 A 到 Z 與日文五十音讀音排列（辭典讀音、字面讀音、取不到讀音排最後）、刪除項目、修改翻譯與拒絕空白、以加入時的原形查看解釋，讓 feature 通過
- [X] T062 [重構] 範疇：`specs/truth/features/backend/管理單字庫.feature`：整理排列鍵的計算、列表的唯讀查詢與 step，不改變行為

## Phase 18：frontend/管理單字庫.feature

**驗收 AC**：AC-13、AC-14、AC-15、AC-21、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-38、AC-39、AC-40

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016

**預計修改**：`website/src/ui/pages/VocabularyPage.tsx`，`website/src/ui/components/VocabularySection.tsx`、`VocabularyRow.tsx`、`ConfirmDeleteDialog.tsx`、`TranslationEditor.tsx`、`ExplanationView.tsx`，`website/src/adapter/api/vocabularyApi.ts`，`core/src/application/lookUpExplanation.ts`

**📎 必讀**：

- `contracts/paths/單字庫/api_vocabulary.yaml › listVocabulary` — 單字庫頁列出、篩選、搜尋與分頁呼叫的 API 以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml › setVocabularyStatus` — 單字庫頁切換狀態呼叫的 API 以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}.yaml › deleteVocabularyEntry` — 單字庫頁刪除項目呼叫的 API 以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_translation.yaml › setVocabularyTranslation` — 單字庫頁修改翻譯呼叫的 API 與錯誤以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_dictionary.yaml › lookUpVocabularyEntry` — 單字庫頁查看解釋呼叫的 API 以此為準
- `contracts/paths/查詢解釋/api_explanations.yaml › requestAiExplanation` — 單字庫頁依例句請 AI 解釋呼叫的 API 以此為準
- `contracts/paths/單字庫/api_vocabulary_all.yaml › getAllVocabulary` — 網站修改後插件字幕取得單字庫呼叫的 API 以此為準
- `research.md › R-15、R-21` — 網站資料取得與單字庫排列的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-009、NFR-011、NFR-013、NFR-014、NFR-015、NFR-016` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 單字庫頁、元件與 `core` 查看解釋用例的位置以此為準

- [X] T063 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：撰寫 22 條 Rule、22 個 Example 的 step definitions 與頁面 Driver，確認因網站單字庫頁沒有狀態篩選而失敗
- [X] T064 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：實作單字庫頁的狀態篩選、搜尋、單字與片語兩區各自的總筆數與頁次、切換狀態、刪除確認與取消、修改翻譯與拒絕空白、空狀態、同一時間只顯示一筆的解釋與依例句請 AI 解釋，讓 feature 通過
- [X] T065 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：整理單字庫頁的區塊元件、列項目與 step，不改變行為

## Phase 19：database/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-007

**預計修改**：`backend/src/main/resources/db/migration/V6__study_time_records_key.sql`

**📎 必讀**：

- `research.md › R-13` — 以紀錄識別碼去重的做法以此為準
- `spec.md › NFR-007` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 遷移檔的位置以此為準

- [X] T066 [紅燈] 範疇：`specs/truth/features/database/學習時間.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因同一個識別碼的學習時間紀錄能寫入兩次而失敗
- [X] T067 [綠燈] 範疇：`specs/truth/features/database/學習時間.feature`：新增遷移為 `study_time_records` 建立 `id` 主鍵與 `ix_study_time_records_language_date`，讓 feature 通過
- [X] T068 [重構] 範疇：`specs/truth/features/database/學習時間.feature`：整理遷移檔與資料表 Driver，不改變行為

## Phase 20：backend/學習時間.feature

**驗收 AC**：AC-16、AC-17、AC-18

**NFR 約束**：NFR-007、NFR-010、NFR-011、NFR-017

**預計修改**：`backend/src/main/java/linguaflow/studytime/domain/StudyTimeRecord.java`、`StudyPeriod.java`、`StudyTimeRecordRepository.java`，`backend/src/main/java/linguaflow/studytime/application/SubmitStudyTimeRecords.java`，`backend/src/main/java/linguaflow/studytime/application/port/StudyTimeQuery.java`，`backend/src/main/java/linguaflow/studytime/adapter/StudyTimeController.java`、`StudyTimeRecordEntity.java`、`JpaStudyTimeRecordRepository.java`、`JdbcStudyTimeQuery.java`

**📎 必讀**：

- `data/學習時間.dbml › Table study_time_records` — 學習時間紀錄的欄位、主鍵與統計索引以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 收下一批學習時間紀錄` — 收下一批紀錄的交易範圍與去重以此為準
- `research.md › R-13` — 學習時間的計算、補送與去重以此為準
- `spec.md › NFR-007、NFR-010、NFR-011、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 學習時間上下文的位置以此為準

- [X] T069 [紅燈] 範疇：`specs/truth/features/backend/學習時間.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions 與 Driver，確認因 `POST /api/study-time/records` 回 404 而失敗
- [X] T070 [綠燈] 範疇：`specs/truth/features/backend/學習時間.feature`：實作收下一批學習時間紀錄（計入觀看當天、重送只計一次）與依當前學習語言、統計期間加總的唯讀查詢（沒有紀錄時回覆零），讓 feature 通過
- [X] T071 [重構] 範疇：`specs/truth/features/backend/學習時間.feature`：整理學習時間的領域物件、唯讀查詢與 step，不改變行為

## Phase 21：frontend/學習時間.feature

**驗收 AC**：AC-16、AC-17、AC-18

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-006、NFR-009、NFR-013、NFR-014、NFR-015、NFR-016、NFR-017

**預計修改**：`extension/src/domain/studyTimer.ts`、`pendingRecords.ts`，`extension/src/application/trackStudyTime.ts`、`flushStudyTime.ts`，`extension/src/application/port/StudyTimeOutbox.ts`，`extension/src/adapter/storage/pendingStore.ts`，`extension/src/adapter/youtube/playerReader.ts`，`extension/src/adapter/api/apiClient.ts`，`extension/src/entrypoints/background.ts`，`extension/src/ui/SwitchButton.tsx`、`strings.ts`，`website/src/ui/pages/StatsPage.tsx`，`website/src/ui/components/StudyTimeSummary.tsx`，`website/src/adapter/api/studyTimeApi.ts`

**📎 必讀**：

- `contracts/paths/學習時間/api_study-time_records.yaml › submitStudyTimeRecords` — 插件補送學習時間呼叫的 API 以此為準
- `contracts/paths/學習時間/api_study-time.yaml › getStudyTimeSummary` — 統計頁顯示學習時間呼叫的 API 以此為準
- `research.md › R-09、R-13` — 播放器狀態、音軌判定、計時條件、暫存與補送的做法以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-006、NFR-009、NFR-013、NFR-014、NFR-015、NFR-016、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 插件計時、暫存與統計頁的位置以此為準

- [X] T072 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：撰寫 7 條 Rule、7 個 Example 的 step definitions 與頁面 Driver，確認因播放後統計頁的學習時間沒有增加而失敗
- [X] T073 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：實作插件依計時條件與字幕語言累計播放時間、暫存與定時補送、服務無法連線時的開關提示與恢復後補記，以及統計頁切換統計期間與沒有紀錄的說明，讓 feature 通過
- [X] T074 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature`：整理計時取樣、暫存補送與 step，不改變行為

## Phase 22：backend/整體品質要求.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016、NFR-017

**預計修改**：`backend/src/main/java/linguaflow/config/OriginCheckFilter.java`、`ApiErrorHandler.java`，`backend/src/main/resources/application.yml`

**📎 必讀**：

- `research.md › R-16` — 主機與來源檢查、允許的插件識別碼的做法以此為準
- `spec.md › NFR-004、NFR-007、NFR-008、NFR-010、NFR-011、NFR-012、NFR-016、NFR-017` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 錯誤回應與來源檢查放在 `config/` 以此為準

- [X] T075 [紅燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions 與 Driver，確認因其他裝置的主機與來源仍能讀取資料而失敗
- [X] T076 [綠燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：新增來源檢查，`Host` 不是本機或 `Origin` 不是網站自己與設定中的插件識別碼時回 403 `forbidden_origin` 且不含任何資料欄位，讓 feature 通過
- [X] T077 [重構] 範疇：`specs/truth/features/backend/整體品質要求.feature`：整理來源檢查與錯誤回應的組裝與 step，不改變行為

## Phase 23：移除

這個 plan 沒有要移除的內容。

## Phase 24：技術項

**不另列任務**：

- AC-08 以片語「call it a day」示範「辭典沒有收錄」：spec-by-example 已把 AC-08 改為「long story short」，端點 feature 也已依此改寫，程式尚未建立，由 Phase 7、Phase 8 的綠燈依改寫後的 feature 實作，沒有要另外修改的程式
- 契約只寫 403 為「請求的主機或來源不在允許清單：api-plan 已在 `openapi.yaml` 的 info 寫出允許的主機與來源，程式尚未建立，由 Phase 22 的綠燈依契約實作來源檢查
- DESIGN.md 的單字庫列表項目寫修改翻譯中：ui-direction 已改為保留目前的翻譯、下方出現輸入框，只涉及設計文件，網站單字庫頁由 Phase 18 的綠燈依 UI 契約實作
- 學習語言可選「中文」：api-plan 已在契約寫明「中文」的語言標籤為 `zh`，程式尚未建立，由 Phase 4、Phase 12 的綠燈依契約實作
- UI-06「查看列表」的需要內層提供沒有列出翻譯的語言：ui-ux-plan 已在 UI 契約補上翻譯的語言，程式尚未建立，由 Phase 18 的綠燈依 UI 契約實作
- 使用者在網站填寫或修改翻譯時，翻譯的語言要記成修改當時的母語：api-plan 已在修改翻譯的 description 寫明取修改當時的母語，程式尚未建立，由 Phase 17 的綠燈依契約實作
- 契約與資料模型寫單字庫項目的文字是「第一次加入時畫面上的文字」：api-plan 已把契約改為以辭典詞條的大小寫存入，程式尚未建立，由 Phase 10 的綠燈實作
- vocabulary_entries.text 的註解寫「第一次加入時畫面上的文字」：data-plan 已改正註解並為 `dictionary_entries` 加上詞條原寫法，程式尚未建立，由 Phase 4 的綠燈建立欄位、T018 的匯入命令保存原寫法、Phase 10 的綠燈依此存入
- AC-37 假設「明日」依字面推得的讀音是「みょうにち」：technical-research 已實測並更新 R-21，AC-35、AC-37 改用「明後日」，程式尚未建立，由 Phase 17、Phase 18 的綠燈依改寫後的 feature 實作
- techstack.md 的前端套件管理是 npm 11 workspaces：technical-research 已把 techstack.md 與 R-18 的相依改為 `core@*`，已勾選的 T004、T005 建立的 `extension/package.json`、`website/package.json` 由 Phase 2 的 T008 改正

- [X] T078 修改 `tsconfig.base.json` 的 `compilerOptions.module`，由 `ES2023` 改為 `ESNext`，`target`（`ES2023`）、`moduleResolution: bundler`、`strict: true`、`jsx: react-jsx` 與其他設定不變；在根目錄執行 `npx tsc --noEmit -p core` 與 `npx tsc --noEmit -p website` 不再回報 TS6046
  - 📎 必讀：`技術項.md › T001 描述` — 要修正的設定與改成的值以此為準
  - 📎 必讀：`techstack.md › 開發工具` — TypeScript 的版本與型別檢查的工具以此為準

## Phase 25：NFR 重構

**不另列任務**：

- NFR-002：字幕翻譯只經 T014 建立的 Chrome 內建 `Translator` adapter 在瀏覽器內完成，契約沒有任何接收字幕的 API，沒有要量測或重構的程式
- NFR-007：資料只保存在後端的 MySQL（T007 的具名 volume），插件只暫存開關、快取與尚未補送的紀錄，已是各 database 與 backend Phase 的 NFR 約束
- NFR-010：T009 讓後端只監聽 `127.0.0.1`，來源檢查由 Phase 22 的綠燈實作，已是各 backend Phase 的 NFR 約束
- NFR-011：只有 `lookup/adapter/ai/claude/` 對外呼叫，已是各 backend 與前端 Phase 的 NFR 約束，不需要另外重構
- NFR-012：T009 讓 Claude 金鑰只由後端的環境變數讀入，已是各 backend Phase 的 NFR 約束，插件與網站的建置不含金鑰
- NFR-015：已是各插件 Phase 的 NFR 約束，YouTube 的選擇器集中在 `extension/src/adapter/youtube/`；劇院與全螢幕模式在假 YouTube 頁面無法完整重現，由人工 Demo 驗收

- [X] T079 建立 `e2e/perf/subtitleTiming.spec.ts`、`e2e/perf/hoverPause.spec.ts`、`e2e/perf/dictionaryLookup.spec.ts`、`e2e/perf/highlightUpdate.spec.ts` 與 `e2e/perf/README.md`：在假 YouTube 頁面與插件測試版上量測連續播放時翻譯與原文出現的時間差（對照 SC-001：95% 以上在 200 毫秒內）、跳轉後翻譯出現的時間（SC-002：1 秒內）、滑鼠移入移開到暫停與繼續的時間（SC-003：200 毫秒內）、點選單字到辭典解釋顯示的時間（SC-004：95% 在 1 秒內）、加入或切換狀態到標色更新的時間（SC-005：1 秒內），以 `npx playwright test -c e2e/playwright.config.ts e2e/perf` 執行並把結果與門檻記在 `e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-001、NFR-003、NFR-004、NFR-005` — 翻譯、滑鼠暫停、辭典解釋與標色更新的時限要求以此為準
  - 📎 必讀：`spec.md › SC-001、SC-002、SC-003、SC-004、SC-005` — 各項量測的門檻以此為準
  - 📎 必讀：`research.md › R-17` — 效能量測以 Playwright 腳本進行的決定以此為準
- [X] T080 建立 `e2e/perf/studyTimeAccuracy.spec.ts`：以插件測試版的假時鐘與媒體取樣連續播放 10 分鐘，對照 SC-007 的誤差 2 秒內；播放中強制關閉瀏覽器情境後重新開啟，對照 SC-008 遺失不超過 10 秒、補送重複計入 0 次；服務恢復連線後在 1 分鐘內重新整理統計頁，確認計入的時間看得到；結果記在 `e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-006、NFR-017` — 異常關閉遺失時間與 1 分鐘內看得到的要求以此為準
  - 📎 必讀：`spec.md › SC-007、SC-008` — 計時誤差與遺失上限的門檻以此為準
  - 📎 必讀：`research.md › R-13、R-17` — 取樣累計、暫存補送與假時鐘的做法以此為準
- [X] T081 在根目錄建立 `scripts/repeat-acceptance.sh`：連續 10 次執行 `npm test -w e2e`、`mvn -f backend/pom.xml test -Dtest=RunBackendFeaturesTest` 與 `mvn -f backend/pom.xml test -Dtest=RunDatabaseFeaturesTest`，期間不連線真實 YouTube、Chrome 翻譯與 Claude API，比對 10 次的通過與失敗清單完全相同，不一致時列出不穩定的 Example 並修正其等待或資料清除
  - 📎 必讀：`spec.md › NFR-016` — 驗收情境重複 10 次結果一致的要求以此為準
  - 📎 必讀：`research.md › R-17` — 測試的確定性做法與替換的外部服務以此為準
- [X] T082 [重構] 範疇：`specs/truth/features/backend/`：NFR-008：把單字、翻譯、狀態與例句的寫入交易集中到 `backend/src/main/java/linguaflow/vocabulary/application/` 各用例的 `@Transactional`，移除 `backend/src/main/java/linguaflow/vocabulary/adapter/` 中各自開啟的交易與分段提交，讓再次加入與刪除失敗時整筆回滾
  - 📎 必讀：`spec.md › NFR-008` — 更新必須全有或全無的要求以此為準
  - 📎 必讀：`data/data-model.dbml › Project linguaflow › 交易邊界` — 各寫入的交易範圍以此為準
  - 📎 必讀：`research.md › R-20` — 交易標註放在用例上的決定以此為準
- [X] T083 [重構] 範疇：`specs/truth/features/frontend/`：NFR-009：把插件讀取 YouTube 播放器、字幕與音軌的例外處理集中到 `extension/src/adapter/youtube/guard.ts`，讓字幕取得、翻譯與服務呼叫失敗時只停止插件自身的功能、不攔截影片事件；NFR-013：把插件與網站的介面文字集中到 `extension/src/ui/strings.ts` 與 `website/src/ui/strings.ts`，錯誤訊息一律說明發生什麼事與可以怎麼做，移除元件中直接寫死的文字與內部錯誤代碼；NFR-014：把網站各頁的成功、載入、空狀態與錯誤呈現集中到 `website/src/ui/hooks/useApiResource.ts` 與 `website/src/ui/components/ResourceState.tsx`，移除各頁各自處理的載入與錯誤狀態
  - 📎 必讀：`spec.md › NFR-009` — 插件失敗不得影響 YouTube 播放的要求以此為準
  - 📎 必讀：`spec.md › NFR-013` — 介面文字與錯誤訊息的要求以此為準
  - 📎 必讀：`spec.md › NFR-014` — 網站每頁四種狀態呈現的要求以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 共用文案與狀態呈現以此為準
  - 📎 必讀：`research.md › R-15` — 網站以 React hook 統一處理載入、空狀態、錯誤與重試的決定以此為準

## Phase 26：Polish

- [X] T084 在根目錄執行 `npm run lint` 與 `npm run format`，修正 `core`、`extension`、`website`、`e2e` 的程式碼問題
- [X] T085 執行 `npm run build -w website`、`npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤並確認正式版插件不含 `platform-test/`、網站的 `website/dist` 可由後端提供
- [X] T086 執行 `mvn -f backend/pom.xml package`，修正 `-Xlint:all` 的編譯警告與建置錯誤
- [X] T087 執行 `npm run arch` 與 `mvn -f backend/pom.xml test -Dtest=LayerRulesTest`，修正違反分層與上下文依賴的產品程式，不得以放寬規則讓檢查通過

## Phase 27：Verify

- [X] T088 [驗證] 執行所有端點的完整測試並與上次結果比對
