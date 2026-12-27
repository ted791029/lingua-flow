---

description: "單字記憶的實作任務清單"
---

# 任務：單字記憶

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

這個 plan 沒有新增或修改套件；`techstack.md` 這次新增的列都是以既有套件或瀏覽器內建功能實作。

## Phase 2：Foundational

既有的架構測試（`apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`、`eslint.config.js`）以 `domain/`、`application/`、`adapter/`、`ui/` 目錄為單位檢查，已涵蓋這次新增的目錄，不另列架構測試的任務；`application.yml` 已開啟 `out-of-order`，不另列遷移機制的任務。

- [X] T001 建立 `tests/e2e/support/fakeSpeech.ts`：匯出在網站載入前以 Playwright 的 `addInitScript()` 同時替換 `window.speechSynthesis` 與 `window.SpeechSynthesisUtterance` 的函式，可設定有哪些語音（語言、本機或線上）、開始的時間、失敗與沒有回應，並能讀出每次念的內容、語言、使用的語音與停止；每個測試頁面各自一份，不需要連接埠
  - NFR 約束：NFR-008
  - 📎 必讀：`research.md › R-09` — 假的發音的替換方式與要記下的內容以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
  - 📎 必讀：`spec.md › NFR-008` — 語音必須能在測試中指定與判定的要求以此為準
- [X] T002 把 `specs/plans/20261225-153844-vocabulary-review/ui/translations/` 的介面文字放進翻譯檔：`packages/core/shared/translations/` 的 5 份內建翻譯檔各加入同名檔案的新代號並改掉 `website.vocabulary.delete.detail`；`tests/test-data/interface-translations/` 的 `fr.json`、`fr-missing-vocabulary.json`、`fr-unused-text.json` 以 `fr.json`、`en-missing-vocabulary.json` 以 `en.json`、3 份 `ja-*.json` 以 `ja.json` 補上相同的代號，每份刻意缺少或寫錯的地方維持原樣（`ja-malformed.json` 錯誤的行號不變）；代號的順序照各份檔案既有的分組
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 新增與修改的代號、內容與顯示方式以此為準
  - 📎 必讀：`features/backend/dsl.md › 匯入 {語言} 的介面翻譯檔` — 測試翻譯檔和完整翻譯檔的差別以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

## Phase 3：database/翻卡複習.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-004

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225201000__create_review_progress.sql`

**📎 必讀**：

- `research.md › R-02、R-05` — 去重的識別碼、次數與隨項目清除的做法以此為準
- `contracts/components/schemas/ReviewAnswer.yaml › id、answerCount、answeredAt` — 保存的內容從哪裡來以此為準
- `data-migration.md › 遷移步驟` — 建立資料表的內容與方式以此為準
- `spec.md › NFR-002、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T003 [紅燈] 範疇：`specs/truth/features/database/翻卡複習.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions 與 Driver，確認因 `review_progress` 資料表尚未建立而失敗
- [X] T004 [綠燈] 範疇：`specs/truth/features/database/翻卡複習.feature`：建立 `review_progress` 資料表與它的主鍵、外鍵與檢查約束，讓 feature 通過
- [X] T005 [重構] 範疇：`specs/truth/features/database/翻卡複習.feature`：整理資料表 Driver 與 step，不改變行為

## Phase 4：backend/翻卡複習.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-12、AC-18

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-008

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/review/`，`apps/backend/src/main/java/linguaflow/vocabulary/application/review/`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/review/`，`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`VocabularyEntryRepository.java`，`apps/backend/src/main/java/linguaflow/config/VocabularyConfig.java`

**📎 必讀**：

- `research.md › R-01、R-02、R-03` — 時刻的來源、只計入一次與下一張卡片的決定以此為準
- `data/複習.dbml › Table review_progress` — 資料表的欄位與約束以此為準
- `ui/ui-contract.md › UI-02 網站：複習頁（卡片的正面與背面、「忘記」與「記得」、保存失敗的重試、發音、填寫翻譯、查看解釋、改成已熟練的詢問、「今天先到這裡」與這次的結果、沒有卡片時的說明）` — 畫面會送出的請求與需要的回應以此為準
- `domain/ood-linguaflow.puml › ReviewDeck、ReviewCard、ReviewAnswer、ReviewProgress、ReviewOutcome、ReviewStatus` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T006 [紅燈] 範疇：`specs/truth/features/backend/翻卡複習.feature`：撰寫 22 條 Rule、36 個 Example 的 step definitions 與 Driver，確認因 `GET /api/review`、`GET /api/review/status` 與 `POST /api/review/answers` 回 404 而失敗
- [X] T007 [綠燈] 範疇：`specs/truth/features/backend/翻卡複習.feature`：實作取得下一張卡片、取得張數與保存一次選擇的三個 API：依到期、忘記的等待時間與加入順序決定下一張，依連續次數安排下次複習的日子，同一次選擇只計入一次，已在別處更改的卡片不計入；保存選擇的回應依契約帶齊所有欄位，包含要不要建議改成已熟練，讓 feature 通過
- [X] T008 [重構] 範疇：`specs/truth/features/backend/翻卡複習.feature`：整理複習的領域類別、用例、唯讀查詢與 step，不改變行為

## Phase 5：frontend/翻卡複習.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-08、AC-12、AC-15、AC-18、AC-19

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`packages/core/src/domain/`，`packages/core/src/application/ReviewSession.ts`、`Pronunciation.ts`，`packages/core/src/application/port/SpeechSynthesizer.ts`，`packages/core/src/index.ts`，`apps/website/src/adapter/api/reviewApi.ts`，`apps/website/src/adapter/speech/browser/BrowserSpeechSynthesizer.ts`，`apps/website/src/main.tsx`，`apps/website/src/ui/Layout.tsx`、`Layout.module.css`、`Website.ts`、`failures.ts`，`apps/website/src/ui/pages/ReviewPage.tsx`、`ReviewPage.module.css`

**📎 必讀**：

- `research.md › R-01、R-02、R-03、R-07、R-08` — 時刻與識別碼的產生、取得下一張、按鍵與到期張數的更新以此為準
- `contracts/paths/複習/api_review.yaml › get` — 取得下一張卡片的 API 與錯誤回應以此為準
- `contracts/paths/複習/api_review_status.yaml › get` — 取得張數的 API 與錯誤回應以此為準
- `contracts/paths/複習/api_review_answers.yaml › post` — 保存一次選擇的 API、重試與別處已更改時的回應以此為準
- `domain/ood-linguaflow.puml › Website、ReviewSession、ReviewCard、ReviewOutcome、ReviewStatus、Pronunciation、SpeechSynthesizer` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T009 [紅燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：撰寫 31 條 Rule、51 個 Example 的 step definitions 與 Driver，確認因側邊選單沒有「複習」、複習頁不存在而失敗
- [X] T010 [綠燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：新增側邊選單的「複習」與到期張數，以及複習頁的正面、背面、忘記與記得、按鍵、保存失敗的重試、今天先到這裡、這次的結果與沒有卡片時的說明；發音、填寫翻譯與改成已熟練的詢問只做到本 feature 的 Example 用到的部分，讓 feature 通過
- [X] T011 [重構] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：整理複習頁的元件、狀態、`ReviewSession` 與 step，不改變行為

## Phase 6：backend/複習間隔.feature

**驗收 AC**：AC-17、AC-18、AC-19

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-008

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/review/ReviewProgress.java`

**📎 必讀**：

- `research.md › R-01、R-03` — 日期的計算與到期的判斷以此為準
- `data/複習.dbml › Table review_progress` — 資料表的欄位與約束以此為準
- `domain/ood-linguaflow.puml › ReviewProgress` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T012 [紅燈] 範疇：`specs/truth/features/backend/複習間隔.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions，確認因連續記得的次數較多時，下次複習的日子還不是規格的間隔而失敗
- [X] T013 [綠燈] 範疇：`specs/truth/features/backend/複習間隔.feature`：補齊連續記得各次數的間隔，並一律從實際複習的那天算起，讓 feature 通過
- [X] T014 [重構] 範疇：`specs/truth/features/backend/複習間隔.feature`：整理 `ReviewProgress` 的間隔規則與 step，不改變行為

## Phase 7：frontend/複習間隔.feature

**驗收 AC**：AC-17、AC-18、AC-19

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`

**📎 必讀**：

- `research.md › R-03` — 到期的判斷由後端決定以此為準
- `contracts/paths/複習/api_review.yaml › get` — 取得下一張卡片的 API 與錯誤回應以此為準
- `contracts/paths/複習/api_review_answers.yaml › post` — 保存一次選擇的 API、重試與別處已更改時的回應以此為準
- `domain/ood-linguaflow.puml › Website、ReviewStatus` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T015 [紅燈] 範疇：`specs/truth/features/frontend/複習間隔.feature`：撰寫 5 條 Rule、5 個 Example 的 step definitions，確認因複習頁沒有「今天沒有要複習的內容」的說明而失敗
- [X] T016 [綠燈] 範疇：`specs/truth/features/frontend/複習間隔.feature`：複習頁在今天沒有到期與新卡時顯示說明，其餘依後端回覆的張數與卡片顯示，讓 feature 通過
- [X] T017 [重構] 範疇：`specs/truth/features/frontend/複習間隔.feature`：整理複習頁沒有卡片時的說明與 step，不改變行為

## Phase 8：database/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T018 [紅燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T019 [綠燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T020 [重構] 範疇：`specs/truth/features/database/加入單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 9：backend/加入單字庫.feature

**驗收 AC**：AC-20、AC-21

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225201100__add_vocabulary_entries_added_on.sql`，`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`VocabularyEntry.java`、`VocabularyEntryRepository.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/AddVocabularyEntry.java`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`、`VocabularyEntryEntity.java`、`JpaVocabularyEntryRepository.java`

**📎 必讀**：

- `research.md › R-01、R-04` — 時刻的檢查與當天個數的計算以此為準
- `data/單字庫.dbml › Table vocabulary_entries` — 加入日期的欄位以此為準
- `data-migration.md › 遷移步驟` — 新增欄位的方式以此為準
- `ui/ui-contract.md › UI-04 插件：解釋面板的加入區（以「記憶中」加入後，當天加入超過 10 個時的提醒）` — 畫面會送出的請求與需要的回應以此為準
- `domain/ood-linguaflow.puml › VocabularyBook、VocabularyEntry` — 類別的職責與操作以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「辭典回覆將存的翻譯為 {翻譯}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 片語 {文字}，例句 {句子}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T021 [紅燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：撰寫 25 條 Rule、31 個 Example 的 step definitions，確認因 `POST /api/vocabulary` 的回應沒有當天加入的個數，以及句型「系統處於 {前置狀態}」、句型「辭典回覆將存的翻譯為 {翻譯}」、句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」、句型「以 {狀態} 加入 {語言} 片語 {文字}，例句 {句子}」、句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [X] T022 [綠燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：`vocabulary_entries` 新增加入的日期，`POST /api/vocabulary` 收下使用者的時刻並檢查格式，在同一個交易保存日期並回覆這種語言當天以「記憶中」加入的個數，讓 feature 通過
- [X] T023 [重構] 範疇：`specs/truth/features/backend/加入單字庫.feature`：整理加入單字庫的用例、當天個數的查詢與 step，不改變行為

## Phase 10：frontend/加入單字庫.feature

**驗收 AC**：AC-20、AC-21

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`packages/core/src/application/VocabularyCollector.ts`，`packages/core/src/application/port/VocabularyActionDisplay.ts`、`VocabularyService.ts`，`apps/extension/src/application/port/VocabularyService.ts`，`apps/extension/src/application/VocabularyActions.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`、`PluginUi.ts`

**📎 必讀**：

- `research.md › R-01、R-04` — 送出的時刻與提醒的判斷位置以此為準
- `contracts/paths/單字庫/api_vocabulary.yaml › post` — 加入單字庫的 API 與回覆的個數以此為準
- `domain/ood-linguaflow.puml › VocabularyCollector、VocabularyActionDisplay` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在另一個瀏覽器以 {狀態} 把 {文字} 加入單字庫」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T024 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：撰寫 27 條 Rule、29 個 Example 的 step definitions，確認因解釋面板沒有當天加入個數的提醒，以及句型「系統處於 {前置狀態}」、句型「在另一個瀏覽器以 {狀態} 把 {文字} 加入單字庫」、句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」的 step 尚未改寫而失敗
- [X] T025 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：插件加入單字庫時送出現在時刻，以「記憶中」加入後當天的個數超過建議時，在解釋面板顯示個數與建議，仍照常加入，讓 feature 通過
- [X] T026 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：整理 `VocabularyCollector`、解釋面板的加入區與 step，不改變行為

## Phase 11：database/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T027 [紅燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T028 [綠燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T029 [重構] 範疇：`specs/truth/features/database/管理單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 12：backend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-008

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`MemorizingProgress.java`，`apps/backend/src/main/java/linguaflow/vocabulary/domain/review/`，`apps/backend/src/main/java/linguaflow/vocabulary/application/DeleteVocabularyEntry.java`，`apps/backend/src/main/java/linguaflow/config/VocabularyConfig.java`

**📎 必讀**：

- `research.md › R-05` — 刪除項目時清除進度的做法以此為準
- `data/複習.dbml › Table review_progress` — 資料表的欄位與約束以此為準
- `ui/ui-contract.md › UI-03 網站：單字庫頁（刪除前的確認說明會一併刪除複習進度）` — 畫面會送出的請求與需要的回應以此為準
- `domain/ood-linguaflow.puml › VocabularyBook、MemorizingProgress、ReviewDeck` — 類別的職責與操作以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T030 [紅燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：撰寫 16 條 Rule、20 個 Example 的 step definitions，確認因刪除單字庫項目時還沒有經由 `MemorizingProgress` 清除複習進度，以及句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」、句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」、句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」的 step 尚未改寫而失敗
- [X] T031 [綠燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：刪除單字庫項目時在同一個交易一併清除它的複習進度，讓 feature 通過
- [X] T032 [重構] 範疇：`specs/truth/features/backend/管理單字庫.feature`：整理刪除項目的用例與 step，不改變行為

## Phase 13：frontend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`apps/website/src/ui/components/DeleteDialog.tsx`、`DeleteDialog.module.css`

**📎 必讀**：

- `contracts/paths/單字庫/api_vocabulary_{entryId}.yaml › delete` — 刪除項目的 API 與一併刪除的內容以此為準
- `domain/ood-linguaflow.puml › Website` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 片語」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T033 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：撰寫 31 條 Rule、36 個 Example 的 step definitions，確認因刪除前的確認沒有說明會一併刪除複習進度，以及句型「系統處於 {前置狀態}」、句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」、句型「以 {狀態} 另外加入 {數量} 個 {語言} 片語」的 step 尚未改寫而失敗
- [X] T034 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：刪除前的確認加上會一併刪除複習進度的說明，讓 feature 通過
- [X] T035 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：整理刪除確認的元件與 step，不改變行為

## Phase 14：backend/網站導覽.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T036 [紅燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：撰寫 1 條 Rule、3 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T037 [綠燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T038 [重構] 範疇：`specs/truth/features/backend/網站導覽.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 15：frontend/網站導覽.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`apps/website/src/ui/Layout.tsx`、`Layout.module.css`

**📎 必讀**：

- `research.md › R-08` — 側邊選單張數的位置與更新以此為準
- `contracts/paths/複習/api_review_status.yaml › get` — 取得張數的 API 與錯誤回應以此為準
- `domain/ood-linguaflow.puml › Website` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「網站顯示 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「依序點選側邊選單的下列頁面：」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「側邊選單標示目前頁為 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「只用鍵盤選擇側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「側邊選單排在內容上方，內容沒有被遮住」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T039 [紅燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：撰寫 13 條 Rule、24 個 Example 的 step definitions，確認因側邊選單的四項還沒有依序排列，以及句型「系統處於 {前置狀態}」、句型「網站顯示 {頁面}」、句型「點選側邊選單的 {頁面}」、句型「依序點選側邊選單的下列頁面：」、句型「側邊選單標示目前頁為 {頁面}」、句型「只用鍵盤選擇側邊選單的 {頁面}」、句型「側邊選單排在內容上方，內容沒有被遮住」的 step 尚未改寫而失敗
- [X] T040 [綠燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：側邊選單依序提供首頁、單字庫、複習與設定，標示目前所在的頁並能切換到該頁，讓 feature 通過
- [X] T041 [重構] 範疇：`specs/truth/features/frontend/網站導覽.feature`：整理側邊選單與 step，不改變行為

## Phase 16：frontend/卡片發音.feature

**驗收 AC**：AC-04、AC-05、AC-06

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`packages/core/src/domain/Voice.ts`、`PronunciationResult.ts`，`packages/core/src/application/Pronunciation.ts`，`packages/core/src/application/port/SpeechSynthesizer.ts`，`apps/website/src/adapter/speech/browser/BrowserSpeechSynthesizer.ts`，`apps/website/src/ui/pages/ReviewPage.tsx`、`ReviewPage.module.css`

**📎 必讀**：

- `research.md › R-06、R-07` — 語音的選擇、時限、停止與失敗的處理以此為準
- `contracts/components/schemas/ReviewCard.yaml › entry` — 要念的文字從哪裡來以此為準
- `domain/ood-linguaflow.puml › Pronunciation、Voice、SpeechSynthesizer、BrowserSpeechSynthesizer、PronunciationResult` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T042 [紅燈] 範疇：`specs/truth/features/frontend/卡片發音.feature`：撰寫 13 條 Rule、17 個 Example 的 step definitions 與 Driver，確認因卡片的發音還不會改用線上語音，也沒有不能按與失敗的說明而失敗
- [X] T043 [綠燈] 範疇：`specs/truth/features/frontend/卡片發音.feature`：`Pronunciation` 先選本機語音、沒有才用線上語音，複習頁顯示不能按與失敗的原因，再按一次從頭念，換下一張或離開時停止，讓 feature 通過
- [X] T044 [重構] 範疇：`specs/truth/features/frontend/卡片發音.feature`：整理 `Pronunciation`、`BrowserSpeechSynthesizer`、發音按鈕與 step，不改變行為

## Phase 17：frontend/卡片的翻譯與解釋.feature

**驗收 AC**：AC-07、AC-08、AC-13、AC-14

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`、`ReviewPage.module.css`，`apps/website/src/ui/components/TranslationEditor.tsx`、`EntryExplanation.tsx`，`apps/website/src/adapter/api/entryExplanation.ts`

**📎 必讀**：

- `research.md › R-07` — 查看解釋與填寫翻譯時按鍵的處理以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_translation.yaml › put` — 儲存翻譯的 API 與錯誤回應以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_dictionary.yaml › get` — 取得辭典解釋的 API 與錯誤回應以此為準
- `contracts/paths/查詢解釋/api_explanations.yaml › post` — 請 AI 解釋的 API 與錯誤回應以此為準
- `domain/ood-linguaflow.puml › Website、ExplanationView` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T045 [紅燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions，確認因卡片背面沒有查看解釋，也不能儲存翻譯而失敗
- [X] T046 [綠燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：卡片背面能填寫並儲存翻譯、查看辭典解釋與請 AI 依例句解釋，關閉後回到同一張；儲存失敗時保留輸入的內容並提供重試，讓 feature 通過
- [X] T047 [重構] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：整理卡片背面的翻譯、解釋元件與 step，不改變行為

## Phase 18：backend/改成已熟練.feature

**驗收 AC**：AC-11、AC-12

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-008

**預計修改**：`apps/backend/src/main/java/linguaflow/vocabulary/domain/VocabularyBook.java`、`MemorizingProgress.java`，`apps/backend/src/main/java/linguaflow/vocabulary/domain/review/`，`apps/backend/src/main/java/linguaflow/vocabulary/application/ChangeStatus.java`，`apps/backend/src/main/java/linguaflow/config/VocabularyConfig.java`

**📎 必讀**：

- `research.md › R-05` — 改成已熟練時清除進度的做法以此為準
- `data/複習.dbml › Table review_progress` — 資料表的欄位與約束以此為準
- `ui/ui-contract.md › UI-02 網站：複習頁（卡片的正面與背面、「忘記」與「記得」、保存失敗的重試、發音、填寫翻譯、查看解釋、改成已熟練的詢問、「今天先到這裡」與這次的結果、沒有卡片時的說明）` — 畫面會送出的請求與需要的回應以此為準
- `domain/ood-linguaflow.puml › VocabularyBook、MemorizingProgress、ReviewDeck、ReviewProgress` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T048 [紅燈] 範疇：`specs/truth/features/backend/改成已熟練.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因改成「已熟練」時還沒有清除複習進度，切回「記憶中」後仍沿用原本的進度而失敗
- [X] T049 [綠燈] 範疇：`specs/truth/features/backend/改成已熟練.feature`：切換為「已熟練」時在同一個交易清除複習進度，連續記得達到建議的次數後每次都回覆建議改成已熟練，讓 feature 通過
- [X] T050 [重構] 範疇：`specs/truth/features/backend/改成已熟練.feature`：整理切換狀態的用例、建議改成已熟練的規則與 step，不改變行為

## Phase 19：frontend/改成已熟練.feature

**驗收 AC**：AC-11、AC-12

**NFR 約束**：NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`、`ReviewPage.module.css`

**📎 必讀**：

- `contracts/paths/複習/api_review_answers.yaml › post` — 保存一次選擇的 API、重試與別處已更改時的回應以此為準
- `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml › put` — 改變狀態的 API 與錯誤回應以此為準
- `domain/ood-linguaflow.puml › Website、ReviewOutcome` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-005、NFR-007、NFR-008、NFR-009` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T051 [紅燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：撰寫 8 條 Rule、10 個 Example 的 step definitions，確認因詢問改成已熟練時還不能改變狀態，也沒有失敗與重試的說明而失敗
- [X] T052 [綠燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：詢問時選擇改成已熟練就更新單字庫的狀態並換下一張，失敗時說明原因並提供重試，選擇繼續複習或直接離開時維持「記憶中」，讓 feature 通過
- [X] T053 [重構] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：整理改成已熟練的詢問與 step，不改變行為

## Phase 20：database/匯入介面翻譯.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T054 [紅燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：撰寫 3 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T055 [綠燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T056 [重構] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 21：backend/匯入介面翻譯.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T057 [紅燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：撰寫 13 條 Rule、18 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T058 [綠燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T059 [重構] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 22：frontend/匯入介面翻譯.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T060 [紅燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T061 [綠燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T062 [重構] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 23：backend/匯入辭典.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T063 [紅燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」的 step 尚未改寫而失敗
- [X] T064 [綠燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T065 [重構] 範疇：`specs/truth/features/backend/匯入辭典.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 24：frontend/匯入辭典.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T066 [紅燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T067 [綠燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T068 [重構] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 25：frontend/合併下一句.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T069 [紅燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：撰寫 10 條 Rule、22 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T070 [綠燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T071 [重構] 範疇：`specs/truth/features/frontend/合併下一句.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 26：database/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T072 [紅燈] 範疇：`specs/truth/features/database/學習時間.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T073 [綠燈] 範疇：`specs/truth/features/database/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T074 [重構] 範疇：`specs/truth/features/database/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 27：backend/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T075 [紅燈] 範疇：`specs/truth/features/backend/學習時間.feature`：撰寫 9 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T076 [綠燈] 範疇：`specs/truth/features/backend/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T077 [重構] 範疇：`specs/truth/features/backend/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 28：frontend/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T078 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：撰寫 14 條 Rule、17 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「點選側邊選單的 {頁面}」的 step 尚未改寫而失敗
- [X] T079 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T080 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 29：frontend/快速切換.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T081 [紅燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：撰寫 44 條 Rule、62 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T082 [綠燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T083 [重構] 範疇：`specs/truth/features/frontend/快速切換.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 30：frontend/插件介面語言.feature

**驗收 AC**：無

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T084 [紅燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：撰寫 10 條 Rule、14 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T085 [綠燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T086 [重構] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 31：backend/整體品質要求.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/modules/服務/AccessDriver.java`（只改測試）

**📎 必讀**：

- `research.md › R-03` — 複習的資料由後端提供以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「從其他裝置連線讀取 {資料}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T087 [紅燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「從其他裝置連線讀取 {資料}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [X] T088 [綠燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T089 [重構] 範疇：`specs/truth/features/backend/整體品質要求.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 32：backend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T090 [紅燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：撰寫 8 條 Rule、11 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T091 [綠燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T092 [重構] 範疇：`specs/truth/features/backend/查詢解釋.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 33：frontend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T093 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：撰寫 46 條 Rule、57 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T094 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T095 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 34：frontend/滑鼠暫停.feature

**驗收 AC**：無

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T096 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：撰寫 8 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T097 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T098 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 35：backend/網站介面語言.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T099 [紅燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T100 [綠燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T101 [重構] 範疇：`specs/truth/features/backend/網站介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 36：frontend/網站介面語言.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「網站顯示 {頁面}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T102 [紅燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：撰寫 12 條 Rule、13 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「點選側邊選單的 {頁面}」、句型「網站顯示 {頁面}」的 step 尚未改寫而失敗
- [X] T103 [綠燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T104 [重構] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 37：frontend/聽力干擾.feature

**驗收 AC**：無

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T105 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：撰寫 55 條 Rule、78 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T106 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T107 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 38：frontend/背景噪音.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T108 [紅燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：撰寫 35 條 Rule、54 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T109 [綠燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T110 [重構] 範疇：`specs/truth/features/frontend/背景噪音.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 39：backend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T111 [紅燈] 範疇：`specs/truth/features/backend/設定.feature`：撰寫 12 條 Rule、13 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」、句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」的 step 尚未改寫而失敗
- [X] T112 [綠燈] 範疇：`specs/truth/features/backend/設定.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T113 [重構] 範疇：`specs/truth/features/backend/設定.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 40：frontend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「網站顯示 {頁面}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T114 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature`：撰寫 20 條 Rule、27 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「網站顯示 {頁面}」的 step 尚未改寫而失敗
- [X] T115 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T116 [重構] 範疇：`specs/truth/features/frontend/設定.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 41：backend/詞彙量.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T117 [紅燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T118 [綠燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T119 [重構] 範疇：`specs/truth/features/backend/詞彙量.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 42：frontend/詞彙量.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T120 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T121 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T122 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 43：frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T123 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：撰寫 49 條 Rule、67 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T124 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T125 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 44：database/跟讀句數.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T126 [紅燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T127 [綠燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T128 [重構] 範疇：`specs/truth/features/database/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 45：backend/跟讀句數.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T129 [紅燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：撰寫 6 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T130 [綠燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T131 [重構] 範疇：`specs/truth/features/backend/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 46：frontend/跟讀句數.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T132 [紅燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「點選側邊選單的 {頁面}」的 step 尚未改寫而失敗
- [X] T133 [綠燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T134 [重構] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 47：frontend/跟讀錄音.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T135 [紅燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：撰寫 33 條 Rule、42 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T136 [綠燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T137 [重構] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 48：backend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-008

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T138 [紅燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T139 [綠燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T140 [重構] 範疇：`specs/truth/features/backend/雙語字幕.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 49：frontend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-005、NFR-007、NFR-008

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-005、NFR-007、NFR-008` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T141 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：撰寫 24 條 Rule、35 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T142 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T143 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 50：移除

這個 plan 沒有要移除的內容。

## Phase 51：技術項

**不另列任務**：

- 側邊選單句型只寫首頁、單字庫、設定三個連結與三個頁面，並以整個連結的文字比對頁名：dsl-refine 已把句型改為四項並以頁名比對，step 由 `frontend/翻卡複習.feature` 與 `frontend/網站導覽.feature` 的 Phase 改寫
- 每次送出選擇都重新取得時刻，沒有分開按下當時與送出當下兩個時刻：technical-research 已改寫 R-01，domain-design 已讓主圖的 `ReviewDeck.answer` 收下現在時刻，由 `backend/翻卡複習.feature` 與 `frontend/翻卡複習.feature` 的綠燈依改寫後的內容實作
- 主圖的 `Website` 同時有多語系與複習的操作，兩邊的操作不同、互不影響：domain-design 核對後沒有要改的地方，也沒有程式要因此修改

- [X] T144 修改 `tests/e2e/drivers/shared/SystemStateDriver.ts`：`已有單字` 起點建立單字庫後停在空白頁，不開啟影片、不播放，和句型的寫法一致，讓停在複習 10 分鐘時不會計入看影片的時間；前面的紅燈已一併改寫時，確認內容一致即可。以 `已有單字` 為起點的前端 feature 全部重新執行並通過
  - 📎 必讀：`技術項.md › 已有單字 起點的測試程式會開啟影片並播放` — 要修正的測試程式以此為準
  - 📎 必讀：`features/frontend/dsl.md › 系統處於 {前置狀態}` — 起點建立後停在哪裡以此為準

## Phase 52：NFR 重構

**不另列任務**：

- NFR-002：保存一次選擇、改成已熟練與刪除項目各以一個交易完成，由後端各 Phase 的綠燈實作；重試只計入一次與重新開啟後維持不變由 `翻卡複習.feature` 驗證
- NFR-004：複習進度只存在本機資料庫、只由本機服務提供，沒有任何送往外部服務的程式；其他裝置不能存取由 `backend/整體品質要求.feature` 驗證
- NFR-005：各狀態的畫面由 implement 的原型檢查驗證，原型沒有獎章、連續天數或催促複習的內容
- NFR-008：日期、等待時間與語音由測試的固定時鐘、請求的時刻與假的發音指定，最後由 Verify 執行全部驗收
- NFR-009：只有按下發音才呼叫語音、只傳送文字與語言，由 `frontend/卡片發音.feature` 的綠燈實作，並由同一份 feature 的本機語音優先、沒有按下就不念與線上語音只收到文字與語言三條 Rule 驗證

- [X] T145 建立 `tests/e2e/perf/review.spec.ts`：在複習頁各量測 20 次翻面與保存選擇後換到下一張的時間，以及以假的本機語音量測按下發音到呼叫 `speak()` 的時間，對照 SC-001（95% 以上翻面在 200 毫秒內、換下一張在 1 秒內）與 SC-002（95% 以上在 1 秒內開始）；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts review.spec.ts` 執行，不符時失敗並修正產品程式，把結果寫進 `tests/e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-001、NFR-003、SC-001、SC-002` — 時限與比例以此為準
  - 📎 必讀：`research.md › R-09` — 量測的工具與假的語音的用法以此為準
- [X] T146 修改 `tests/e2e/perf/interfaceLayout.spec.ts`：檢查的網站畫面加入複習頁的正面、背面、查看解釋、保存失敗、改成已熟練的詢問、這次的結果與沒有卡片的說明，插件的畫面加入解釋面板當天加入較多的提醒；5 種內建語言的文字都完整顯示、沒有被切掉或蓋住其他內容，不符時修正版面；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts interfaceLayout.spec.ts` 執行
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 新增的介面文字依介面語言顯示的範圍以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02 網站：複習頁（卡片的正面與背面、「忘記」與「記得」、保存失敗的重試、發音、填寫翻譯、查看解釋、改成已熟練的詢問、「今天先到這裡」與這次的結果、沒有卡片時的說明）` — 複習頁的狀態以此為準
  - 📎 必讀：`spec.md › NFR-007` — 內容與操作不被遮住的要求以此為準
- [X] T147 建立 `tests/e2e/perf/reviewNarrow.spec.ts`：網站寬 720 與 390 像素時，逐一開啟首頁、單字庫、設定與複習頁的正面、背面、填寫翻譯、查看解釋、保存失敗、改成已熟練的詢問、這次的結果與沒有卡片的說明，檢查側邊選單的四項與每個按鈕都在可見範圍內、能按且沒有被遮住，不符時失敗並指出寬度、畫面與元素；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts reviewNarrow.spec.ts` 執行，修正找到的版面問題
  - 📎 必讀：`spec.md › NFR-007` — 窄視窗必須仍可使用的範圍以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-01 網站：導覽（側邊選單的四項、「複習」旁今天到期的張數、窄視窗的選單）` — 窄視窗的選單以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02 網站：複習頁（卡片的正面與背面、「忘記」與「記得」、保存失敗的重試、發音、填寫翻譯、查看解釋、改成已熟練的詢問、「今天先到這裡」與這次的結果、沒有卡片時的說明）` — 複習頁的狀態與操作以此為準

## Phase 53：Polish

- [X] T148 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `packages/core`、`apps/extension`、`apps/website` 與 `tests/e2e` 的程式碼問題
- [X] T149 執行 `npm run build -w apps/website`、`npm run build -w extension`、`npm run build:test -w extension` 與 `apps/backend` 的 `mvn -q -DskipTests package`，修正建置錯誤
- [X] T150 在 `apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java` 加上 `vocabulary` 的 `domain/`、`application/` 不得引用 `vocabulary/domain/review/` 與 `vocabulary/application/review/` 的檢查（`review/` 自己除外），執行 `apps/backend` 的 `mvn -q test -Dtest=LayerRulesTest` 與根目錄的 `npm run arch`，修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 54：Verify

- [X] T151 [驗證] 執行所有端點的完整測試並與上次結果比對
