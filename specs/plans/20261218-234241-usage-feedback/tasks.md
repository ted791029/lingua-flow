---

description: "LinguaFlow 使用回饋修正的實作任務清單"
---

# 任務：LinguaFlow 使用回饋修正

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

- [X] T001 在根目錄 `package.json` 的 devDependencies 加上 `@fontsource/courier-prime@^5.3.1` 與 `@fontsource/source-sans-3@^5.3.2`，其餘相依與 scripts 不變；在根目錄執行 `npm install` 成功並更新 `package-lock.json`；在 `THIRD_PARTY_LICENSES.md` 加上兩套字型的名稱、版本、來源與 OFL-1.1 授權
  - 📎 必讀：`techstack.md › 套件安裝清單` — 根目錄（`.`）的 devDependencies 與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 前端共用 › 標題與標籤的字型檔、內文的字型檔` — 字型的套件與用途以此為準
  - 📎 必讀：`research.md › R-07` — 字型的來源、字重、子集與授權以此為準

## Phase 2：Foundational

- [X] T002 建立 `apps/backend/src/test/java/linguaflow/architecture/DomainConformanceTest.java`：以 ArchUnit 的 `ClassFileImporter` 匯入 `linguaflow` 套件，解析 `specs/truth/domain/ood-linguaflow.puml` 的 `class`、`interface`、`enum` 與操作，以及 `specs/truth/domain/ood-linguaflow-architecture.json` 的模組歸屬；測試內的清單依 plan.md 的模組對照與跨端概念，寫出後端實作的模組、類別與對應套件，逐一檢查同名的類別與同名的方法，缺少時失敗並列出類別與操作；以 `mvn -f apps/backend/pom.xml test -Dtest=DomainConformanceTest` 執行。既有的 `apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java` 與 `eslint.config.js` 的架構規則已涵蓋這個 plan 的所有分層目錄，不用改。只建立檢查、不撰寫業務程式；20261125-220826 程式目前缺少的類別與操作記在 `tests/tools/domain-conformance/known-missing.json` 的 `backend`，只有不在這份清單的缺漏、或清單中已補上卻沒刪除的項目才失敗，所以這時就通過；後續各 Phase 補上名稱時一併刪去對應項目，NFR 重構 Phase 清空
  - NFR 約束：NFR-012
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 後端實作的模組、類別與目錄的對照以此為準
  - 📎 必讀：`research.md › R-09` — 主圖對應檢查的解析方式與失敗條件以此為準
  - 📎 必讀：`spec.md › NFR-012` — 對應必須能自動檢查的要求以此為準
- [X] T003 建立 `tests/tools/domain-conformance/check.mjs` 與 `tests/tools/domain-conformance/modules.json`，並在根目錄 `package.json` 加上 script `conformance`（`node tests/tools/domain-conformance/check.mjs`）：`modules.json` 依 plan.md 的模組對照與跨端概念寫出插件、網站與 `packages/core/` 各自實作的模組、類別與目錄；`check.mjs` 以 `typescript` 編譯器 API 走訪原始碼的類別、介面、型別與列舉宣告和它們的方法，與 `specs/truth/domain/ood-linguaflow.puml`、`specs/truth/domain/ood-linguaflow-architecture.json` 比對，缺少時以非零狀態結束並列出類別與操作；以 `npm run conformance` 執行。只建立檢查、不撰寫業務程式；20261125-220826 程式目前缺少的類別與操作記在 `tests/tools/domain-conformance/known-missing.json` 的 `frontend`，只有不在這份清單的缺漏、或清單中已補上卻沒刪除的項目才失敗，所以這時就通過；後續各 Phase 補上名稱時一併刪去對應項目，NFR 重構 Phase 清空
  - NFR 約束：NFR-012
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 前端三個 workspace 實作的模組、類別與目錄的對照以此為準
  - 📎 必讀：`research.md › R-09` — 主圖對應檢查的工具與失敗條件以此為準
  - 📎 必讀：`spec.md › NFR-012` — 對應必須能自動檢查的要求以此為準
- [X] T004 修改 `tests/e2e/support/fakeYoutube.ts`：字幕資料與回應支援每個字的時間（`segs` 與 `tOffsetMs`），頁面加上 `.ytp-right-controls` 控制列與 YouTube 自己的按鈕、控制列自動隱藏，以及點擊播放器就切換播放；先在真實 YouTube 擷取一份自動產生字幕確認欄位名稱，再固定成假資料；不撰寫任何 step definitions 與 Driver
  - NFR 約束：NFR-009
  - 📎 必讀：`research.md › R-01、R-03、R-05` — 每個字的時間、點擊切換播放與控制列插入點的假頁面行為以此為準
  - 📎 必讀：`techstack.md › 測試 › 假 YouTube 頁面` — 假頁面的範圍以此為準
  - 📎 必讀：`spec.md › NFR-009` — 驗收不連線真實 YouTube 且重複結果一致的要求以此為準
- [X] T005 準備前端測試的固定資料：修改 `tests/e2e/fixtures/videos/morning-talk.json`（加長到 75 分鐘以上，英文字幕加上 "An apple a day keeps the doctor away." 與 "Mr. Smith bought 3.5 kilos of apples."，原本跨 1,700 秒的英文與日文長段換成連續且每段不超過 7 秒的字幕）、`tests/e2e/fixtures/videos/tokyo-walk.json`（長段同樣換成不超過 7 秒，至少 6 分鐘）、`tests/e2e/fixtures/videos/bonjour-paris.json`（加上 `# 預設值：` 註解的法文長句，加長到 6 分鐘以上）；新增 `tests/e2e/fixtures/videos/store-story.json`、`tests/e2e/fixtures/videos/daily-english.json`（自動產生字幕，含每個字的時間）、`tests/e2e/fixtures/videos/funny-animals.json`、`tests/e2e/fixtures/videos/seoul-morning.json`，內容依各 feature 的 `# 預設值：` 註解；在 `tests/e2e/fixtures/translations.json` 加上這些字幕句的繁體中文翻譯；在 `tests/e2e/fixtures/dictionary/ecdict.csv` 加上 store、practice、cheap 與有 12 個意思的 great，並新增 `tests/e2e/fixtures/dictionary/ecdict-updated.csv`（apple 的解釋改為蘋果樹的果實）；所有影片都能由 `tests/e2e/support/fakeYoutube.ts` 載入
  - 📎 必讀：`features/frontend/dsl.md › 系統處於 {前置狀態}` — 每部影片與辭典的測試內容以此句型與各 feature 的預設值註解為準
  - 📎 必讀：`research.md › R-01` — 自動產生字幕的停頓與每個字時間的格式以此為準
- [X] T006 新增後端測試的辭典匯入檔 `apps/backend/src/test/resources/dictionary/ecdict.csv`（收錄 apple，解釋為蘋果）與 `apps/backend/src/test/resources/dictionary/ecdict-updated.csv`（apple 的解釋改為蘋果樹的果實，不收錄 home），欄位名稱與 ECDICT 相同
  - 📎 必讀：`features/backend/dsl.md › 執行辭典匯入指令、以更新過的辭典檔執行辭典匯入指令` — 匯入檔的位置與內容以此為準
  - 📎 必讀：`research.md › R-10` — 測試環境不經過 Docker 執行匯入命令的做法以此為準
- [X] T007 建立前端的設計代幣、全域樣式與插件字型：以 `specs/truth/ui/tokens.css` 更新 `apps/website/src/ui/styles/tokens.css` 與 `apps/extension/src/ui/styles/tokens.css`；依原型的 `<style>` 改寫 `apps/website/src/ui/styles/base.css` 的全域樣式（重設、內文與標題的字級、焦點框、按鈕與輸入框的共用外觀）；建立 `apps/extension/src/ui/fonts.ts`，把 Courier Prime（400、700）與 Source Sans 3（400、600、700）的 `woff2` 以 `?url` 打包，讀成 `ArrayBuffer` 後以 `LinguaFlow ` 前綴的名稱註冊到 `document.fonts`，由 `apps/extension/src/entrypoints/content/index.tsx` 呼叫，並在 `apps/extension/wxt.config.ts` 的 `web_accessible_resources` 只開放給 `https://www.youtube.com/*`；樣式檔開頭以註解寫出來源原型；網站的字型匯入與側邊選單由 `frontend/網站導覽.feature` 的綠燈建立，原型中標明原型用的外框與狀態入口不移植
  - NFR 約束：NFR-006、NFR-007
  - 📎 必讀：`ui/prototype/home.html › <style>` — 網站的全域樣式與字型以此為準
  - 📎 必讀：`ui/prototype/extension-video.html › <style>` — 插件的全域樣式與字型以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 設計代幣、字型與樣式的來源以此為準
  - 📎 必讀：`research.md › R-07、R-08` — 插件字型註冊與原型樣式移植的做法以此為準
  - 📎 必讀：`spec.md › NFR-006、NFR-007` — 字型一致與不向外部請求字型的要求以此為準
- [X] T008 建立容器化的骨架：`apps/backend/Dockerfile`（三階段：建置網站、建置 jar、以非 root 使用者執行，網站放在 `/app/website`）、`.dockerignore`（排除 `.env`、`node_modules`、`target`、`dist`、`.output` 與測試產物）；在 `docker-compose.yml` 的 `mysql` 加上健康檢查，新增等它健康才啟動的 `backend`，連接埠只發布在 `127.0.0.1:${BACKEND_PORT:-8080}`，沿用既有的具名 volume；`apps/backend/src/main/resources/application.yml` 的資料庫主機、監聽位址與網站目錄可由環境變數覆寫，預設值不變；`.env.example` 加上選填的 `BACKEND_PORT` 並寫出啟動、停止與手動匯入辭典的指令；`docker compose up -d` 後 `http://127.0.0.1:8080/` 可開啟，啟動時不匯入辭典
  - NFR 約束：NFR-008
  - 📎 必讀：`research.md › R-10` — 三階段建置、Compose 服務、環境變數與匯入指令以此為準
  - 📎 必讀：`techstack.md › 部署` — 基礎 image 與啟動方式以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 容器相關檔案的位置以此為準
  - 📎 必讀：`spec.md › FR-022、FR-023、FR-024` — 一個指令啟動、資料保留與手動匯入的要求以此為準
  - 📎 必讀：`spec.md › NFR-008` — 只能從這台電腦存取與憑證不進 image 的要求以此為準

## Phase 3：frontend/雙語字幕.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-15

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/SubtitleTrack.ts`、`CaptionSegment.ts`、`WordTiming.ts`、`SubtitleSentence.ts`、`DisplaySentence.ts`、`PluginDisplaySettings.ts`，`packages/core/src/domain/Language.ts`、`Script.ts`、`Word.ts`，`apps/extension/src/application/BilingualSubtitle.ts`，`apps/extension/src/application/port/SubtitleScreen.ts`、`CaptionFeed.ts`、`Playback.ts`、`SettingsStore.ts`，`apps/extension/src/adapter/youtube/YouTube.ts`、`captionInterceptor.ts`、`controlBar.ts`，`apps/extension/src/adapter/storage/displaySettingsStore.ts`，`apps/extension/src/ui/App.tsx`、`PluginUi.tsx`、`SubtitleOverlay.tsx`、`SwitchButton.tsx`、`SettingsButton.tsx`、`SettingsPanel.tsx`、`strings.ts`，`apps/extension/src/ui/styles/overlay.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › SubtitleTrack、CaptionSegment、WordTiming、SubtitleSentence、DisplaySentence、Language、Script、BilingualSubtitle、PluginDisplaySettings、SubtitleScreen、CaptionFeed、Playback、YouTube、PluginUi` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/設定/api_settings.yaml › getSettings` — 插件取得母語與學習語言的 API 以此為準
- `research.md › R-01、R-05` — 切句、顯示句、出現時間，以及控制列插入點與插件設定的做法以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T009 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「開關開啟時，插件字幕必須同時顯示原文與母語翻譯」、Rule「開關開啟時，YouTube 原本的字幕不能顯示」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」、Rule「沒有字幕可讀取時，影片必須照常播放」、Rule「重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」、Rule「超過兩行的句子必須切成多條依序顯示」、Rule「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「縮寫與小數點不能視為句末」、Rule「插件開關與設定按鈕必須依序顯示在播放器控制列右側」、Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「按 Esc 或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」、Rule「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」`：撰寫 21 條 Rule、32 個 Example 的 step definitions 與 Driver，確認因字幕仍以合併後的整句顯示、播放器控制列右側沒有 `ext-settings-button` 與 `ext-settings-panel`而失敗
- [X] T010 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「開關開啟時，插件字幕必須同時顯示原文與母語翻譯」、Rule「開關開啟時，YouTube 原本的字幕不能顯示」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」、Rule「沒有字幕可讀取時，影片必須照常播放」、Rule「重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」、Rule「超過兩行的句子必須切成多條依序顯示」、Rule「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「縮寫與小數點不能視為句末」、Rule「插件開關與設定按鈕必須依序顯示在播放器控制列右側」、Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「按 Esc 或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」、Rule「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」`：以主圖的類別與操作實作字幕：`CaptionSegment.timeAt` 由每個字的時間推算時間，`SubtitleTrack.splitIntoSentences` 依句末標點、縮寫、間隔與說話停頓切成字幕句（取代 `apps/extension/src/domain/sentenceMerge.ts`），`SubtitleSentence.splitIntoDisplaySentences` 依 `Language.charsPerLine` 的兩行上限與 7 秒切成顯示句，`BilingualSubtitle.show` 在第一個字說出時顯示該條並持續顯示整句翻譯；把開關與設定按鈕依序插入控制列右側，新增設定面板與 `PluginDisplaySettings.setShowTranslation`，關閉時不顯示翻譯列與翻譯提示；字幕、按鈕與設定面板的樣式逐條移植原型 `extension-video.html`，讓這些 Rule 通過
- [X] T011 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「開關開啟時，插件字幕必須同時顯示原文與母語翻譯」、Rule「開關開啟時，YouTube 原本的字幕不能顯示」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」、Rule「沒有字幕可讀取時，影片必須照常播放」、Rule「重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」、Rule「超過兩行的句子必須切成多條依序顯示」、Rule「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「縮寫與小數點不能視為句末」、Rule「插件開關與設定按鈕必須依序顯示在播放器控制列右側」、Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「按 Esc 或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」、Rule「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」`：整理字幕切句與顯示、控制列插入、插件顯示設定的模組與 step，不改變行為

## Phase 4：backend/查詢解釋.feature

**驗收 AC**：AC-06

**NFR 約束**：NFR-008、NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/lookup/domain/ExplanationContext.java`、`AiExplanation.java`，`apps/backend/src/main/java/linguaflow/lookup/application/ExplanationQuery.java`，`apps/backend/src/main/java/linguaflow/lookup/application/port/AiService.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/ai/claude/ClaudeAiService.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/web/LookupController.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ExplanationQuery、ExplanationContext、AiService、ClaudeAiService、AiExplanation` — 這個範疇要實作的類別與操作名稱以此為準
- `research.md › R-02` — 上下文的內容、長度上限與送給 AI 的方式以此為準
- `spec.md › NFR-008、NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T012 [紅燈] 範疇：`specs/truth/features/backend/查詢解釋.feature ＞ Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因`POST /api/explanations` 不接受 `context`，假 Claude API 收到的內容沒有原句前後的字幕句而失敗
- [X] T013 [綠燈] 範疇：`specs/truth/features/backend/查詢解釋.feature ＞ Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」`：讓 `POST /api/explanations` 接受選填的 `context`，以 `ExplanationContext.getSentences` 取得所屬字幕句與前後各一句，由 `ExplanationQuery.askAi`（取代 `RequestAiExplanation`）交給 `AiService.explain`，`ClaudeAiService` 把上下文標明為只供判斷意思並放在原句之前，合計超過上限時只保留所屬的字幕句，讓這些 Rule 通過
- [X] T014 [重構] 範疇：`specs/truth/features/backend/查詢解釋.feature ＞ Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」`：整理`ExplanationQuery`、`ClaudeAiService` 的提示組成與 step，不改變行為

## Phase 5：frontend/查詢解釋.feature

**驗收 AC**：AC-04、AC-05、AC-06

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`packages/core/src/application/ExplanationView.ts`、`ExplanationQuery.ts`，`packages/core/src/application/port/PanelDisplay.ts`、`PointerPosition.ts`、`ExplanationDisplay.ts`、`AiService.ts`，`packages/core/src/domain/Selection.ts`、`AiExplanation.ts`、`DictionaryExplanation.ts`，`apps/extension/src/domain/DisplaySentence.ts`、`ExplanationContext.ts`，`apps/extension/src/application/BilingualSubtitle.ts`，`apps/extension/src/adapter/api/apiClient.ts`，`apps/extension/src/ui/PluginUi.tsx`、`SubtitleOverlay.tsx`、`ExplanationPanel.tsx`、`panelPosition.ts`、`dragSelection.ts`、`strings.ts`，`apps/extension/src/ui/styles/overlay.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ExplanationView、ExplanationQuery、PanelDisplay、PointerPosition、ExplanationDisplay、Selection、DisplaySentence、ExplanationContext、BilingualSubtitle、PluginUi` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/查詢解釋/api_explanations.yaml › requestAiExplanation` — 請 AI 解釋時送出的內容與回應以此為準
- `contracts/components/schemas/ExplanationContext.yaml › previousSentence、subtitleSentence、nextSentence` — 上下文的欄位以此為準
- `contracts/paths/查詢解釋/api_dictionary.yaml › lookUpDictionary` — 查詢辭典的請求與回應以此為準
- `research.md › R-02、R-03、R-04` — 上下文、拖曳選取，以及面板停留開啟、位置與自動關閉的做法以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T015 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：撰寫 46 條 Rule、56 個 Example 的 step definitions 與 Driver，確認因滑鼠停在單字上不會開啟 `ext-panel`、拖曳時 `ext-subtitle-word` 沒有選取中的標示、滑鼠離開後面板不會自動關閉而失敗
- [X] T016 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：以 `ExplanationView.pointerMoved` 與 `openDwelledWord` 實作停留 300 毫秒開啟或換詞（按住左鍵時不計時、字幕換句而滑鼠沒有移動時不開啟、關閉後離開該詞才再計時），以 `selectPhrase`、`DisplaySentence.wordsBetween` 與 `PluginUi.showDragSelection` 實作捕獲指標、阻止冒泡的拖曳選取與即時標示，以 `autoClose` 實作滑鼠同時離開選取內容與面板 300 毫秒後關閉並中止等待中的 AI 請求；面板貼在整個字幕框上方並夾在播放器內，放不下時只有中間內容捲動；原句改為顯示句，請 AI 時帶入 `BilingualSubtitle.contextOf` 的上下文；面板樣式逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T017 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：整理`ExplanationView` 的停留與關閉計時、拖曳選取、面板定位與 step，不改變行為

## Phase 6：backend/管理單字庫.feature

**驗收 AC**：AC-09、AC-10

**NFR 約束**：NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`EntryType.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/ListVocabulary.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/port/VocabularyQuery.java`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`JpaVocabularyEntryRepository.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularyBook、EntryType、VocabularyEntry` — 這個範疇要實作的類別與操作名稱以此為準
- `data/單字庫.dbml › Table vocabulary_entries` — 依類型分頁與計算筆數用到的欄位與索引以此為準
- `research.md › R-06` — 兩個分頁各自取得筆數的做法以此為準
- `spec.md › NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T018 [紅燈] 範疇：`specs/truth/features/backend/管理單字庫.feature ＞ Rule「以狀態篩選時，必須只列出符合的項目」、Rule「單字庫必須分頁列出」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「每個分頁的筆數必須是符合目前條件的筆數」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」`：撰寫 5 條 Rule、8 個 Example 的 step definitions，確認因列表與筆數仍以「區塊」的句型撰寫，`VocabularyBook.listEntries`、`countEntries` 尚未存在而失敗
- [X] T019 [綠燈] 範疇：`specs/truth/features/backend/管理單字庫.feature ＞ Rule「以狀態篩選時，必須只列出符合的項目」、Rule「單字庫必須分頁列出」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「每個分頁的筆數必須是符合目前條件的筆數」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」`：以 `VocabularyBook.listEntries` 與 `countEntries` 依 `EntryType`、狀態與搜尋文字列出一個分頁的項目與符合條件的總筆數，`EntryType` 取代 `VocabularyType`，`GET /api/vocabulary` 的回應格式不變，讓這些 Rule 通過
- [X] T020 [重構] 範疇：`specs/truth/features/backend/管理單字庫.feature ＞ Rule「以狀態篩選時，必須只列出符合的項目」、Rule「單字庫必須分頁列出」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「每個分頁的筆數必須是符合目前條件的筆數」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」`：整理單字庫唯讀查詢的條件組成與 step，不改變行為

## Phase 7：frontend/管理單字庫.feature

**驗收 AC**：AC-09、AC-10、AC-18

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/website/src/ui/pages/VocabularyPage.tsx`、`VocabularyPage.module.css`，`apps/website/src/ui/components/VocabularyTabs.tsx`、`VocabularyTabs.module.css`、`VocabularySection.tsx`、`VocabularySection.module.css`、`VocabularyRow.tsx`、`VocabularyRow.module.css`、`ExplanationView.module.css`、`TranslationEditor.module.css`、`DeleteDialog.module.css`，`apps/website/src/adapter/api/vocabularyApi.ts`，`packages/core/src/domain/EntryType.ts`、`MasteryStatus.ts`，`apps/website/src/ui/strings.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website、EntryType、MasteryStatus、VocabularyEntry` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/單字庫/api_vocabulary.yaml › listVocabulary` — 依類型分頁的列表、筆數與查詢參數以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml › setVocabularyStatus` — 網站切換狀態的請求與回應以此為準
- `research.md › R-06` — 分頁、篩選、搜尋與各分頁頁次保存在網址的做法以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T021 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：撰寫 30 條 Rule、35 個 Example 的 step definitions 與 Driver，確認因單字庫頁同時顯示兩個區塊，沒有分頁標籤列 `web-vocab-tabs`而失敗
- [X] T022 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：把 `/vocabulary` 的兩個區塊改為「單字」「片語」分頁（`Website.showTab`、`showTabCounts`、`showEmptyTab`）：打開時顯示單字分頁，標籤顯示符合目前條件的筆數，篩選與搜尋由兩個分頁共用，各分頁保留自己的頁次、條件改變時都回到第 1 頁、最後一筆刪除後顯示前一頁，並有各分頁的空狀態與沒有符合時清除條件的操作；條件與頁次放在網址查詢參數；頁面與元件樣式逐條移植原型 `vocabulary.html`，讓 feature 通過
- [X] T023 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：整理單字庫頁的網址條件、分頁元件與 step，不改變行為

## Phase 8：backend/加入單字庫.feature

**驗收 AC**：AC-07、AC-08、AC-17

**NFR 約束**：NFR-008、NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`VocabularyEntry.java`、`VocabularyCandidate.java`、`MasteryStatus.java`、`ExampleSentence.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/AddVocabularyEntry.java`、`ChangeStatus.java`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`JpaVocabularyEntryRepository.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularyBook、VocabularyCandidate、VocabularyEntry、ExampleSentence、MasteryStatus` — 這個範疇要實作的類別與操作名稱以此為準
- `data/單字庫.dbml › Table vocabulary_entries、Table example_sentences` — 單字庫項目與例句的欄位、唯一索引以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界` — 加入與切換狀態的交易範圍以此為準
- `spec.md › NFR-008、NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T024 [紅燈] 範疇：`specs/truth/features/backend/加入單字庫.feature ＞ Rule「加入已在單字庫的內容時，狀態與例句都不能改變」、Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「自動翻譯的字幕上切換狀態時，不能多存例句」、Rule「在網站切換狀態時，不能多存例句」、Rule「加入時，不論選擇的狀態都必須存下這次的例句」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「切換狀態時，單字的翻譯必須維持原本的內容」、Rule「原文完全相同的例句不能重複儲存」、Rule「例句達到上限後再存新例句，必須刪除最舊的一句」、Rule「地區不同的同一語言必須歸入同一種語言」`：撰寫 12 條 Rule、12 個 Example 的 step definitions，確認因加入已在單字庫的內容時仍更新狀態並多存一句例句，`PUT /api/vocabulary/{entryId}/status` 不接受 `example`而失敗
- [X] T025 [綠燈] 範疇：`specs/truth/features/backend/加入單字庫.feature ＞ Rule「加入已在單字庫的內容時，狀態與例句都不能改變」、Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「自動翻譯的字幕上切換狀態時，不能多存例句」、Rule「在網站切換狀態時，不能多存例句」、Rule「加入時，不論選擇的狀態都必須存下這次的例句」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「切換狀態時，單字的翻譯必須維持原本的內容」、Rule「原文完全相同的例句不能重複儲存」、Rule「例句達到上限後再存新例句，必須刪除最舊的一句」、Rule「地區不同的同一語言必須歸入同一種語言」`：`VocabularyBook.add` 在內容已在單字庫時不寫入任何資料並回傳既有的項目（拿掉 `AddVocabularyEntry` 對 `addAgain` 的呼叫），新加入時不論狀態都存下例句；切換狀態接受 `example` 與 `autoTranslated`，`VocabularyEntry.switchStatus` 只有從已熟練切回記憶中、且字幕不是自動翻譯時才以 `addExample` 存例句，網站切換與其他方向都不存；`MasteryStatus` 取代 `VocabularyStatus`，讓這些 Rule 通過
- [X] T026 [重構] 範疇：`specs/truth/features/backend/加入單字庫.feature ＞ Rule「加入已在單字庫的內容時，狀態與例句都不能改變」、Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「自動翻譯的字幕上切換狀態時，不能多存例句」、Rule「在網站切換狀態時，不能多存例句」、Rule「加入時，不論選擇的狀態都必須存下這次的例句」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「切換狀態時，單字的翻譯必須維持原本的內容」、Rule「原文完全相同的例句不能重複儲存」、Rule「例句達到上限後再存新例句，必須刪除最舊的一句」、Rule「地區不同的同一語言必須歸入同一種語言」`：整理`VocabularyBook`、`VocabularyEntry` 的狀態與例句規則、加入與切換的用例與 step，不改變行為

## Phase 9：frontend/加入單字庫.feature

**驗收 AC**：AC-07、AC-08、AC-17

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`packages/core/src/application/VocabularyCollector.ts`，`packages/core/src/application/port/VocabularyActionDisplay.ts`，`packages/core/src/domain/VocabularyCandidate.ts`、`VocabularyEntry.ts`，`apps/extension/src/application/VocabularyMarker.ts`，`apps/extension/src/application/port/MarkScreen.ts`，`apps/extension/src/adapter/api/apiClient.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`、`SubtitleOverlay.tsx`、`strings.ts`，`apps/extension/src/ui/styles/overlay.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularyCollector、VocabularyCandidate、VocabularyActionDisplay、VocabularyEntry、VocabularyMarker、MarkedWords、MarkScreen` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/單字庫/api_vocabulary.yaml › addVocabularyEntry` — 加入的請求，以及新增與已存在兩種回應以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml › setVocabularyStatus` — 切換狀態時帶入例句與自動翻譯的欄位以此為準
- `research.md › R-01、R-04` — 例句取自顯示句、面板關閉時不中止加入請求的做法以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T027 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：撰寫 21 條 Rule、22 個 Example 的 step definitions，確認因解釋面板的加入區仍有 `ext-panel-readd-memorizing`、`ext-panel-readd-mastered` 與 `ext-panel-toggle-status`，目前狀態的按鈕沒有 `aria-pressed`而失敗
- [X] T028 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：加入區只留「記憶中」「已熟練」兩個按鈕，`VocabularyCollector.add` 加入、`switchStatus` 切換，目前狀態的按鈕以 `aria-pressed` 標示並停用（樣式維持設計系統的黑底按下樣式）；送出的例句改為選取內容所在的顯示句，切換時附上是否為自動翻譯字幕；加入時才發現已存在則以 `VocabularyActionDisplay.showEntryStatus` 顯示實際狀態；面板自動關閉後加入與切換照常完成並由 `VocabularyMarker.highlight` 更新標色，片語跨兩條顯示句時各自標示；加入區的樣式逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T029 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：整理`VocabularyCollector`、加入區元件、標色更新與 step，不改變行為

## Phase 10：backend/網站導覽.feature

**驗收 AC**：AC-11、AC-12

**NFR 約束**：NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/settings/adapter/SettingsController.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Settings、LanguagePreference` — 這個範疇要實作的類別與操作名稱以此為準
- `ui/ui-contract.md › UI-05 網站：首頁（統計：頁首的學習語言、總學習時數、學習時間的計數器窗、詞彙量卡片、不存在的網址顯示首頁） › 操作` — 首頁頁首需要的設定以此為準
- `spec.md › NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T030 [紅燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：撰寫 1 條 Rule、3 個 Example 的 step definitions，確認因`GET /api/settings` 回傳當前學習語言的行為還沒有對應的 step而失敗
- [X] T031 [綠燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：確認既有的 `GET /api/settings` 在「已有單字」與切換學習語言後都回傳目前的當前學習語言，不符時才修正 `SettingsController.java`，讓 feature 通過
- [X] T032 [重構] 範疇：`specs/truth/features/backend/網站導覽.feature`：整理設定查詢的 step，不改變行為

## Phase 11：frontend/網站導覽.feature

**驗收 AC**：AC-11、AC-12

**NFR 約束**：NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/website/src/main.tsx`，`apps/website/src/ui/Website.tsx`、`strings.ts`，`apps/website/src/ui/components/SiteLayout.tsx`、`SiteLayout.module.css`、`SideNav.tsx`、`SideNav.module.css`、`StudyTimeCard.tsx`、`StudyTimeCard.module.css`、`VocabularyCounts.tsx`、`VocabularyCounts.module.css`，`apps/website/src/ui/pages/HomePage.tsx`、`HomePage.module.css`，`apps/website/src/ui/styles/base.css`，`apps/backend/src/main/java/linguaflow/config/WebsiteConfig.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/設定/api_settings.yaml › getSettings` — 頁首的當前學習語言以此為準
- `contracts/paths/學習時間/api_study-time.yaml › getStudyTimeSummary` — 學習時間卡片的資料以此為準
- `contracts/paths/詞彙量/api_vocabulary-counts.yaml › getVocabularyCounts` — 詞彙量卡片的資料以此為準
- `research.md › R-06、R-07、R-08` — 版面路由、字型打包與原型樣式移植的做法以此為準
- `spec.md › NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T033 [紅燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：撰寫 12 條 Rule、21 個 Example 的 step definitions 與 Driver，確認因網站沒有側邊選單 `web-nav`，`/` 不是統計首頁而失敗
- [X] T034 [綠燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：以版面路由包住首頁 `/`、單字庫與設定，左側選單以 `NavLink` 標示目前頁，720px 以下排在內容上方；`apps/website/src/ui/pages/HomePage.tsx` 取代 `StatsPage.tsx`，頁首顯示當前學習語言，學習時間與詞彙量兩張卡片有標籤條紋與計數器窗且不重複顯示語言名稱；`/stats` 與其他不存在的路徑以 `Navigate` 改為 `/`，`WebsiteConfig` 把非 `/api` 的網址都轉到 `index.html`；在進入點匯入兩套 Fontsource 字型；樣式逐條移植原型 `home.html`，讓 feature 通過
- [X] T035 [重構] 範疇：`specs/truth/features/frontend/網站導覽.feature`：整理共用版面、側邊選單、首頁卡片元件與 step，不改變行為

## Phase 12：backend/學習時間.feature

**驗收 AC**：AC-20

**NFR 約束**：NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/studytime/application/GetStudyTime.java`，`apps/backend/src/main/java/linguaflow/studytime/application/port/StudyTimeQuery.java`，`apps/backend/src/main/java/linguaflow/studytime/adapter/JdbcStudyTimeQuery.java`、`StudyTimeController.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › StudyTimeHistory、StatisticsPeriod、StudyTimeRecord` — 這個範疇要實作的類別與操作名稱以此為準
- `data/學習時間.dbml › Table study_time_records` — 加總一種語言全部紀錄的欄位與索引以此為準
- `spec.md › NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T036 [紅燈] 範疇：`specs/truth/features/backend/學習時間.feature ＞ Rule「學習時間必須只加總當前學習語言的時間」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「補送的學習時間必須計入觀看當天」、Rule「同一筆學習時間紀錄重送只能計入一次」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須回覆沒有進位的加總時間」`：撰寫 8 條 Rule、9 個 Example 的 step definitions，確認因`GET /api/study-time` 的回應沒有 `totalDurationMs`而失敗
- [X] T037 [綠燈] 範疇：`specs/truth/features/backend/學習時間.feature ＞ Rule「學習時間必須只加總當前學習語言的時間」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「補送的學習時間必須計入觀看當天」、Rule「同一筆學習時間紀錄重送只能計入一次」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須回覆沒有進位的加總時間」`：在 `StudyTimeQuery` 加上依語言加總全部紀錄的唯讀查詢，`GET /api/study-time` 的回應新增 `totalDurationMs`（毫秒、不進位、不受期間影響、只計入當前學習語言，尚未選擇學習語言時為 0），讓這些 Rule 通過
- [X] T038 [重構] 範疇：`specs/truth/features/backend/學習時間.feature ＞ Rule「學習時間必須只加總當前學習語言的時間」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「補送的學習時間必須計入觀看當天」、Rule「同一筆學習時間紀錄重送只能計入一次」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須回覆沒有進位的加總時間」`：整理學習時間唯讀查詢與 step，不改變行為

## Phase 13：frontend/學習時間.feature

**驗收 AC**：AC-20

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`packages/core/src/domain/StatisticsPeriod.ts`、`PeriodUnit.ts`、`StudyTimeHistory.ts`，`apps/website/src/adapter/api/studyTimeApi.ts`，`apps/website/src/ui/components/StudyTimeCard.tsx`、`StudyTimeCard.module.css`，`apps/website/src/ui/period.ts`、`strings.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › StatisticsPeriod、PeriodUnit、StudyTimeHistory、StudyTimeRecord、Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/components/schemas/StudyTimeSummary.yaml › totalDurationMs` — 總學習時數的欄位與單位以此為準
- `contracts/paths/學習時間/api_study-time.yaml › getStudyTimeSummary` — 期間學習時間的查詢以此為準
- `research.md › R-06` — 首頁的統計與路由以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T039 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「不符合計時條件的播放不能計入學習時間」、Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」、Rule「服務恢復連線後，重新打開插件開關必須就能使用」、Rule「服務無法連線時的學習時間必須在恢復後補記」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須以小時與分鐘顯示」、Rule「總學習時數必須先加總再四捨五入到分鐘」`：撰寫 12 條 Rule、15 個 Example 的 step definitions，確認因首頁的學習時間卡片沒有總學習時數 `web-time-total`，期間的推算仍寫在 `apps/website/src/ui/period.ts`而失敗
- [X] T040 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「不符合計時條件的播放不能計入學習時間」、Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」、Rule「服務恢復連線後，重新打開插件開關必須就能使用」、Rule「服務無法連線時的學習時間必須在恢復後補記」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須以小時與分鐘顯示」、Rule「總學習時數必須先加總再四捨五入到分鐘」`：把期間起訖、前一個期間與加總後四捨五入到分鐘的規則移到 `packages/core/src/domain/` 的 `StatisticsPeriod.totalMinutes`、`previous` 與 `StudyTimeHistory.totalMinutes`，`apps/website/src/ui/period.ts` 只留顯示文字；學習時間卡片最上方以 `Website.showTotalStudyTime` 顯示「1 小時 10 分鐘」格式的總學習時數，只算當前學習語言、切換期間時不變，只在進入頁面、重新整理或重試時更新；卡片樣式逐條移植原型 `home.html`，讓這些 Rule 通過
- [X] T041 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「不符合計時條件的播放不能計入學習時間」、Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」、Rule「服務恢復連線後，重新打開插件開關必須就能使用」、Rule「服務無法連線時的學習時間必須在恢復後補記」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」、Rule「總學習時數必須以小時與分鐘顯示」、Rule「總學習時數必須先加總再四捨五入到分鐘」`：整理期間與總學習時數的規則、學習時間卡片與 step，不改變行為

## Phase 14：backend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/studytime/application/GetStudyTime.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Settings、StudyTimeHistory` — 這個範疇要實作的類別與操作名稱以此為準
- `ui/ui-contract.md › UI-05 網站：首頁（統計：頁首的學習語言、總學習時數、學習時間的計數器窗、詞彙量卡片、不存在的網址顯示首頁） › 操作` — 尚未選擇學習語言時首頁需要的資料以此為準
- `spec.md › NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T042 [紅燈] 範疇：`specs/truth/features/backend/設定.feature ＞ Rule「尚未選擇學習語言時，學習時間必須回覆沒有當前學習語言」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因「學習時間回覆尚未選擇學習語言」的 step 還沒有 `totalDurationMs` 為 0 的斷言而失敗
- [X] T043 [綠燈] 範疇：`specs/truth/features/backend/設定.feature ＞ Rule「尚未選擇學習語言時，學習時間必須回覆沒有當前學習語言」`：確認尚未選擇學習語言時 `GET /api/study-time` 回覆沒有當前學習語言且 `totalDurationMs` 為 0（`backend/學習時間.feature` 已加上的欄位），不符時修正 `apps/backend/src/main/java/linguaflow/studytime/application/GetStudyTime.java`，讓這些 Rule 通過
- [X] T044 [重構] 範疇：`specs/truth/features/backend/設定.feature ＞ Rule「尚未選擇學習語言時，學習時間必須回覆沒有當前學習語言」`：整理學習時間回覆的斷言，不改變行為

## Phase 15：frontend/設定.feature

**驗收 AC**：AC-12

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/website/src/ui/pages/SettingsPage.tsx`、`SettingsPage.module.css`、`HomePage.tsx`，`apps/website/src/ui/components/LanguagePrompt.tsx`，`apps/website/src/ui/strings.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Settings、LanguagePreference、Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/設定/api_settings_learning-language.yaml › setLearningLanguage` — 選擇當前學習語言的請求與錯誤回應以此為準
- `contracts/paths/設定/api_settings_native-language.yaml › setNativeLanguage` — 更改母語的請求與錯誤回應以此為準
- `research.md › R-06、R-08` — 設定頁的版面與樣式移植以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T045 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋」、Rule「尚未選擇學習語言時，解釋面板必須說明不能加入的原因」、Rule「尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作」、Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語」、Rule「尚未設定母語時不能查詢解釋」、Rule「尚未設定母語時不能請 AI 解釋」`：撰寫 13 條 Rule、15 個 Example 的 step definitions，確認因尚未選擇學習語言的提示仍比對舊的統計頁 `/stats`，字幕與單字庫的句型尚未改寫而失敗
- [X] T046 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋」、Rule「尚未選擇學習語言時，解釋面板必須說明不能加入的原因」、Rule「尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作」、Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語」、Rule「尚未設定母語時不能查詢解釋」、Rule「尚未設定母語時不能請 AI 解釋」`：首頁的兩張卡片與單字庫頁在尚未選擇學習語言時以 `Website.showChooseLanguagePrompt` 提示並提供前往設定的操作，設定頁的外觀逐條移植原型 `settings.html`；解釋面板尚未選擇學習語言或尚未設定母語時的說明改用新的加入區版面，20261125-220826 的設定規則不變，讓這些 Rule 通過
- [X] T047 [重構] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋」、Rule「尚未選擇學習語言時，解釋面板必須說明不能加入的原因」、Rule「尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作」、Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語」、Rule「尚未設定母語時不能查詢解釋」、Rule「尚未設定母語時不能請 AI 解釋」`：整理設定頁元件、學習語言提示與 step，不改變行為

## Phase 16：frontend/詞彙量.feature

**驗收 AC**：AC-12

**NFR 約束**：NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/website/src/ui/components/VocabularyCounts.tsx`、`VocabularyCounts.module.css`，`apps/website/src/adapter/api/vocabularyCountsApi.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularySize、Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/詞彙量/api_vocabulary-counts.yaml › getVocabularyCounts` — 總數、已熟練數與記憶中數的資料以此為準
- `spec.md › NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T048 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因詞彙量仍以 `web-count-table` 的表格列出並帶語言欄，沒有 `web-count-summary`而失敗
- [X] T049 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：首頁的詞彙量卡片以 `Website.showVocabularySize` 顯示 `VocabularySize` 的總數、已熟練數與記憶中數，取代表格並拿掉語言欄，切換學習語言與刪除單字後顯示目前的內容；卡片樣式逐條移植原型 `home.html`，讓 feature 通過
- [X] T050 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature`：整理詞彙量卡片元件與 step，不改變行為

## Phase 17：backend/匯入辭典.feature

**驗收 AC**：AC-14、AC-16、AC-19

**NFR 約束**：NFR-008、NFR-009、NFR-010、NFR-011、NFR-012

**預計修改**：`apps/backend/src/main/java/linguaflow/lookup/domain/Dictionary.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionary/JdbcDictionary.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionary/ecdict/EcdictDictionary.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionary/wiktionary/WiktionaryDictionary.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/DictionaryImportCommand.java`，`apps/backend/src/main/java/linguaflow/lookup/application/ExplanationQuery.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Dictionary、EcdictDictionary、WiktionaryDictionary、ExplanationQuery` — 這個範疇要實作的類別與操作名稱以此為準
- `data/查詢解釋.dbml › Table dictionary_entries、Table dictionary_inflections` — 是否已匯入的判定與整批取代的資料以此為準
- `research.md › R-10` — 辭典匯入維持一次性命令、啟動時不匯入的決定以此為準
- `spec.md › NFR-008、NFR-009、NFR-010、NFR-011、NFR-012` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T051 [紅燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions 與 Driver，確認因辭典尚未匯入時查詢仍回覆沒有收錄，而不是沒有可用的辭典而失敗
- [X] T052 [綠燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：在 `Dictionary` 加上 `isImported`、`isAvailable` 與 `import`，由 `EcdictDictionary`、`WiktionaryDictionary` 實作；`ExplanationQuery.lookUp` 在該語言的辭典尚未匯入時回覆 `no_dictionary`；`DictionaryImportCommand` 只呼叫 `Dictionary.import`，在同一個交易以新內容整批取代該語言原本的辭典，讓 feature 通過
- [X] T053 [重構] 範疇：`specs/truth/features/backend/匯入辭典.feature`：整理辭典 port 與兩個實作、匯入命令與 step，不改變行為

## Phase 18：frontend/匯入辭典.feature

**驗收 AC**：AC-14、AC-16、AC-19

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`packages/core/src/application/ExplanationQuery.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ExplanationQuery、ExplanationDisplay` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/components/schemas/DictionaryLookup.yaml › result` — 尚未匯入辭典時的查詢結果以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_dictionary.yaml › lookUpVocabularyEntry` — 網站查看解釋的 API 以此為準
- `research.md › R-10` — 測試環境執行匯入命令的方式以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T054 [紅燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions 與 Driver，確認因測試環境還沒有清空辭典與另開行程執行匯入命令的 step，尚未匯入時解釋面板的內容沒有驗證而失敗
- [X] T055 [綠燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：`ExplanationQuery.lookUp` 收到 `no_dictionary` 時由 `ExplanationDisplay.showMachineTranslation` 顯示標示過的機器翻譯，匯入後不重新啟動服務就顯示辭典解釋；匯入前加入的單字在網站單字庫也查得到；機器翻譯與標示的樣式逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T056 [重構] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：整理沒有可用辭典時的顯示分支與 step，不改變行為

## Phase 19：frontend/滑鼠暫停.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/HoverPause.ts`，`apps/extension/src/ui/SubtitleOverlay.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › HoverPause、Playback` — 這個範疇要實作的類別與操作名稱以此為準
- `research.md › R-03、R-04` — 拖曳與面板開關時影片維持暫停或繼續播放的做法以此為準
- `spec.md › NFR-001、NFR-006、NFR-007、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T057 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：撰寫 8 條 Rule、8 個 Example 的 step definitions，確認因「滑鼠移到插件字幕上」的 step 仍移到字幕框中央，會停在單字上而開啟解釋面板而失敗
- [X] T058 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：以主圖的 `HoverPause.pointerEntered`、`pointerLeft`、`userPlayed`、`panelClosed`、`switchedOff` 實作暫停與繼續的狀態（取代 `apps/extension/src/application/pauseOnHover.ts`），停在字幕框沒有單字的位置時只暫停影片、不開啟解釋面板，20261125-220826 的暫停規則不變，讓 feature 通過
- [X] T059 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：整理`HoverPause` 的狀態轉換與 step，不改變行為

## Phase 20：重跑

- [X] T060 [重跑] 範疇：`specs/truth/features/backend/加入單字庫.feature ＞ Rule「加入前，查詢辭典必須回傳加入時將存的翻譯」、Rule「加入的單字必須以選擇的狀態存進單字庫」、Rule「切換狀態後，單字庫項目必須改為新的狀態」、Rule「辭典沒有收錄的內容加入時，翻譯必須留空」、Rule「插件取得的整份單字庫必須是目前的內容」、Rule「詞形不同的單字必須是不同的兩筆」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」`：句型「系統處於 {前置狀態}」只改說明；句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」只改說明；句型「單字庫列出下列項目：」只改說明；句型「查看單字庫」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「查看單字庫」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
- [X] T061 [重跑] 範疇：`specs/truth/features/backend/學習時間.feature ＞ Rule「沒有紀錄的期間，必須回覆時間為零且沒有紀錄」`：預設值只改說明；句型「系統處於 {前置狀態}」只改說明；句型「查看 {統計期間} 的學習時間」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「查看 {統計期間} 的學習時間」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/學習時間.feature ＞ Background` — 這一列改了什麼以此為準
- [X] T062 [重跑] 範疇：`specs/truth/features/backend/整體品質要求.feature`：預設值只改說明；句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/整體品質要求.feature ＞ Background` — 這一列改了什麼以此為準
- [X] T063 [重跑] 範疇：`specs/truth/features/backend/查詢解釋.feature ＞ Rule「查詢有收錄的單字時，必須回傳母語的辭典解釋」、Rule「請 AI 解釋時，必須回傳依原句以母語寫的解釋」、Rule「查詢辭典沒有收錄的內容時，必須回覆沒有收錄」、Rule「AI 服務失敗時，請 AI 解釋必須回覆失敗」、Rule「查詢有詞形變化的單字時，必須回傳原形與原形的辭典解釋」、Rule「查詢沒有辭典的語言時，必須回覆沒有可用的辭典」、Rule「母語沒有可用的辭典時，查詢辭典必須回覆沒有可用的辭典」`：句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
- [X] T064 [重跑] 範疇：`specs/truth/features/backend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「確認刪除後，該項目必須從單字庫移除」、Rule「修改後的翻譯必須取代單字原本的翻譯」、Rule「單字的翻譯不能改成空白」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「在單字庫查看解釋時必須使用加入時辨識出的原形」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」`：句型「系統處於 {前置狀態}」只改說明；句型「篩選狀態 {狀態}」只改說明；句型「搜尋 {文字}」只改說明；句型「單字庫列出下列項目：」只改說明；句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」只改說明；句型「查看單字庫」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「搜尋 {文字}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「查看單字庫」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「篩選狀態 {狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
- [X] T065 [重跑] 範疇：`specs/truth/features/backend/設定.feature ＞ Rule「尚未選擇學習語言時，查詢辭典必須照常回傳辭典解釋」、Rule「尚未選擇學習語言時，單字庫必須沒有任何項目」、Rule「尚未選擇學習語言時，詞彙量必須回覆沒有當前學習語言」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，必須能加入該語言的單字」、Rule「選擇當前學習語言後，不能改回沒有學習語言」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，插件取得的單字庫必須只有新的學習語言的單字」、Rule「切換回原本的學習語言後，插件取得的單字庫必須恢復該語言保留的單字」、Rule「尚未設定母語時，插件取得的設定必須沒有母語」`：句型「系統處於 {前置狀態}」只改說明；句型「查看單字庫」只改說明；句型「單字庫回覆尚未選擇學習語言」只改說明；預設值只改說明；句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」只改說明；句型「單字庫列出下列項目：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「單字庫回覆尚未選擇學習語言」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「查看單字庫」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/設定.feature` — 這一列改了什麼以此為準
- [X] T066 [重跑] 範疇：`specs/truth/features/backend/詞彙量.feature`：句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
- [X] T067 [重跑] 範疇：`specs/truth/features/backend/雙語字幕.feature`：預設值只改說明；句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/backend/雙語字幕.feature ＞ Background` — 這一列改了什麼以此為準
- [X] T068 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「服務無法連線時，打開開關必須提示服務未啟動」`：預設值只改說明；句型「系統處於 {前置狀態}」只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/學習時間.feature ＞ Background` — 這一列改了什麼以此為準
- [X] T069 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「選擇當前學習語言後，不能改回沒有學習語言」`：句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
- [X] T070 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「使用者從未操作過時，插件開關必須為關閉」、Rule「開關的狀態必須在重新開啟瀏覽器後保留」、Rule「YouTube 字幕未打開時，必須提示開啟字幕」`：預設值只改說明；句型「系統處於 {前置狀態}」只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 這一列改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/雙語字幕.feature` — 這一列改了什麼以此為準

## Phase 21：移除

**不另列任務**：

- data/data-model.dbml ＞ 交易邊界「再次加入」：寫入由 `backend/加入單字庫.feature` 的綠燈改為不更改既有項目，沒有獨立的交易程式

- [X] T071 刪除 `apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyEntry.java` 的 `addAgain`，以及 `apps/backend/src/test/java/linguaflow/backend/modules/單字庫/加入.java` 與 `apps/backend/src/test/java/linguaflow/backend/drivers/modules/單字庫/VocabularyDriver.java` 中只供再次加入使用的 step 與方法，刪除後搜尋 `apps/backend/` 沒有 `addAgain`
  - 📎 必讀：`truth-changes.md › features/backend/加入單字庫.feature ＞ Rule「再次加入時必須多存一句例句」` — 被刪除的內容以此為準
- [X] T072 刪除再次加入的前端程式：`apps/extension/src/domain/addEligibility.ts`、`apps/extension/src/application/explanationPanel.ts`、`apps/extension/src/ui/ExplanationPanel.tsx` 與 `apps/extension/src/ui/strings.ts` 中再次加入與切換狀態鈕的分支和文字，`tests/e2e/steps/modules/單字庫/加入.ts`、`tests/e2e/drivers/modules/單字庫/VocabularyPanelDriver.ts` 與 `tests/e2e/perf/highlightUpdate.spec.ts` 中對應的 step、方法與量測步驟；刪除後搜尋 `apps/` 與 `tests/e2e/` 沒有 `readd` 與 `ext-panel-toggle-status`，量測改用加入區的兩個按鈕
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ Rule「再次加入後，插件字幕必須改為再次加入時選擇的狀態」` — 被刪除的內容以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ Rule「再次加入時必須多存一句例句」` — 被刪除的內容以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {狀態} 再次加入」` — 被刪除的內容以此為準
- [X] T073 刪除「滑鼠移開時，解釋面板不能關閉」留下的程式：`tests/e2e/steps/modules/查詢解釋/解釋面板.ts` 與 `tests/e2e/drivers/modules/查詢解釋/PanelDriver.ts` 中只供這條 Rule 使用的 step 與方法，以及 `apps/extension/src/application/explanationPanel.ts` 中讓面板一直開著的判斷；刪除後滑鼠離開 300 毫秒面板就關閉
  - 📎 必讀：`truth-changes.md › features/frontend/查詢解釋.feature ＞ Rule「滑鼠移開時，解釋面板不能關閉」` — 被刪除的內容以此為準
- [X] T074 刪除統計頁留下的程式：`apps/website/src/ui/pages/StatsPage.tsx`、`apps/website/src/ui/pages/StatsPage.module.css`，以及 `tests/e2e/drivers/modules/學習時間/StatsPageDriver.ts`、`tests/e2e/drivers/modules/詞彙量/StatsCountsDriver.ts`、`tests/e2e/drivers/modules/設定/NoLearningLanguageDriver.ts` 與 `tests/e2e/steps/shared/統計頁.ts` 中前往 `/stats` 或比對 `web-count-table`、`web-count-row` 的內容；刪除後搜尋 `apps/website/` 與 `tests/e2e/` 沒有 `web-count-table`、`web-count-row`，`/stats` 只剩導向首頁的案例
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟網站的統計頁」` — 被刪除的內容以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-05 網站：首頁（統計：頁首的學習語言、總學習時數、學習時間的計數器窗、詞彙量卡片、不存在的網址顯示首頁） › 操作` — 統計頁改為首頁後留下的入口以此為準

## Phase 22：技術項

**不另列任務**：

- DESIGN.md 元件「插件字幕」的選取中底色 oklch：ui-direction 已修正 `specs/truth/ui/DESIGN.md`（需要時重新轉出代幣），程式由 Foundational 的代幣任務與各前端 Phase 依修正後的文件實作
- DESIGN.md 寫單字庫列表在 720px 以下改為上下排、首頁兩張統計卡片在 720px 以上並排：ui-direction 已修正 `specs/truth/ui/DESIGN.md`（需要時重新轉出代幣），程式由 Foundational 的代幣任務與各前端 Phase 依修正後的文件實作
- DESIGN.md 元件「插件設定面板」只寫右緣對齊設定按鈕：ui-direction 已修正 `specs/truth/ui/DESIGN.md`（需要時重新轉出代幣），程式由 Foundational 的代幣任務與各前端 Phase 依修正後的文件實作
- DESIGN.md 寫出的畫面文字與 UI 契約不同：ui-direction 已修正 `specs/truth/ui/DESIGN.md`（需要時重新轉出代幣），程式由 Foundational 的代幣任務與各前端 Phase 依修正後的文件實作
- dsl.md 的解釋面板句型使用 20261218-234241 UI 契約已移除的定位：dsl-refine 已改寫 `specs/truth/features/frontend/dsl.md` 的句型，step 由各前端 Phase 的紅燈改寫
- dsl.md 的單字庫句型「開啟網站的單字庫」「篩選狀態 {狀態}」「搜尋 {文字}」以「單字」「片語」兩個區塊：dsl-refine 已改寫 `specs/truth/features/frontend/dsl.md` 的句型，step 由各前端 Phase 的紅燈改寫
- dsl.md 的統計頁句型使用 20261218-234241 已改變的路由與已移除的定位：dsl-refine 已改寫 `specs/truth/features/frontend/dsl.md` 的句型，step 由各前端 Phase 的紅燈改寫
- UI 契約沒有首頁計數器窗中數字小窗的定位：ui-ux-plan 已在 UI 契約與原型補上定位，元件由各前端 Phase 的綠燈加上
- UI 契約沒有解釋面板加入區的定位：ui-ux-plan 已在 UI 契約與原型補上定位，元件由各前端 Phase 的綠燈加上
- UI 契約沒有網站頁面標題、首頁副標與卡片標題的定位：ui-ux-plan 已在 UI 契約與原型補上定位，元件由各前端 Phase 的綠燈加上
- DESIGN.md 的顏色表仍寫 --color-counter-bg 用在「統計頁當前學習語言時間的黑色小窗」：ui-direction 已修正 `specs/truth/ui/DESIGN.md`（需要時重新轉出代幣），程式由 Foundational 的代幣任務與各前端 Phase 依修正後的文件實作
- 主圖 Dictionary 的 import 附註寫「已匯入時不重複」：domain-design 已改為再次匯入時整批取代，既有的 `DictionaryImportCommand` 本來就是這個行為，由 `backend/匯入辭典.feature` 驗證

## Phase 23：NFR 重構

**不另列任務**：

- NFR-004：`frontend/網站導覽.feature` 已驗證以鍵盤選擇單字庫與目前頁的 `aria-current`；首頁與設定的連結和單字庫是 `apps/website/src/ui/Layout.tsx` 中同一組 `NavLink`，以同樣的方式取得焦點與啟動，不需要另外重構
- NFR-005：`frontend/網站導覽.feature` 已驗證 720px 時選單在內容上方、可切換到單字庫且內容沒有被遮住；三頁共用 `apps/website/src/ui/Layout.tsx` 的版面，`apps/website/src/ui/Layout.module.css` 在 720px 以下把選單改為一般排列，不會疊在任何一頁的內容上，不需要另外重構
- NFR-009：不連線真實服務由各 Feature Phase 的 NFR 約束與 T099 的全端點驗證承接，檢查腳本由 T077 承接；「重複執行 10 次結果一致」依使用者決定不排任務，這一項沒有驗證，需要時手動執行 `bash tests/tools/repeat-acceptance.sh`

- [X] T075 修改 `tests/e2e/perf/subtitleTiming.spec.ts`：在假 YouTube 頁面連續播放有每個字時間的字幕，量測每條顯示句出現的時間與第一個字說出時間的差，確認 95% 以上在 SC-001 的時限內，結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts` 執行
  - 📎 必讀：`spec.md › NFR-001` — 顯示句出現時間的要求以此為準
  - 📎 必讀：`spec.md › SC-001` — 時間差的門檻以此為準
  - 📎 必讀：`research.md › R-01` — 出現時間的決定方式以此為準
- [X] T076 建立 `tests/e2e/perf/pluginFonts.spec.ts`：在沒有安裝兩套字型的電腦上，以 CDP 的 `CSS.getPlatformFontsForNode` 確認插件的開關、字幕、設定面板與解釋面板實際使用隨插件提供的字型，並攔截插件與網站的所有請求，確認沒有任何一個連到 `localhost`、`127.0.0.1` 與假頁面以外的字型服務；結果記在 `tests/e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-006、NFR-007` — 字型一致與不向外部請求字型的要求以此為準
  - 📎 必讀：`spec.md › SC-009` — 要以設計系統字型顯示的範圍以此為準
  - 📎 必讀：`research.md › R-07` — 插件字型的註冊方式以此為準
- [X] T077 建立 `tests/tools/check-compose-start.mjs`：以 Compose 專案名稱 `linguaflow-check` 與另一組 `BACKEND_PORT`、`DB_PORT` 實際啟動一次，逐項檢查 60 秒內網站與 API 可使用、啟動後辭典是空的、連接埠只發布在 `127.0.0.1`、image 中沒有 `.env` 與金鑰、加入單字並送出學習時間後停止再啟動資料與設定都還在、停止時連線失敗而再啟動後恢復，最後以 `down -v` 清除自己建立的容器與 volume；任一項不符以非 0 結束並寫出是哪一項；以 `node tests/tools/check-compose-start.mjs` 執行並全部通過
  - 📎 必讀：`spec.md › NFR-008、NFR-009` — 存取範圍、憑證與以檢查腳本驗證啟動方式的要求以此為準
  - 📎 必讀：`spec.md › SC-010` — 啟動時間的門檻以此為準
  - 📎 必讀：`research.md › R-10` — 檢查項目與執行時機以此為準
- [X] T078 [重構] 範疇：`specs/truth/features/backend/`：NFR-010、NFR-011、NFR-012：把各 Phase 沒有改到、名稱仍與主圖不同的後端程式改為主圖的類別與操作名稱，行為不變：`apps/backend/src/main/java/linguaflow/shared/domain/LanguageCode.java` 改為 `Language`，`apps/backend/src/main/java/linguaflow/settings/domain/Settings.java` 補齊 `LanguagePreference` 的操作，`apps/backend/src/main/java/linguaflow/lookup/application/LookUpDictionary.java` 併入 `ExplanationQuery`，`apps/backend/src/main/java/linguaflow/lookup/application/port/JapaneseTokenizer.java` 改為 `tokenize` 與 `readingOf`，`apps/backend/src/main/java/linguaflow/vocabulary/application/CountVocabulary.java` 改用 `VocabularySize`，其餘依 `tests/tools/domain-conformance/known-missing.json` 的 `backend` 補齊並清空它，`DomainConformanceTest` 與 `LayerRulesTest` 都通過
  - 📎 必讀：`spec.md › NFR-010、NFR-011、NFR-012` — 類別與操作名稱、行為不變與自動檢查的要求以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › Language、LanguagePreference、Settings、ExplanationQuery、JapaneseTokenizer、VocabularyBook、VocabularySize` — 要改成的類別與操作名稱以此為準
  - 📎 必讀：`research.md › R-09` — 檢查的範圍與失敗條件以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 後端實作的模組與目錄以此為準
- [X] T079 [重構] 範疇：`specs/truth/features/frontend/`：NFR-010、NFR-011、NFR-012：把各 Phase 沒有改到、名稱仍與主圖不同的前端程式改為主圖的類別與操作名稱，行為不變：`apps/extension/src/adapter/storage/switchStore.ts` 的開關規則改為 `apps/extension/src/domain/PluginSwitch.ts`，`apps/extension/src/domain/highlightMatcher.ts` 併入 `VocabularyMarker`，`apps/extension/src/domain/studyTimer.ts` 與 `apps/extension/src/application/trackStudyTime.ts` 改為 `StudyTimer` 與 `StudyTimeSink`，`apps/extension/src/application/flushStudyTime.ts` 改為 `UnsentStudyTime`，`apps/extension/src/adapter/api/apiClient.ts` 改為 `LinguaFlowService`，`apps/extension/src/adapter/youtube/playerReader.ts` 與 `apps/extension/src/adapter/youtube/videoPlayer.ts` 併入 `YouTube`，`packages/core/src/application/lookUpExplanation.ts` 與 `packages/core/src/application/requestAiExplanation.ts` 併入 `ExplanationQuery`，其餘依 `tests/tools/domain-conformance/known-missing.json` 的 `frontend` 補齊並清空它，`npm run conformance` 與 `npm run arch` 都通過
  - 📎 必讀：`spec.md › NFR-010、NFR-011、NFR-012` — 類別與操作名稱、行為不變與自動檢查的要求以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › PluginSwitch、VocabularyMarker、StudyTimer、StudyTimeSink、StudyTimeStore、UnsentStudyTime、ServiceStatus、LinguaFlowService、YouTube、AudioTrack、CaptionSourceType、ExplanationQuery、Website、PluginUi` — 要改成的類別與操作名稱以此為準
  - 📎 必讀：`research.md › R-09` — 檢查的範圍與失敗條件以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 前端實作的模組與目錄以此為準

## Phase 24：Polish

- [X] T081 在根目錄執行 `npm run lint` 與 `npm run format`，修正 `packages/core`、`apps/extension`、`apps/website`、`tests/e2e` 與 `tests/tools` 的程式碼問題
- [X] T082 執行 `npm run build -w website`、`npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤並確認正式版插件不含 `platform-test/`、`apps/website/dist` 可由後端提供
- [X] T083 執行 `mvn -f apps/backend/pom.xml package`，修正 `-Xlint:all` 的編譯警告與建置錯誤
- [X] T084 執行架構檢查 `npm run arch`、`npm run conformance` 與 `mvn -f apps/backend/pom.xml test -Dtest=LayerRulesTest,DomainConformanceTest`，修正違反分層、上下文依賴與主圖對應的產品程式，`tests/tools/domain-conformance/known-missing.json` 必須是空的，不得以放寬規則讓檢查通過

## Phase 25：技術項

**不另列任務**：

- UI 契約的狀態表沒有原型網址與驗收 AC，部分看得到的重要元素沒有定位：ui-ux-plan 已在 UI 契約補上「原型」「驗收 AC」兩欄與定位，原型同步加上定位與「翻譯留白時查看解釋」的狀態；正式畫面的定位由下列任務一併加上

- [X] T085 在 `apps/extension/src/application/port/`、`packages/core/src/application/port/` 定義主圖的畫面介面，由 `apps/extension/src/ui/PluginUi.ts` 實作並持有畫面內容；`apps/extension/src/application/BilingualSubtitle.ts`、`VocabularyActions.ts`、`SyncedVocabulary.ts`、`VocabularyMarker.ts` 只透過這些介面更新畫面，`apps/extension/src/ui/` 的元件只呈現 `PluginUi` 的內容；刪除 `apps/extension/src/application/explanationPanel.ts` 與 `apps/extension/src/application/messages.ts`，插件的行為依既有的端點 feature
  - 📎 必讀：`技術項.md › 插件的畫面類別只有宣告、沒有接上畫面` — 要接上的類別以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › SubtitleScreen、MarkScreen、MarkedWords、PanelDisplay、PointerPosition、VocabularyActionDisplay、ExplanationDisplay、PluginUi` — 介面的操作與使用者以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 類別所在的目錄以此為準
- [X] T086 在 `apps/website/src/ui/Website.ts` 實作主圖的 `Website`，`apps/website/src/ui/pages/` 的頁面以它決定提示、確認與結果的內容；`apps/website/src/ui/hooks/useEntryExplanation.ts` 以 `packages/core/src/application/ExplanationView.ts` 呈現單字庫的解釋，辭典沒有收錄時顯示標示過的機器翻譯；正式畫面加上 UI 契約補上的定位
  - 📎 必讀：`技術項.md › 網站的 Website 沒有實作主圖的畫面操作` — 要補上的操作與機器翻譯以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › Website、ExplanationView` — 畫面操作以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-04、UI-05、UI-06、UI-07` — 文案與定位以此為準
- [X] T087 刪除 `tests/tools/domain-conformance/`、`apps/backend/src/test/java/linguaflow/architecture/DomainConformanceTest.java` 與根目錄 `package.json` 的 script `conformance`；`apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java` 與 `eslint.config.js` 的架構規則保留
  - 📎 必讀：`技術項.md › 專案自建的主圖對應檢查與 implement 的主圖檢查重複` — 要刪除的檢查以此為準
  - 📎 必讀：`truth-changes.md › technical-research` — 技術堆疊刪去的列以此為準
- [X] T088 建立 `tests/e2e/support/uiCapture.ts` 與 `tests/e2e/support/timeouts.ts`：`tests/e2e/steps/fixtures.ts` 在停在原型狀態的 Example 通過後、關閉瀏覽器前量測網站分頁；`tests/e2e/support/browser.ts`、`control.ts`、`globalSetup.ts` 與 `tests/e2e/drivers/shared/ApiClient.ts` 的前往網址與 HTTP 呼叫使用具名的逾時
  - 📎 必讀：`技術項.md › 驗收測試沒有量測正式畫面` — 要補上的量測與逾時以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-04、UI-05、UI-06、UI-07` — 原型狀態與驗收 AC 的對應以此為準
- [X] T089 修改 `apps/website/src/ui/pages/HomePage.tsx` 與 `apps/website/src/ui/strings.ts`：取得設定失敗時，學習時間卡片顯示「無法載入學習時間」、詞彙量卡片顯示「無法載入詞彙量」，重試鈕的名稱與各卡片相同
  - 📎 必讀：`技術項.md › 首頁取得設定失敗時兩張卡片的標題與契約不同` — 要修正的標題以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-05` — 設定載入失敗的呈現以此為準

- [x] T090 修改插件的畫面：`apps/extension/src/ui/App.tsx`、`SettingsPanel.tsx`、`ExplanationPanel.tsx`、`strings.ts`、`styles/overlay.css`、`styles/controls.css` 與 `apps/extension/src/adapter/youtube/controlBar.ts`、`apps/extension/src/application/BilingualSubtitle.ts`：服務提示加上關閉鈕並在其他呼叫成功時消失；設定面板開啟時焦點移到切換開關、Esc 後回設定按鈕、焦點移出時關閉並監聽播放器大小；加入或切換失敗分別說明內容已刪除與語言已不是學習語言（`packages/core/src/application/` 的 `VocabularyCollector` 與 `VocabularyActionDisplay` 帶出服務的錯誤代碼）；從未取得設定時按重試先重新取得設定；原文框寬度、右上角開關底色與開關顏色轉場照原型
  - 📎 必讀：`技術項.md › 插件的畫面與契約不同` — 要修正的項目以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-01、UI-02、UI-03` — 呈現與文案以此為準
  - 📎 必讀：`ui/prototype/extension-video.html` — 樣式以此為準
- [x] T091 修改網站的畫面：`apps/website/src/ui/pages/HomePage.tsx`、`VocabularyPage.tsx`、`SettingsPage.tsx` 與 `apps/website/src/ui/components/` 的 `VocabularySection`、`VocabularyRow`、`EntryExplanation`、`TranslationEditor`、`ResourceState`：載入中與載入失敗的版面、切換分頁的載入狀態、機器翻譯標籤、解釋區文字色、按鈕停用、翻譯錯誤的清除、語言衝突的 `aria-invalid` 與 `role`
  - 📎 必讀：`技術項.md › 網站的畫面與契約和原型不同` — 要修正的項目以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-05、UI-06、UI-07` — 呈現與文案以此為準
  - 📎 必讀：`ui/prototype/home.html、vocabulary.html、settings.html` — 樣式以此為準
- [x] T092 修改後端：`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java` 的 `add` 負責建立項目（詞條大小寫、讀音、翻譯、原形，新增 `VocabularyCandidate`）；`VocabularyEntry.getReading` 回傳讀音；`lookup/application/ExplanationQuery.java` 承擔查詢辭典與原形的規則（原 `LookUpDictionary` 併入）
  - 📎 必讀：`技術項.md › 後端建立單字庫項目的規則不在主圖指定的類別` — 要搬的規則以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › VocabularyBook、VocabularyEntry、VocabularyCandidate、ExplanationQuery` — 類別的操作以此為準
- [x] T093 修改插件的學習時間：`apps/extension/src/application/StudyTimer.ts` 承擔計時條件、暫記與跨分頁（背景服務協調，`apps/extension/src/entrypoints/background.ts`）；`Playback`、`CaptionFeed`、`StudyTimeStore` 由 `YouTube`、`PageCaptionFeed`、`LinguaFlowService` 實作並被使用，`UnsentStudyTime` 經 `StudyTimeStore` 補送
  - 📎 必讀：`技術項.md › 插件的學習時間規則不在 StudyTimer` — 要搬的規則以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › StudyTimer、UnsentStudyTime、Playback、CaptionFeed、StudyTimeStore` — 規則與介面以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-04` — 計時條件、暫記與跨分頁以此為準
- [x] T094 修改插件的解釋面板與滑鼠：`packages/core/src/application/ExplanationView.ts`、`ExplanationQuery.ts` 與 `apps/extension/src/application/HoverPause.ts`、`BilingualSubtitle.ts`：滑鼠沒移動不暫停；拖曳到字幕框外放開、移到另一個詞沒停滿就離開、字幕換句而滑鼠沒動時依契約自動關閉；`selectPhrase` 以 `DisplaySentence.wordsBetween` 選成片語；字幕語言與母語相同的判斷放在 `ExplanationQuery.lookUp`
  - 📎 必讀：`技術項.md › 插件的解釋面板與滑鼠規則與主圖附註不同` — 要修正的規則以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › ExplanationView、HoverPause、ExplanationQuery、DisplaySentence` — 規則以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02、UI-03` — 停在詞上的判定與自動關閉以此為準
- [x] T095 修改插件的顯示句與標色：`apps/extension/src/domain/SubtitleSentence.ts`、`DisplaySentence.ts`、`textSegment.ts`、`apps/extension/src/application/VocabularyMarker.ts`、`BilingualSubtitle.ts` 與 `ui/SubtitleOverlay.tsx`：標色以字幕句比對、片語橫跨兩條顯示句時各自標示；同一句的空檔只留翻譯列；數字不可點選；`splitIntoWords` 有日文分支並被使用
  - 📎 必讀：`技術項.md › 插件的顯示句與標色規則與契約不同` — 要修正的規則以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02` — 顯示句、空檔與標色以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › VocabularyMarker、SubtitleSentence` — 規則以此為準

## Phase 26：重跑

- [X] T096 [重跑] 範疇：`specs/truth/features/database/加入單字庫.feature`：句型「系統處於 {前置狀態}」只改說明；句型「已寫入 {語言} 單字庫項目 {文字}」只改說明；句型「再寫入 {語言} 單字庫項目 {文字}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/database/dsl.md ＞ 句型「已寫入 {語言} 單字庫項目 {文字}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/database/dsl.md ＞ 句型「再寫入 {語言} 單字庫項目 {文字}」` — 句型的說明改了什麼以此為準
- [X] T097 [重跑] 範疇：`specs/truth/features/database/學習時間.feature`：句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 句型的說明改了什麼以此為準
- [X] T098 [重跑] 範疇：`specs/truth/features/database/管理單字庫.feature`：句型「系統處於 {前置狀態}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 句型的說明改了什麼以此為準

## Phase 27：技術項

- [X] T099 修改 `apps/extension/src/adapter/translator/chrome/ChromeTranslator.ts` 與 `apps/extension/src/application/subtitleTranslation.ts`：`translate` 在建立翻譯器失敗或單句翻譯丟出例外時回傳新的狀態 `failed`（只有瀏覽器不支援這組語言時才是 `unavailable`），`run` 把 `failed` 的句子記入 `failed` 集合而不加入 `unavailablePairs`，讓翻譯列顯示「翻譯失敗」並在下次播放到這一句時再試；`apps/extension/src/domain/` 與 `apps/extension/src/application/port/` 中 `MachineTranslation` 的型別同步加上 `failed`
  - 📎 必讀：`技術項.md › 單句翻譯失敗或建立翻譯器失敗都被當成「無法翻譯這個語言」` — 「翻譯失敗」的提示與重試時機以此為準
- [X] T100 修改 `packages/core/src/application/ExplanationView.ts` 與 `apps/extension/src/application/BilingualSubtitle.ts`：從未取得過設定而查詢失敗時，`retryLookUp` 重新取得設定成功後必須重新查詢（`settingsChanged` 在查詢失敗的狀態也要重查），讓面板從「查詢失敗」變成辭典解釋
  - 📎 必讀：`技術項.md › 從未取得過設定時按解釋面板的「重試」` — 重試後重新查詢的要求以此為準
- [X] T101 修改 `apps/extension/src/entrypoints/background.ts` 與 `apps/extension/src/application/BilingualSubtitle.ts`：加入單字或切換狀態成功後，背景服務把回傳的單字庫項目通知所有已開啟影片的分頁，各分頁以 `applyVocabulary` 套用並立即重新標色，同時更新 `apps/extension/src/adapter/storage/settingsCache.ts` 保存的單字庫，服務離線時重新載入仍看得到剛加入的字
  - 📎 必讀：`技術項.md › 在插件加入單字或切換狀態後，其他已開啟影片的分頁不重新標色` — 其他分頁立即重新標色與快取的要求以此為準
- [X] T102 修改 `apps/extension/src/application/StudyTimer.ts` 的 `timing`：設定從未取得過（`preference.isAvailable()` 為假）時不計時，只有取得過設定且字幕語言與學習語言相同時才計時；服務無法連線但取得過設定時仍以最近一次的內容判定
  - 📎 必讀：`技術項.md › 從未取得過設定時仍然計時` — 計時條件 T6 以此為準
- [X] T103 修改 `apps/extension/src/application/StudyTimer.ts`、`apps/extension/src/domain/TabArbiter.ts` 與 `apps/extension/src/entrypoints/background.ts`：分頁離開暫記模式（`shadow`）時不得直接清空 `shadowChunks`，尚未收到最近開始播放的分頁的暫記結果時保留這些時間，收到「不符合」結果或對方已結束時計入這個分頁，收到「符合」結果時才捨棄，讓同一段時間只計一次且不遺失
  - 📎 必讀：`技術項.md › 多個分頁同時播放時，較早分頁暫記的學習時間` — 多分頁只計一次且暫記不遺失的要求以此為準
- [X] T104 修改 `apps/extension/src/application/BilingualSubtitle.ts` 的字幕狀態判斷：播放廣告（`adShowing`）時先於「請開啟 YouTube 字幕」與「這部影片目前沒有字幕內容」的判斷處理，廣告期間字幕框與所有提示都不顯示
  - 📎 必讀：`技術項.md › 播放廣告時仍可能顯示「請開啟 YouTube 字幕」` — 播放廣告時提示都不顯示的要求以此為準
- [X] T105 修改 `apps/extension/src/domain/highlightMatcher.ts`：片語候選的詞數上限（`longestPhrase`）以與切詞相同的規則計算（連字號與撇號切成的詞都算），讓 `state-of-the-art`、`well-known fact` 這類含連字號的片語可以標色
  - 📎 必讀：`技術項.md › 含連字號的片語` — 片語標色的比對規則以此為準
- [X] T106 修改 `apps/extension/src/domain/SubtitleSentence.ts` 的 `cutPoint`：不以空白分隔的語言（日文、中文）找不到標點時，在最接近上限的兩個詞之間切開（以分詞結果的詞界為準），不得在詞的中間切開
  - 📎 必讀：`技術項.md › 日文與中文找不到標點時直接在字數上限切開` — 切成多條顯示句的切點規則以此為準
- [X] T107 修改 `apps/extension/src/application/BilingualSubtitle.ts` 的 `navigated` 與 `apps/extension/src/application/HoverPause.ts` 的 `switchedOff`：換影片時只把滑鼠暫停的狀態改為未介入，不得對新的影片呼叫 `play()`；關閉開關時仍讓插件暫停的影片繼續播放
  - 📎 必讀：`技術項.md › 換影片時，被插件暫停的影片會被呼叫播放` — 換影片不操作新影片的要求以此為準
- [X] T108 修改 `apps/website/src/ui/pages/HomePage.tsx`：首頁的總學習時數在重試時重新取得並更新（`setTotal` 不再只保留第一次取得的值），切換期間時仍不變
  - 📎 必讀：`技術項.md › 首頁換期間失敗後按「重試」成功` — 總學習時數的取得時機以此為準
- [X] T109 修改 `apps/extension/tsconfig.json` 加上 chrome 型別與 jsx 設定，在根目錄 `package.json` 加上讓 `npx tsc --noEmit -p apps/extension/tsconfig.json` 通過的檢查指令，並修正 `apps/extension/src/domain/`、`apps/extension/src/application/` 與 `apps/extension/src/ui/SubtitleOverlay.tsx` 中 `noUncheckedIndexedAccess` 的 55 個錯誤，不得以關閉嚴格檢查或加入停用註解讓檢查通過；完成時 `npx tsc --noEmit -p apps/extension/tsconfig.json` 回報 0 個錯誤
  - 📎 必讀：`技術項.md › 插件沒有可通過的型別檢查` — 型別檢查的範圍與要求以此為準

## Phase 28：Verify

- [X] T110 [驗證] 執行所有端點的完整測試並與上次結果比對
