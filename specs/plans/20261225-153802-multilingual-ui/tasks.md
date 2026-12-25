---

description: "LinguaFlow 多語系介面的實作任務清單"
---

# 任務：LinguaFlow 多語系介面

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

- [X] T001 修改 `packages/core/package.json`：dependencies 加入 `intl-messageformat@^13.0.0`，在根目錄以 `npm install` 更新 `package-lock.json`；`THIRD_PARTY_LICENSES.md` 加上它的授權
  - 📎 必讀：`techstack.md › 套件安裝清單 › packages/core` — 套件與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`research.md › R-01` — 選用的理由與授權要記下的套件以此為準
- [X] T002 修改 `apps/backend/pom.xml`：compile 加入 `com.ibm.icu:icu4j@79.1`；`THIRD_PARTY_LICENSES.md` 加上它的授權
  - 📎 必讀：`techstack.md › 套件安裝清單 › apps/backend` — 套件與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`research.md › R-01` — 選用的理由與授權要記下的套件以此為準

## Phase 2：Foundational

前端既有的架構測試（`eslint.config.js`，以 `npm run arch` 執行）以 `domain/`、`application/` 目錄為單位檢查，已涵蓋 `packages/core/src/` 與兩端 `adapter/` 新增的檔案，不另列前端架構測試的任務。

- [X] T003 建立前後端共用的資料檔：把 `ui/translations/` 的 5 份翻譯檔原樣放到 `packages/core/shared/translations/`，把 `apps/website/src/ui/languages.ts` 的 39 種母語依原本的順序寫成 `packages/core/shared/native-languages.json`；`apps/backend/pom.xml` 把 `packages/core/shared/` 納入 jar 的資源，`packages/core/package.json` 的 `exports` 讓插件與網站取得繁體中文翻譯檔與語言清單
  - NFR 約束：NFR-010
  - 📎 必讀：`research.md › R-02` — 翻譯檔的格式、位置與打包範圍以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 代號、變動內容與內建翻譯檔的內容以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 共用資料檔的位置以此為準
  - 📎 必讀：`spec.md › NFR-010` — 備用文字與翻譯出自同一份內容的要求以此為準
- [X] T004 修改 `apps/backend/Dockerfile`：建置後端時帶入 `packages/core/shared/`，執行階段在放入 jar 與網站之後寫下版本識別；jar 與網站的內容沒有改變時識別維持相同
  - 📎 必讀：`research.md › R-04` — 版本識別何時改變、何時維持以此為準
  - 📎 必讀：`techstack.md › 部署 › 後端與網站的 image` — image 的建置階段以此為準
- [X] T005 修改 `apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`：上下文清單加入 `interfacetext`，並檢查所有 `domain` 不引用 `com.ibm.icu`；以 `mvn -q test -Dtest=LayerRulesTest` 確認通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — `interfacetext` 上下文的分層與依賴方向以此為準
- [X] T006 建立匯入測試用的翻譯檔 `tests/test-data/interface-translations/`：`fr.json`、`fr-missing-vocabulary.json`、`ja-malformed.json`、`ja-missing-language-name.json`、`en-missing-vocabulary.json`、`fr-unused-text.json`、`ja-edited.json`、`ms.json`、`ar.json`、`he.json`；`fr.json` 是完整的法文翻譯，其他檔案由完整的翻譯檔只改該案例需要的一處
  - NFR 約束：NFR-011
  - 📎 必讀：`research.md › R-07` — 測試翻譯檔的位置與兩端共用的做法以此為準
  - 📎 必讀：`features/backend/匯入介面翻譯.feature › 預設值` — 每份檔案和完整翻譯檔的差別以此為準
  - 📎 必讀：`features/backend/dsl.md › 匯入 {語言} 的介面翻譯檔` — 檔名與內容以此為準
  - 📎 必讀：`spec.md › NFR-011` — 測試不連線外部服務並可重複執行的要求以此為準

## Phase 3：backend/網站介面語言.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-04、AC-05、AC-06

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-009、NFR-011

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`，`apps/backend/src/main/java/linguaflow/shared/domain/Language.java`，`apps/backend/src/main/java/linguaflow/interfacetext/domain/`，`apps/backend/src/main/java/linguaflow/interfacetext/application/`，`apps/backend/src/main/java/linguaflow/interfacetext/adapter/web/`、`persistence/`、`icu/`、`translationimport/`，`apps/backend/src/main/resources/application.yml`

**📎 必讀**：

- `research.md › R-01、R-02、R-03、R-04` — 文字格式、分層回覆與啟動時更新內建翻譯的做法以此為準
- `data/介面文字.dbml › Table interface_texts、Table builtin_translation_release` — 資料表與欄位以此為準
- `data-migration.md › 遷移步驟` — 遷移的內容與既有資料不受影響以此為準
- `domain/ood-linguaflow.puml › InterfaceText、InterfaceTexts、InterfaceTranslation、InterfaceTranslationBook` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-009、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T007 [紅燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions與 Driver，確認因`GET /api/interface-texts` 回 404而失敗
- [X] T008 [綠燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：建立介面翻譯的兩張資料表（檢查約束留給 `database/匯入介面翻譯.feature`），啟動時更新 5 種內建翻譯，並實作依母語決定介面語言、分層補字的 `GET /api/interface-texts`，讓 feature 通過
- [X] T009 [重構] 範疇：`specs/truth/features/backend/網站介面語言.feature`：整理介面文字的領域類別、repository 與 step，不改變行為

## Phase 4：frontend/網站介面語言.feature

**驗收 AC**：AC-01、AC-02、AC-06

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`packages/core/src/domain/Language.ts`、`InterfaceText.ts`、`InterfaceTexts.ts`，`packages/core/src/application/InterfaceTextKeeper.ts`，`packages/core/src/application/port/`，`packages/core/src/index.ts`，`apps/website/src/main.tsx`，`apps/website/src/adapter/api/`，`apps/website/src/adapter/storage/`，`apps/website/src/ui/`

**📎 必讀**：

- `research.md › R-01、R-02、R-03、R-05、R-06` — 套用、取得、切換、語言名稱、日期、字型與錯誤說明的做法以此為準
- `contracts/paths/介面文字/api_interface-texts.yaml › get` — 畫面取得介面文字的 API、分層回應與錯誤代碼以此為準
- `contracts/paths/設定/api_settings_native-language.yaml › put` — 儲存母語的 API 與被拒絕時的回應以此為準
- `domain/ood-linguaflow.puml › InterfaceText、InterfaceTexts、InterfaceTextKeeper、InterfaceTextSource、Website` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T010 [紅燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：撰寫 12 條 Rule、13 個 Example 的 step definitions與頁面 Driver，確認因網站沒有取得介面文字、母語改為日文後仍是繁體中文而失敗
- [X] T011 [綠燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：在 `packages/core/` 實作介面文字的套用與保留，網站取得介面文字後才繪製、儲存母語後整批換上，所有頁面的文字、日期、語言名稱與錯誤說明改以代號取得，讓 feature 通過
- [X] T012 [重構] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：整理網站各頁取用介面文字的方式與 step，不改變行為

## Phase 5：frontend/插件介面語言.feature

**驗收 AC**：AC-03、AC-04、AC-05

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/adapter/messaging/backgroundSync.ts`，`apps/extension/src/adapter/storage/`，`apps/extension/src/application/syncSettings.ts`，`apps/extension/src/entrypoints/content/index.tsx`，`apps/extension/src/ui/`

**📎 必讀**：

- `research.md › R-01、R-03、R-05、R-06` — 插件同步、保留、套用時機與標示語言的做法以此為準
- `contracts/paths/介面文字/api_interface-texts.yaml › get` — 畫面取得介面文字的 API、分層回應與錯誤代碼以此為準
- `domain/ood-linguaflow.puml › InterfaceTexts、InterfaceTextKeeper、InterfaceTextSource、PluginUi` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T013 [紅燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：撰寫 10 條 Rule、14 個 Example 的 step definitions與插件 Driver，確認因重新整理影片頁後插件設定仍是繁體中文而失敗
- [X] T014 [綠燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：背景服務在既有的同步中多取得介面文字並保留，內容腳本只在重新整理、換影片與重新打開開關時換上，插件所有文字改以代號取得，字幕不等介面文字，讓 feature 通過
- [X] T015 [重構] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：整理插件同步與取用介面文字的方式與 step，不改變行為

## Phase 6：database/匯入介面翻譯.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`

**📎 必讀**：

- `data-migration.md › 遷移步驟` — 約束的名稱與條件以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準

- [X] T016 [紅燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：撰寫 3 條 Rule、4 個 Example 的 step definitions與資料表 Driver，確認因`ck_interface_texts_content` 與 `ck_builtin_translation_release_single_row` 尚未建立而失敗
- [X] T017 [綠燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：在介面翻譯的遷移加上兩個檢查約束，讓 feature 通過
- [X] T018 [重構] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：整理遷移檔與約束判定的 step，不改變行為

## Phase 7：backend/匯入介面翻譯.feature

**驗收 AC**：AC-06、AC-07、AC-08

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-009、NFR-011

**預計修改**：`apps/backend/src/main/java/linguaflow/LinguaFlowApplication.java`，`apps/backend/src/main/java/linguaflow/interfacetext/domain/`，`apps/backend/src/main/java/linguaflow/interfacetext/application/`，`apps/backend/src/main/java/linguaflow/interfacetext/adapter/icu/`、`persistence/`、`translationimport/`

**📎 必讀**：

- `research.md › R-01、R-04` — 檢查的項目與先後、交易與鎖的做法以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界` — 整份取代與更新內建翻譯的交易範圍以此為準
- `domain/ood-linguaflow.puml › TranslationFile、TranslationImportResult、InterfaceTranslationBook` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-009、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T019 [紅燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：撰寫 13 條 Rule、18 個 Example 的 step definitions與匯入指令 Driver，確認因後端不認得 `--import-translation`，沒有匯入翻譯檔而失敗
- [X] T020 [綠燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：實作 `--import-translation` 的一次性命令：全部檢查後才在一筆交易整份取代，列出缺少與略過的文字，匯入前先更新內建翻譯，讓 feature 通過
- [X] T021 [重構] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：整理翻譯檔的檢查、匯入結果的輸出與 step，不改變行為

## Phase 8：frontend/匯入介面翻譯.feature

**驗收 AC**：AC-06、AC-07、AC-08

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/main.tsx`，`apps/extension/src/adapter/messaging/backgroundSync.ts`，`tests/e2e/support/`（匯入介面翻譯的指令）

**📎 必讀**：

- `research.md › R-03、R-07` — 補字的顯示與測試中執行匯入指令的方式以此為準
- `contracts/paths/介面文字/api_interface-texts.yaml › get` — 畫面取得介面文字的 API、分層回應與錯誤代碼以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T022 [紅燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions與匯入指令的 Driver，確認因句型「匯入 {語言} 的介面翻譯檔」的 step 尚未撰寫而失敗
- [X] T023 [綠燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：確認匯入後重新整理的網站與插件顯示新的翻譯、缺少的文字以英文補上，不符時修正兩端，讓 feature 通過
- [X] T024 [重構] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：整理匯入指令的執行與 step，不改變行為

## Phase 9：database/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T025 [紅燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」 的 step 尚未改寫而失敗
- [X] T026 [綠燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：確認改寫後的 step 通過，既有行為不變，讓 feature 通過
- [X] T027 [重構] 範疇：`specs/truth/features/database/加入單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 10：frontend/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/components/VocabularyRow.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T028 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」`：撰寫 6 條 Rule、6 個 Example 的 step definitions，確認因句型「單字庫列出下列項目：」 的 step 尚未改寫而失敗
- [X] T029 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T030 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」`：整理改寫的 step 與 Driver，不改變行為

## Phase 11：database/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T031 [紅燈] 範疇：`specs/truth/features/database/學習時間.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」 的 step 尚未改寫而失敗
- [X] T032 [綠燈] 範疇：`specs/truth/features/database/學習時間.feature`：確認改寫後的 step 通過，既有行為不變，讓 feature 通過
- [X] T033 [重構] 範疇：`specs/truth/features/database/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 12：frontend/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/pages/SettingsPage.tsx`、`apps/website/src/ui/Layout.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T034 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「總學習時數必須只計入當前學習語言」`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「在網站選擇當前學習語言 {語言}」、句型「點選側邊選單的 {頁面}」 的 step 尚未改寫而失敗
- [X] T035 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「總學習時數必須只計入當前學習語言」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T036 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「總學習時數必須只計入當前學習語言」`：整理改寫的 step 與 Driver，不改變行為

## Phase 13：backend/整體品質要求.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-009、NFR-011

**預計修改**：`apps/backend/src/main/java/linguaflow/interfacetext/adapter/web/InterfaceTextController.java`

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「從其他裝置連線讀取 {資料}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-009、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T037 [紅燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「從其他裝置連線讀取 {資料}」 的 step 尚未改寫而失敗
- [X] T038 [綠燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：確認介面文字的 API 也只接受本機的連線，讓 feature 通過
- [X] T039 [重構] 範疇：`specs/truth/features/backend/整體品質要求.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 14：frontend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/extension/src/ui/ExplanationPanel.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T040 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因翻譯的標示仍是繁體中文，且句型「在網站把母語改為 {語言}」 的 step 尚未改寫而失敗
- [X] T041 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」`：機器翻譯的標示以介面語言顯示，讓這些 Rule 通過
- [X] T042 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」`：整理改寫的 step 與 Driver，不改變行為

## Phase 15：database/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T043 [紅燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」 的 step 尚未改寫而失敗
- [X] T044 [綠燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：確認改寫後的 step 通過，既有行為不變，讓 feature 通過
- [X] T045 [重構] 範疇：`specs/truth/features/database/管理單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 16：frontend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/components/VocabularyRow.tsx`、`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T046 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：撰寫 11 條 Rule、12 個 Example 的 step definitions，確認因句型「單字庫列出下列項目：」、句型「在網站選擇當前學習語言 {語言}」、句型「在網站把母語改為 {語言}」 的 step 尚未改寫而失敗
- [X] T047 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T048 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：整理改寫的 step 與 Driver，不改變行為

## Phase 17：frontend/網站導覽.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/Layout.tsx`、`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「網站顯示 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T049 [紅燈] 範疇：`specs/truth/features/frontend/網站導覽.feature ＞ Rule「打開網站時必須顯示首頁」、Rule「側邊選單必須標示目前所在的頁」、Rule「首頁的頁首必須顯示當前學習語言」、Rule「首頁必須以卡片顯示當前學習語言的學習時間與詞彙量」、Rule「點選側邊選單時必須切換到該頁」、Rule「網站中不存在的網址必須顯示首頁」、Rule「側邊選單必須能只用鍵盤操作」、Rule「視窗較窄時，側邊選單必須排在內容上方且不遮住內容」`：撰寫 8 條 Rule、17 個 Example 的 step definitions，確認因句型「網站顯示 {頁面}」、句型「點選側邊選單的 {頁面}」、句型「在網站選擇當前學習語言 {語言}」 的 step 尚未改寫而失敗
- [X] T050 [綠燈] 範疇：`specs/truth/features/frontend/網站導覽.feature ＞ Rule「打開網站時必須顯示首頁」、Rule「側邊選單必須標示目前所在的頁」、Rule「首頁的頁首必須顯示當前學習語言」、Rule「首頁必須以卡片顯示當前學習語言的學習時間與詞彙量」、Rule「點選側邊選單時必須切換到該頁」、Rule「網站中不存在的網址必須顯示首頁」、Rule「側邊選單必須能只用鍵盤操作」、Rule「視窗較窄時，側邊選單必須排在內容上方且不遮住內容」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T051 [重構] 範疇：`specs/truth/features/frontend/網站導覽.feature ＞ Rule「打開網站時必須顯示首頁」、Rule「側邊選單必須標示目前所在的頁」、Rule「首頁的頁首必須顯示當前學習語言」、Rule「首頁必須以卡片顯示當前學習語言的學習時間與詞彙量」、Rule「點選側邊選單時必須切換到該頁」、Rule「網站中不存在的網址必須顯示首頁」、Rule「側邊選單必須能只用鍵盤操作」、Rule「視窗較窄時，側邊選單必須排在內容上方且不遮住內容」`：整理改寫的 step 與 Driver，不改變行為

## Phase 18：frontend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/Layout.tsx`、`apps/website/src/ui/pages/SettingsPage.tsx`、`apps/website/src/ui/components/VocabularyRow.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「網站顯示 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「設定頁不能把當前學習語言改回沒有學習語言」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「單字庫列出下列項目：」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T052 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「選擇當前學習語言後，不能改回沒有學習語言」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」、Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」、Rule「音軌與字幕都是當前學習語言時，跟讀必須可以開啟」`：撰寫 11 條 Rule、15 個 Example 的 step definitions，確認因句型「網站顯示 {頁面}」、句型「在網站把母語改為 {語言}」、句型「在網站選擇當前學習語言 {語言}」、句型「設定頁不能把當前學習語言改回沒有學習語言」、句型「單字庫列出下列項目：」 的 step 尚未改寫而失敗
- [X] T053 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「選擇當前學習語言後，不能改回沒有學習語言」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」、Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」、Rule「音軌與字幕都是當前學習語言時，跟讀必須可以開啟」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T054 [重構] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「選擇當前學習語言後，不能改回沒有學習語言」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」、Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」、Rule「音軌與字幕都是當前學習語言時，跟讀必須可以開啟」`：整理改寫的 step 與 Driver，不改變行為

## Phase 19：frontend/詞彙量.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T055 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature ＞ Rule「詞彙量必須只顯示當前學習語言」、Rule「切換回原本的學習語言後，詞彙量必須計入該語言保留的單字」`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「在網站選擇當前學習語言 {語言}」 的 step 尚未改寫而失敗
- [X] T056 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature ＞ Rule「詞彙量必須只顯示當前學習語言」、Rule「切換回原本的學習語言後，詞彙量必須計入該語言保留的單字」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T057 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature ＞ Rule「詞彙量必須只顯示當前學習語言」、Rule「切換回原本的學習語言後，詞彙量必須計入該語言保留的單字」`：整理改寫的 step 與 Driver，不改變行為

## Phase 20：database/跟讀句數.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261225190847__create_interface_texts.sql`

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T058 [紅燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」 的 step 尚未改寫而失敗
- [X] T059 [綠燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：確認改寫後的 step 通過，既有行為不變，讓 feature 通過
- [X] T060 [重構] 範疇：`specs/truth/features/database/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 21：frontend/跟讀句數.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/Layout.tsx`、`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點選側邊選單的 {頁面}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T061 [紅燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature ＞ Rule「跟讀句數與總跟讀句數必須只計入當前學習語言」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「點選側邊選單的 {頁面}」、句型「在網站選擇當前學習語言 {語言}」 的 step 尚未改寫而失敗
- [X] T062 [綠燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature ＞ Rule「跟讀句數與總跟讀句數必須只計入當前學習語言」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T063 [重構] 範疇：`specs/truth/features/frontend/跟讀句數.feature ＞ Rule「跟讀句數與總跟讀句數必須只計入當前學習語言」`：整理改寫的 step 與 Driver，不改變行為

## Phase 22：frontend/跟讀錄音.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站選擇當前學習語言 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T064 [紅燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「寫法不同但意思相同的字不能標為沒辨識到」、Rule「日文讀音相同的字不能標為沒辨識到」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按」、Rule「辨識服務不支援當前學習語言時，必須說明只能自己核對」`：撰寫 5 條 Rule、8 個 Example 的 step definitions，確認因句型「在網站選擇當前學習語言 {語言}」 的 step 尚未改寫而失敗
- [X] T065 [綠燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「寫法不同但意思相同的字不能標為沒辨識到」、Rule「日文讀音相同的字不能標為沒辨識到」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按」、Rule「辨識服務不支援當前學習語言時，必須說明只能自己核對」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T066 [重構] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「寫法不同但意思相同的字不能標為沒辨識到」、Rule「日文讀音相同的字不能標為沒辨識到」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按」、Rule「辨識服務不支援當前學習語言時，必須說明只能自己核對」`：整理改寫的 step 與 Driver，不改變行為

## Phase 23：frontend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011

**預計修改**：`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-003、NFR-004、NFR-005、NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T067 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「在網站把母語改為 {語言}」 的 step 尚未改寫而失敗
- [X] T068 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」`：確認改寫後的 step 通過，既有行為不變，讓這些 Rule 通過
- [X] T069 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」`：整理改寫的 step 與 Driver，不改變行為

## Phase 24：重跑

- [X] T070 [重跑] 範疇：`specs/truth/features/backend/學習時間.feature ＞ Rule「學習時間必須只加總當前學習語言的時間」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「總學習時數必須只計入當前學習語言」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T071 [重跑] 範疇：`specs/truth/features/backend/查詢解釋.feature ＞ Rule「查詢有詞形變化的單字時，必須回傳原形與原形的辭典解釋」、Rule「查詢沒有辭典的語言時，必須回覆沒有可用的辭典」、Rule「母語沒有可用的辭典時，查詢辭典必須回覆沒有可用的辭典」`：參數「{語言}」只改說明；句型「在網站把母語改為 {語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改了哪些說明以此為準
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T072 [重跑] 範疇：`specs/truth/features/backend/管理單字庫.feature ＞ Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」`：參數「{語言}」只改說明；句型「在網站把母語改為 {語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改了哪些說明以此為準
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T073 [重跑] 範疇：`specs/truth/features/backend/設定.feature ＞ Rule「學習語言不能與母語相同」、Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「切換當前學習語言後，插件取得的單字庫必須只有新的學習語言的單字」、Rule「切換回原本的學習語言後，插件取得的單字庫必須恢復該語言保留的單字」`：句型「在網站把母語改為 {語言}」只改說明；參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改了哪些說明以此為準
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T074 [重跑] 範疇：`specs/truth/features/backend/詞彙量.feature ＞ Rule「詞彙量必須只顯示當前學習語言」、Rule「切換回原本的學習語言後，詞彙量必須計入該語言保留的單字」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T075 [重跑] 範疇：`specs/truth/features/backend/跟讀句數.feature ＞ Rule「跟讀句數與總跟讀句數必須只計入當前學習語言」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T076 [重跑] 範疇：`specs/truth/features/backend/雙語字幕.feature`：句型「在網站把母語改為 {語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「在網站把母語改為 {語言}」` — 改了哪些說明以此為準
- [X] T077 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「服務無法連線時，打開開關必須提示服務未啟動」`：句型「畫面提示 {提示}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「畫面提示 {提示}」` — 改了哪些說明以此為準
- [X] T078 [重跑] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T079 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「點選日文動詞時，選取的內容必須包含它的詞尾變化」、Rule「點選有詞形變化的單字時，解釋面板必須顯示原形與原形的辭典解釋」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T080 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「音軌或字幕不是當前學習語言時，跟讀不能開啟」、Rule「跟讀不能使用時，必須說明不成立的條件」、Rule「同時有好幾個條件不成立時，「跟讀」只能說明條件順序中最前面的一個」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T081 [重跑] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「對答案之前不能顯示原文與翻譯」、Rule「跟讀暫停作用時，提示、按鈕與結果必須消失」、Rule「跟讀暫停作用時，必須說明原因」、Rule「影片因跟讀停下時跟讀暫停作用，影片必須停在原處」、Rule「跟讀暫停作用時，跟讀必須維持開啟且可以關閉」、Rule「跟讀的條件恢復後，必須從停下的那一句的開頭重播」、Rule「跟讀的條件恢復後重播完這一句時，必須回到剛停下時的樣子」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」`：參數「{語言}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準
- [X] T082 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「YouTube 字幕未打開時，必須提示開啟字幕」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「超過兩行的句子必須切成多條依序顯示」`：參數「{語言}」只改說明；句型「畫面提示 {提示}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「畫面提示 {提示}」` — 改了哪些說明以此為準
  - 📎 必讀：`truth-changes.md › features/用語表.md ＞ 參數合法值 {語言}` — 改了哪些說明以此為準

## Phase 25：移除

這個 plan 沒有要移除的內容。

## Phase 26：技術項

**不另列任務**：

- 「設定頁不能把當前學習語言改回沒有學習語言」以選單選中的文字和 `web-learning-current` 的文字比對，選單改用各語言自己的名稱後兩者不再相同，要改以語言標籤比對：dsl-refine 已把句型改為以語言標籤比對，step 由 `frontend/設定.feature` 的 Phase 改寫
- 「在網站把母語改為 {語言}」與「在網站選擇當前學習語言 {語言}」沒有寫選單以什麼選到語言，選單改用各語言自己的名稱後不能再以繁體中文名稱選取，要寫明以語言標籤選取：dsl-refine 已在兩個句型寫明以語言標籤選取，step 由用到它們的前端 Phase 改寫
- 匯入檢查寫「變動內容的名稱或種類和繁體中文不同」就拒絕，但同一段的數量在繁體中文是 `{count}`、在英文是 `plural`：technical-research 已改寫 R-04 的檢查，由 `backend/匯入介面翻譯.feature` 的綠燈依改寫後的內容實作

## Phase 27：NFR 重構

**不另列任務**：

- NFR-001：已是各前端 Phase 的 NFR 約束，介面文字無法取得與服務無法連線時的字幕由 `frontend/插件介面語言.feature` 驗證
- NFR-002：匯入以一筆交易整份取代由 `backend/匯入介面翻譯.feature` 的綠燈實作，失敗後內容不變由同一份 feature 驗證
- NFR-003：換好介面的時限由「在網站把母語改為 {語言}」的 step 保存並判定，字幕不延後由 `frontend/插件介面語言.feature` 驗證
- NFR-004：先取得再繪製與整批換上已是兩份介面語言 feature 的 NFR 約束，由重新整理的 Rule 驗證
- NFR-010：備用文字與翻譯由 Phase 2 放在同一個檔案，沒有第二份內容
- NFR-011：測試環境不連線外部服務，最後由 Verify 執行全部驗收；重複執行 10 次依使用者的偏好不排，需要時手動執行 `bash tests/tools/repeat-acceptance.sh`

- [X] T083 建立 `tests/e2e/perf/interfaceLayout.spec.ts`：以 5 種內建語言開啟網站的首頁、單字庫與設定頁，以及插件在一般、劇院與全螢幕模式的設定面板、解釋面板與跟讀按鈕列，比較每個有文字的元素的捲動寬度與可見寬度，並檢查按鈕沒有互相重疊、中日韓文字套用該語言的字型，不符時失敗並指出語言、畫面與元素；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts interfaceLayout` 執行，修正找到的版面問題
  - 📎 必讀：`spec.md › NFR-005、NFR-007` — 文字完整顯示與各語言字形的要求以此為準
  - 📎 必讀：`research.md › R-05、R-07` — 字型的選用與以捲動寬度判定的做法以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 各畫面較長文字的處理以此為準
- [X] T084 [重構] 範疇：`specs/truth/features/frontend/`：NFR-006：把服務錯誤代碼對應介面文字的對照集中成一處，移除各頁自行拼接與直接顯示服務 `message` 的寫法；NFR-009：刪除 `apps/website/src/ui/strings.ts`、`apps/extension/src/ui/strings.ts` 與 `apps/extension/src/ui/shadowingStrings.ts` 中已改以代號取得的固定文字，並在 `eslint.config.js` 禁止兩端的 `ui/` 直接寫中文文字
  - 📎 必讀：`spec.md › NFR-006、NFR-009` — 錯誤訊息與之後新增介面文字的要求以此為準
  - 📎 必讀：`research.md › R-02、R-06` — 新增文字的方式與錯誤代碼的對照以此為準

## Phase 28：Polish

- [X] T085 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `packages/core`、`apps/extension`、`apps/website` 與 `tests/e2e` 的程式碼問題
- [X] T086 執行 `npm run build -w apps/website`、`npm run build -w extension`、`npm run build:test -w extension` 與 `apps/backend` 的 `mvn -q -DskipTests package`，修正建置錯誤
- [X] T087 執行架構檢查 `npm run arch` 與 `apps/backend` 的 `mvn -q test -Dtest=LayerRulesTest`：確認規則涵蓋 L0I 介面文字的各端目錄，修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 29：Verify

- [X] T088 [驗證] 執行所有端點的完整測試並與上次結果比對
