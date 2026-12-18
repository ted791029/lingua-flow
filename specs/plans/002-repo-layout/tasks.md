---

description: "repo 根目錄分出產品程式與測試的實作任務清單"
---

# 任務：repo 根目錄分出產品程式與測試

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：重跑

- [X] T001 [重跑] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「沒有辭典的語言，解釋面板必須顯示標示過的機器翻譯」、Rule「字幕語言不是學習語言時，解釋面板必須說明不能加入的原因」、Rule「自動翻譯的字幕，解釋面板必須說明不能加入的原因」、Rule「長度相同的片語重疊時必須以句中先出現的片語標示」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T002 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T003 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「請 AI 解釋時，解釋面板必須顯示依原句以母語寫的解釋」、Rule「換到另一部影片時，解釋面板必須關閉」、Rule「沒有可用的母語辭典又無法機器翻譯時，解釋面板必須提示無法翻譯」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T004 [重跑] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature ＞ Rule「影片因滑鼠暫停時，插件字幕必須停留在該句」`：句型「插件字幕顯示下列內容：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 句型的說明改了什麼以此為準
- [X] T005 [重跑] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「在網站更改的狀態必須在開啟影片後反映到插件字幕」、Rule「刪除的單字在插件字幕上不能再標色」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在區塊的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「在單字庫查看解釋時必須使用加入時辨識出的原形」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T006 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T007 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：句型「開啟影片 {影片}」只改說明；句型「插件字幕顯示下列內容：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準

## Phase 2：移除

這個 plan 沒有要移除的內容。

## Phase 3：技術項

**不另列任務**：

- `specs/truth/features/frontend/dsl.md` 的執行方式與句型「開啟影片 {影片}」「插件字幕顯示下列內容：」把固定資料的位置寫成 `e2e/fixtures`：dsl-refine 已改為 `tests/e2e/fixtures`，固定資料由 T008 隨前端測試一起搬到 `tests/e2e/fixtures/`，step 不用改，由 Phase 1 的重跑與 Phase 4 的驗證確認

- [X] T008 以 `git mv` 把各 workspace 搬到新位置並改寫所有跨目錄的相對路徑，搬移後每個檔案的內容除了下列路徑一律不變：
  （1）搬移：`backend/` → `apps/backend/`、`extension/` → `apps/extension/`、`website/` → `apps/website/`、`core/` → `packages/core/`、`e2e/` → `tests/e2e/`；搬移前刪除各舊目錄中不納入版控的 `node_modules/`、`.output/`、`.wxt/`、`dist/`、`target/`、`.features-gen/`、`test-results/`，搬移後在根目錄執行 `npm install` 重新產生；
  （2）`package.json`：`workspaces` 依序改為 `packages/core`、`apps/extension`、`apps/website`、`tests/e2e`，script `arch` 改為 `eslint --no-error-on-unmatched-pattern packages/core/src apps/extension/src apps/website/src`；
  （3）`eslint.config.js`：各 `files` 的 `extension/src/…`、`core/src/…`、`website/src/…` 改為 `apps/extension/src/…`、`packages/core/src/…`、`apps/website/src/…`，`no-restricted-imports` 禁止 `packages/core/src/**` 引用的樣式由 `extension/*`、`website/*` 改為同時涵蓋 `apps/extension/*`、`apps/website/*` 與指向它們的相對路徑，檢查規則的條數與意義不變（C-TASK-01）；
  （4）`packages/core/tsconfig.json`、`apps/website/tsconfig.json`、`tests/e2e/tsconfig.json` 的 `extends` 改為 `../../tsconfig.base.json`；
  （5）`apps/extension/wxt.config.ts` 的 `KUROMOJI_DICT` 改為從根目錄的 `node_modules/@sglkc/kuromoji/dict` 解析（`resolve(__dirname, '..', '..', 'node_modules', …)`）；`apps/extension/src/adapter/platform-test/fakeTranslator.ts` 的翻譯固定資料改為引用 `../../../../../tests/e2e/fixtures/translations.json`，註解的路徑改為 `tests/e2e/fixtures`；
  （6）`apps/backend/src/main/resources/application.yml` 的 `spring.config.import` 改為 `optional:file:../../.env[.properties]`，`linguaflow.website-dir` 維持 `../website/dist`（後端與網站同在 `apps/` 底下），插件識別碼註解的路徑改為 `apps/extension/wxt.config.ts`；`apps/backend/src/main/java/linguaflow/config/WebsiteConfig.java` 的預設值維持 `../website/dist`；
  （7）`apps/backend/src/test/java/linguaflow/backend/RunBackendFeaturesTest.java` 與 `apps/backend/src/test/java/linguaflow/database/RunDatabaseFeaturesTest.java` 的 `@SelectDirectories` 改為 `../../specs/truth/features/backend` 與 `../../specs/truth/features/database`；
  （8）`tests/e2e/playwright.config.ts` 的 `features` 改為 `../../specs/truth/features/frontend/*.feature`、`featuresRoot` 改為 `../../specs`；`tests/e2e/support/env.ts` 的 `ROOT_DIR` 改為 `E2E_DIR` 往上兩層；`tests/e2e/support/globalSetup.ts` 的 `BACKEND_DIR` 改為 `ROOT_DIR` 下的 `apps/backend`、`ECDICT` 與 `JAPANESE` 改為 `ROOT_DIR` 下的 `tests/e2e/fixtures/dictionary/…`、建置後端改為 `mvn -q -f apps/backend/pom.xml package -DskipTests`，說明後端工作目錄的註解改寫為讀 `../../.env` 與 `../website/dist`；`tests/e2e/support/browser.ts` 的 `EXTENSION_DIR` 改為 `ROOT_DIR` 下的 `apps/extension/.output/chrome-mv3-test`；
  （9）註解中引用舊路徑的地方改為新路徑：`tests/e2e/support/env.ts`、`tests/e2e/drivers/shared/translations.ts`、`tests/e2e/drivers/modules/字幕/SwitchDriver.ts`；
  完成時根目錄只剩 `apps/`、`packages/`、`tests/`、`specs/`、`.claude/` 與設定檔、說明文件，`npm ls core` 顯示 `core@0.0.0 -> .\packages\core`，`npm run arch`、`npm run lint`、`npm run build -w extension`、`npm run build -w website` 與 `mvn -q -f apps/backend/pom.xml test -Dtest=LayerRulesTest` 都通過，`git grep` 在 `specs/` 與 `.claude/` 以外找不到指向舊位置的路徑
  - 📎 必讀：`技術項.md › 的套件安裝清單 Workspace 欄與「前端套件管理」列仍是` — 要搬移的 workspace 與新位置以此為準
  - 📎 必讀：`research.md › R-01` — 根目錄的分類、各 workspace 的位置與要依新深度改寫的相對路徑以此為準
  - 📎 必讀：`techstack.md › 套件安裝清單` — 每個 workspace 的目錄以 Workspace 欄為準
  - 📎 必讀：`.claude/constitution/skills/task/tasks.md › C-TASK-01` — 前端架構檢查要涵蓋的規則以此為準
- [X] T009 以 `git mv` 把 `scripts/cucumber-to-behave-json.mjs` 與 `scripts/repeat-acceptance.sh` 搬到 `tests/tools/cucumber-to-behave-json.mjs` 與 `tests/tools/repeat-acceptance.sh`，並刪除空的 `scripts/`：`tests/tools/cucumber-to-behave-json.mjs` 的用法註解與錯誤訊息改為 `node tests/tools/cucumber-to-behave-json.mjs <cucumber.json> <behave.json>`；`tests/tools/repeat-acceptance.sh` 切換到 repo 根目錄的指令改為 `cd "$(dirname "$0")/../.."`，兩個 `mvn` 指令改為 `-f apps/backend/pom.xml`，`npm test -w e2e` 不變（以 workspace 名稱指定）；完成時在根目錄以 `node tests/tools/cucumber-to-behave-json.mjs` 不帶參數執行會印出新的用法並以非 0 結束
  - 📎 必讀：`技術項.md › 測試用的工具腳本` — 要搬移的腳本以此為準
  - 📎 必讀：`research.md › R-01` — 測試工具腳本的位置以 `tests/tools` 為準

## Phase 4：Verify

- [X] T010 [驗證] 執行所有端點的完整測試並與上次結果比對
