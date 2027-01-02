---

description: "解釋面板與單字卡片的發音與標音的實作任務清單"
---

# 任務：解釋面板與單字卡片的發音與標音

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

這個 plan 沒有新增或修改套件；`techstack.md` 這次新增與修改的列都是以既有套件、瀏覽器內建功能或自行實作完成。

## Phase 2：Foundational

既有的架構測試（`apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`、`eslint.config.js`）以限界上下文與 `domain/`、`application/`、`adapter/`、`ui/` 目錄為單位檢查，已涵蓋這次新增的目錄與 `TranscriptionSource`，只有前端的發音全域物件還沒有檢查，由下方的任務補上；`application.yml` 已開啟 `out-of-order`，不另列遷移機制的任務。

- [X] T001 在 `eslint.config.js` 的 `restrictedGlobals` 加入 `speechSynthesis` 與 `SpeechSynthesisUtterance`：`packages/core/src/`、`apps/extension/src/domain/` 與 `apps/extension/src/application/` 直接使用這兩個全域物件時失敗；以根目錄的 `npm run arch` 執行並通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 發音只能在哪些目錄使用瀏覽器物件以此為準
- [X] T002 取得英文標音的來源檔：把 CMU Pronouncing Dictionary 指定 commit 的原始檔放到 `apps/backend/src/main/resources/transcription/cmudict.dict`，內容不修改，授權聲明放到 `apps/backend/src/main/resources/transcription/cmudict.LICENSE`；在 `THIRD_PARTY_LICENSES.md` 加上標音資料的段落，列出來源網址、commit、BSD 2-Clause 授權與使用的內容，並移除英文辭典使用內容中的「音標」
  - 📎 必讀：`research.md › R-01、R-02` — 來源、版本、授權與放進 jar 的決定以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T003 人工整理時態與詞性的標示檔 `apps/backend/src/main/resources/transcription/heteronyms.txt`：候選是 Wiktionary「English heteronyms」分類與 `apps/backend/src/main/resources/transcription/cmudict.dict` 中有多種念法的字的交集（約 244 個），每一列是單字、標示與對應的 ARPAbet 念法；逐字依 Wiktionary 各詞源的詞性與發音填寫，再逐字人工核對一次，不得用程式推測的結果代替核對，分不出時態或詞性的字不列入；每一列的念法都要能在 `apps/backend/src/main/resources/transcription/cmudict.dict` 依比對規則找到，read、record、live、wind、object 與 close 的標示正確；檔頭註明來源、CC BY-SA 4.0 授權與修改的內容，`THIRD_PARTY_LICENSES.md` 也加上這份檔案的來源、授權與改作內容
  - 📎 必讀：`research.md › R-01` — 候選、標示的種類、比對與不標示的規則以此為準
  - 📎 必讀：`contracts/components/schemas/Transcription.yaml › label` — 標示的代號與順序以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T004 建立後端測試用的固定標音資料 `apps/backend/src/test/resources/transcription/cmudict.dict` 與 `apps/backend/src/test/resources/transcription/heteronyms.txt`：內容是從正式的兩份檔案原樣取出的少量列，包含 apple、apples、home、call、it、a、day、read、record 與 either，不含 testword01；檔名與正式的相同，`apps/backend` 的測試因此讀到這份資料，不必每次寫入整份來源檔
  - 📎 必讀：`features/backend/標音.feature › Feature: 標音` — 測試會查詢的文字以此為準
  - 📎 必讀：`research.md › R-02` — 依識別決定要不要更新標音資料的做法以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T005 把 `specs/plans/20261230-233556-panel-pronunciation/ui/translations/` 的介面文字放進翻譯檔：`packages/core/shared/translations/` 的 `en.json`、`ja.json`、`ko.json`、`zh-Hans.json`、`zh-Hant.json` 各加入同名檔案的新代號；`tests/test-data/interface-translations/` 的 `fr.json`、`fr-missing-vocabulary.json`、`fr-unused-text.json` 以 `fr.json`，`en-missing-vocabulary.json` 以 `en.json`，`ja-edited.json`、`ja-malformed.json`、`ja-missing-language-name.json` 以 `ja.json` 補上相同的代號，每份刻意缺少或寫錯的地方維持原樣，`ja-malformed.json` 錯誤的行號不變；舊的 `website.review.speak` 與 `website.review.speech.*` 這時先保留，畫面改用新代號後才移除
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 新代號的範圍與顯示方式以此為準
  - 📎 必讀：`features/backend/dsl.md › 匯入 {語言} 的介面翻譯檔` — 測試翻譯檔和完整翻譯檔的差別以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T006 擴充網站的假發音 `tests/e2e/support/fakeSpeech.ts`：每個語音可指定名稱、和名稱不同的識別、含地區的語言標籤、本機或線上與是不是預設，清單可在頁面開啟後更換並觸發 `voiceschanged`，發音紀錄記下使用的語音的名稱與識別；沒有指定名稱的語音沿用語言標籤加上 `local` 或 `online`，既有的匯出函式與呼叫端維持可用
  - NFR 約束：NFR-006
  - 📎 必讀：`research.md › R-06` — 假的發音要能指定與判定的內容以此為準
  - 📎 必讀：`features/frontend/dsl.md › 假的發音` — 語音清單的欄位、預設與時間以此為準
  - 📎 必讀：`spec.md › NFR-006` — 語音與念的內容必須能在測試中指定與判定的要求以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T007 建立插件測試版的假發音模組 `apps/extension/src/adapter/platform-test/fakeSpeech.ts`，實作 `packages/core/src/application/port/SpeechSynthesizer.ts` 的介面，由 `apps/extension/src/adapter/platform-test/index.ts` 匯出建立它的工廠：以 `apps/extension/src/adapter/platform-test/testControl.ts` 的測試事件設定語音清單、念完的時間、線上語音不回應與電腦有沒有連上網路，並把每次念的內容、語言、使用的語音、開始與停止的時間寫到頁面讓測試讀取；在 `tests/e2e/drivers/shared/PluginControl.ts` 加上對應的設定與讀取函式，設定與紀錄的格式和 `tests/e2e/support/fakeSpeech.ts` 相同
  - NFR 約束：NFR-006
  - 📎 必讀：`research.md › R-03、R-06` — 插件不能由頁面替換語音、改用假模組的做法以此為準
  - 📎 必讀：`features/frontend/dsl.md › 假的發音` — 兩端共用的清單、故障設定與紀錄方式以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › SpeechSynthesizer、PronunciationResult` — 假模組要實作的操作與結果以此為準
  - 📎 必讀：`spec.md › NFR-006` — 語音與念的內容必須能在測試中指定與判定的要求以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T008 新增測試影片 `tests/e2e/fixtures/videos/world-record.json`：標題 "World Record"、英文音軌與英文字幕，其中一句是 "She broke the world record."；在 `tests/e2e/fixtures/translations.json` 加上這部影片每一句的翻譯
  - 📎 必讀：`features/frontend/dsl.md › World Record` — 影片測試資料的格式與翻譯的要求以此為準
  - 📎 必讀：`features/frontend/標音.feature › World Record` — 影片的句子與語言以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

## Phase 3：database/選擇語音.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/main/resources/db/migration/V20270101015500__create_voice_choices.sql`

**📎 必讀**：

- `research.md › R-03` — 每種學習語言保存一個選擇的決定以此為準
- `contracts/components/schemas/VoiceChoice.yaml › language、voice` — 保存的內容從哪裡來以此為準
- `data-migration.md › 遷移步驟` — 建立資料表的檔名、內容與方式以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T009 [紅燈] 範疇：`specs/truth/features/database/選擇語音.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions 與 Driver，確認因 `voice_choices` 資料表尚未建立而失敗
- [X] T010 [綠燈] 範疇：`specs/truth/features/database/選擇語音.feature`：以新的遷移檔建立 `voice_choices` 資料表與它的主鍵、檢查約束，不改名也不編輯既有的遷移檔，讓 feature 通過
- [X] T011 [重構] 範疇：`specs/truth/features/database/選擇語音.feature`：整理語音選擇的資料表 Driver、`DatabaseDriver.clearUserData()` 的清除與 step，不改變行為

## Phase 4：backend/選擇語音.feature

**驗收 AC**：AC-09

**預計修改**：`apps/backend/src/main/java/linguaflow/settings/domain/Settings.java`、`VoiceChoice.java`、`SettingsRepository.java`，`apps/backend/src/main/java/linguaflow/settings/application/`，`apps/backend/src/main/java/linguaflow/settings/adapter/SettingsController.java`、`JpaSettingsRepository.java`，`apps/backend/src/main/java/linguaflow/config/ApiExceptionHandler.java`

**📎 必讀**：

- `research.md › R-03` — 保存的內容與沒有紀錄就是自動的決定以此為準
- `data-correctness.md › 程式順序 › 動作 1：選擇語音` — 先做什麼、後做什麼與失敗時的處理以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 選擇語音` — 交易範圍與同時做時的保護以此為準
- `data/設定.dbml › Table voice_choices` — 資料表的欄位與約束以此為準
- `ui/ui-contract.md › UI-04 網站：設定頁（語音的選單、試聽、儲存、新增語音的提問與步驟、沒有語音與選的語音不見時的說明）` — 畫面會送出的請求與需要的回應以此為準
- `domain/ood-linguaflow.puml › Settings、VoiceChoice` — 類別的職責與操作以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T012 [紅燈] 範疇：`specs/truth/features/backend/選擇語音.feature`：撰寫 5 條 Rule、5 個 Example 的 step definitions 與 Driver，確認因 `PUT /api/settings/voice` 回 404，`GET /api/settings` 也沒有 `voiceChoices` 而失敗
- [X] T013 [綠燈] 範疇：`specs/truth/features/backend/選擇語音.feature`：新增 `PUT /api/settings/voice`，依語言保存、取代或改回自動，更改母語與學習語言時不改變語音的選擇，語言或語音不正確時拒絕並維持原本的選擇；`GET /api/settings` 與其他回覆設定的 API 附上每種語言選的語音，讓 feature 通過
- [X] T014 [重構] 範疇：`specs/truth/features/backend/選擇語音.feature`：整理 `Settings`、選擇語音的用例、設定的控制器、拒絕原因「語音不正確」的查證與 step，不改變行為

## Phase 5：frontend/選擇語音.feature

**驗收 AC**：AC-09、AC-10、AC-12、AC-13

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`packages/core/src/domain/Voice.ts`、`VoiceChoice.ts`，`packages/core/src/application/Pronunciation.ts`、`Settings.ts`、`ExplanationView.ts`，`packages/core/src/application/port/LanguagePreference.ts`、`PanelDisplay.ts`，`packages/core/src/index.ts`，`apps/extension/src/application/syncSettings.ts`，`apps/extension/src/application/port/SettingsStore.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/adapter/storage/settingsCache.ts`，`apps/extension/src/adapter/speech/browser/BrowserSpeechSynthesizer.ts`，`apps/extension/src/adapter/platform/index.ts`，`apps/extension/src/adapter/platform-test/index.ts`、`fakeSpeech.ts`，`apps/extension/src/entrypoints/content/index.tsx`，`apps/extension/src/ui/ExplanationPanel.tsx`、`PluginUi.ts`，`apps/website/src/adapter/api/settingsApi.ts`，`apps/website/src/adapter/speech/browser/BrowserSpeechSynthesizer.ts`，`apps/website/src/main.tsx`，`apps/website/src/ui/Website.ts`、`pronunciation.ts`，`apps/website/src/ui/components/VoiceSettings.tsx`、`VoiceSettings.module.css`，`apps/website/src/ui/pages/SettingsPage.tsx`、`SettingsPage.module.css`、`ReviewPage.tsx`

**📎 必讀**：

- `research.md › R-03、R-04` — 語音的挑選與保存、插件重新取得的時機與加裝的步驟以此為準
- `data-correctness.md › 程式順序 › 動作 5：插件取得語音選擇` — 先做什麼、後做什麼與失敗時的處理以此為準
- `contracts/paths/設定/api_settings.yaml › get` — 取得每種語言選的語音以此為準
- `contracts/paths/設定/api_settings_voice.yaml › put` — 保存語音選擇的 API 與錯誤回應以此為準
- `domain/ood-linguaflow.puml › Pronunciation、Voice、VoiceChoice、Settings、SpeechSynthesizer、BrowserSpeechSynthesizer` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T015 [紅燈] 範疇：`specs/truth/features/frontend/選擇語音.feature`：撰寫 23 條 Rule、25 個 Example 的 step definitions 與 Driver，確認因設定頁沒有選擇語音的區塊，`Pronunciation` 挑選語音時也不看使用者的選擇而失敗
- [X] T016 [綠燈] 範疇：`specs/truth/features/frontend/選擇語音.feature`：設定頁新增語音的選單、目前的語音、試聽、儲存與失敗重試、線上語音與找不到語音的說明，以及新增語音的提問、步驟與問答；`Pronunciation` 先用選的語音，自動時英文優先用美國的語音；網站與插件取得語音的選擇，插件在影片分頁載入與重新顯示時取得；單字卡片改用選的語音，解釋面板的發音按鈕只做到本 feature 的 Example 用到的部分，讓 feature 通過
- [X] T017 [重構] 範疇：`specs/truth/features/frontend/選擇語音.feature`：整理設定頁的語音區塊、`Pronunciation` 的挑選規則、兩端的 `BrowserSpeechSynthesizer`、設定的同步與 step，不改變行為

## Phase 6：backend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T018 [紅燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：撰寫 8 條 Rule、11 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T019 [綠燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T020 [重構] 範疇：`specs/truth/features/backend/查詢解釋.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 7：frontend/查詢解釋.feature

**驗收 AC**：AC-01、AC-02、AC-11

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`packages/core/src/application/ExplanationView.ts`、`ExplanationQuery.ts`，`packages/core/src/application/port/AiExplainer.ts`，`apps/extension/src/application/HoverPause.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/adapter/messaging/backgroundService.ts`，`apps/extension/src/ui/PluginUi.ts`，`apps/extension/src/entrypoints/content/index.tsx`

**📎 必讀**：

- `research.md › R-05` — 固定的開始、結束、捨棄等待中的解釋與解除後的計時以此為準
- `contracts/paths/查詢解釋/api_explanations.yaml › post` — 請 AI 解釋的 API 與失敗的回應以此為準
- `domain/ood-linguaflow.puml › ExplanationView、ExplanationQuery` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T021 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：撰寫 57 條 Rule、72 個 Example 的 step definitions，確認因等待 AI 解釋時滑鼠離開會自動關閉解釋面板，停在其他單字上也會改變對象，以及句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T022 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：`ExplanationView` 從送出請 AI 解釋到回來、失敗或逾時為止固定不關閉、不換對象，結束後等滑鼠進入再離開或停到另一個詞才恢復原本的規則；等待期間影片由暫停變成播放時關閉面板並捨棄等待中的解釋，關閉鈕、換影片、關閉插件開關與開啟跟讀照常關閉，讓 feature 通過
- [X] T023 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：整理 `ExplanationView` 的固定狀態與計時、影片開始播放的轉達與 step，不改變行為

## Phase 8：frontend/解釋面板發音.feature

**驗收 AC**：AC-03、AC-04

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`packages/core/src/application/ExplanationView.ts`、`Pronunciation.ts`，`packages/core/src/application/port/PanelDisplay.ts`，`apps/extension/src/adapter/speech/browser/BrowserSpeechSynthesizer.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`、`PluginUi.ts`，`apps/extension/src/ui/styles/overlay.css`

**📎 必讀**：

- `research.md › R-03` — 語音的挑選、停止、時限與失敗的處理以此為準
- `contracts/paths/設定/api_settings.yaml › get` — 取得每種語言選的語音以此為準
- `domain/ood-linguaflow.puml › ExplanationView、Pronunciation、SpeechSynthesizer、BrowserSpeechSynthesizer、PronunciationResult` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T024 [紅燈] 範疇：`specs/truth/features/frontend/解釋面板發音.feature`：撰寫 11 條 Rule、13 個 Example 的 step definitions 與 Driver，確認因解釋面板的發音還沒有不能按與失敗的說明，關閉或換成其他內容時也不會停止而失敗
- [X] T025 [綠燈] 範疇：`specs/truth/features/frontend/解釋面板發音.feature`：解釋面板的「發音」以字幕的語言念出選取的內容，再按一次從頭念，關閉或換成其他內容時停止；沒有語音、沒有連上網路與沒有回應時顯示各自的說明，查詢與 AI 解釋的結果不影響發音，讓 feature 通過
- [X] T026 [重構] 範疇：`specs/truth/features/frontend/解釋面板發音.feature`：整理解釋面板的發音按鈕與說明、`ExplanationView` 的發音與 step，不改變行為

## Phase 9：backend/標音.feature

**驗收 AC**：AC-05、AC-06、AC-08

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/test/resources/transcription/cmudict.dict`、`heteronyms.txt`（測試資料），`apps/backend/src/main/resources/db/migration/V20270101015600__create_transcriptions.sql`、`V20270101015700__create_transcription_releases.sql`，`apps/backend/src/main/java/linguaflow/lookup/domain/`，`apps/backend/src/main/java/linguaflow/lookup/application/Transcriptions.java`、`ExplanationQuery.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/transcription/kk/`，`apps/backend/src/main/java/linguaflow/lookup/adapter/transcription/hiragana/`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionary/JdbcDictionary.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/`，`apps/backend/src/main/java/linguaflow/lookup/adapter/web/LookupController.java`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/VocabularyController.java`，`apps/backend/src/main/java/linguaflow/vocabulary/adapter/review/ReviewController.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/LookUpVocabularyEntry.java`，`apps/backend/src/main/java/linguaflow/vocabulary/application/review/`，`apps/backend/src/main/java/linguaflow/config/`

**📎 必讀**：

- `research.md › R-01、R-02` — ARPAbet 轉 KK、標示、寫入的標音內容與查詢的規則以此為準
- `data-correctness.md › 程式順序 › 動作 3：啟動時更新標音` — 先做什麼、後做什麼與失敗時的處理以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 啟動時更新標音` — 交易範圍與同時做時的保護以此為準
- `data/查詢解釋.dbml › Table transcriptions、Table transcription_releases、Table dictionary_entries` — 資料表的欄位、約束與停用的音標以此為準
- `data-migration.md › 遷移步驟` — 建立兩張資料表的檔名、內容與方式以此為準
- `data-migration.md › 既有資料的處理` — 寫入標音的時機與既有的列怎麼處理以此為準
- `ui/ui-contract.md › UI-01 插件：解釋面板（等待 AI 解釋時維持開啟與不換詞、發音按鈕與它的說明、標音）` — 畫面取得標音的時機與需要的回應以此為準
- `domain/ood-linguaflow.puml › Transcriptions、Transcription、TranscriptionReading、TranscriptionLabel、TranscriptionKind、TranscriptionSource、KkTranscriptionSource、HiraganaTranscriptionSource` — 類別的職責與操作以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T027 [紅燈] 範疇：`specs/truth/features/backend/標音.feature`：撰寫 9 條 Rule、10 個 Example 的 step definitions 與 Driver，並從正式的兩份檔案把 present 的列原樣補進 `apps/backend/src/test/resources/transcription/cmudict.dict` 與 `apps/backend/src/test/resources/transcription/heteronyms.txt`，確認因 `GET /api/transcription` 回 404，複習的卡片與單字庫的解釋也沒有 `transcription` 而失敗
- [X] T028 [綠燈] 範疇：`specs/truth/features/backend/標音.feature`：建立標音的兩張資料表，服務啟動時更新英文標音；新增 `GET /api/transcription`，英文回覆 KK 音標與時態或詞性的標示、日文回覆平假名讀音，查不到或查詢失敗時回覆沒有標音；複習的卡片以 `transcription` 取代 `reading`，單字庫的解釋附上標音；辭典的查詢與匯入不再使用英文原本的音標，`dictionary_entries.phonetic` 欄位保留；`vocabulary` 只經由 `lookup` 的 `application/` 取得標音，不引用 `lookup/domain/`，讓 feature 通過
- [X] T029 [重構] 範疇：`specs/truth/features/backend/標音.feature`：整理 `Transcriptions`、兩個標音來源、ARPAbet 轉 KK 的純函式、啟動時的更新與 step，不改變行為

## Phase 10：frontend/標音.feature

**驗收 AC**：AC-05、AC-06、AC-08

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`packages/core/src/domain/explanation.ts`、`review.ts`、`Transcription.ts`，`packages/core/src/application/ExplanationQuery.ts`、`ExplanationView.ts`，`packages/core/src/application/port/DictionaryLookup.ts`、`ExplanationDisplay.ts`，`packages/core/src/index.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/adapter/messaging/backgroundService.ts`，`apps/extension/src/ui/ExplanationPanel.tsx`、`PluginUi.ts`、`fonts.ts`，`apps/extension/src/ui/styles/overlay.css`，`apps/website/src/adapter/api/reviewApi.ts`、`entryExplanation.ts`，`apps/website/src/ui/Website.ts`，`apps/website/src/ui/pages/ReviewPage.tsx`、`ReviewPage.module.css`，`apps/website/src/ui/components/EntryExplanation.tsx`、`EntryExplanation.module.css`

**📎 必讀**：

- `research.md › R-01、R-02` — 標音的內容、方括號與取得失敗時的處理以此為準
- `contracts/paths/查詢解釋/api_transcription.yaml › get` — 取得標音的 API 與沒有標音、失敗的回應以此為準
- `contracts/components/schemas/Transcription.yaml › kind、readings、label` — 種類、念法的順序與標示以此為準
- `contracts/components/schemas/ReviewCard.yaml › transcription` — 卡片的標音以此為準
- `contracts/components/schemas/VocabularyEntryLookup.yaml › transcription` — 單字庫解釋的標音以此為準
- `domain/ood-linguaflow.puml › Transcription、TranscriptionReading、TranscriptionLabel、ExplanationQuery、ReviewCard` — 類別的職責與操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T030 [紅燈] 範疇：`specs/truth/features/frontend/標音.feature`：撰寫 11 條 Rule、16 個 Example 的 step definitions 與 Driver，確認因解釋面板、單字卡片的正面與單字庫的解釋都沒有標音而失敗
- [X] T031 [綠燈] 範疇：`specs/truth/features/frontend/標音.feature`：解釋面板開啟時另外取得標音並顯示在發音旁，不等辭典與 AI 解釋；單字卡片的正面與背面在單字下方、單字庫的解釋在辭典解釋下方顯示標音；英文加上方括號，有時態或詞性時依介面語言顯示標示，沒有標音或取得失敗時不顯示；移除英文原本的音標；插件另外註冊 Source Sans 3 的希臘字母子集，讓 KK 音標的 θ 也用隨附的字型，讓 feature 通過
- [X] T032 [重構] 範疇：`specs/truth/features/frontend/標音.feature`：整理三處標音的顯示、標音的取得、字型的註冊與 step，不改變行為

## Phase 11：database/翻卡複習.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T033 [紅燈] 範疇：`specs/truth/features/database/翻卡複習.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [x] T034 [綠燈] 範疇：`specs/truth/features/database/翻卡複習.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T035 [重構] 範疇：`specs/truth/features/database/翻卡複習.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 12：backend/翻卡複習.feature

**驗收 AC**：無

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T036 [紅燈] 範疇：`specs/truth/features/backend/翻卡複習.feature`：撰寫 21 條 Rule、35 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [x] T037 [綠燈] 範疇：`specs/truth/features/backend/翻卡複習.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T038 [重構] 範疇：`specs/truth/features/backend/翻卡複習.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 13：frontend/翻卡複習.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/modules/複習/CardDriver.ts`，`tests/e2e/drivers/modules/發音/SpeechDriver.ts`，`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「卡片正面只顯示 {原文}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「按下卡片的發音」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {語言} 念出 {文字}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「沒有念出任何內容」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T039 [紅燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：撰寫 29 條 Rule、49 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「卡片正面只顯示 {原文}」、句型「按下卡片的發音」、句型「以 {語言} 念出 {文字}」、句型「沒有念出任何內容」的 step 尚未改寫而失敗
- [X] T040 [綠燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T041 [重構] 範疇：`specs/truth/features/frontend/翻卡複習.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 14：backend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/main/java/linguaflow/lookup/application/Transcriptions.java`，`apps/backend/src/main/java/linguaflow/lookup/adapter/web/LookupController.java`

**📎 必讀**：

- `research.md › R-02` — 標音和母語、辭典是否收錄無關的決定以此為準
- `data/設定.dbml › Table settings、Table voice_choices` — 設定與語音選擇的欄位以此為準
- `domain/ood-linguaflow.puml › Transcriptions` — 類別的職責與操作以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T042 [紅燈] 範疇：`specs/truth/features/backend/設定.feature`：撰寫 13 條 Rule、14 個 Example 的 step definitions，確認因尚未設定母語時還不能取得標音，以及句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [x] T043 [綠燈] 範疇：`specs/truth/features/backend/設定.feature`：取得標音時只依文字與它的語言，尚未設定母語時照常回覆，讓 feature 通過
- [x] T044 [重構] 範疇：`specs/truth/features/backend/設定.feature`：整理取得標音的用例、改寫的 step 與 Driver，不改變行為

## Phase 15：frontend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`apps/website/src/adapter/api/entryExplanation.ts`，`apps/website/src/ui/Website.ts`，`apps/website/src/ui/components/EntryExplanation.tsx`、`VoiceSettings.tsx`，`apps/website/src/ui/pages/SettingsPage.tsx`

**📎 必讀**：

- `research.md › R-02、R-03` — 標音和母語無關、語音依學習語言選擇的決定以此為準
- `contracts/paths/設定/api_settings.yaml › get` — 尚未設定母語與尚未選擇學習語言時的回應以此為準
- `contracts/paths/查詢解釋/api_transcription.yaml › get` — 不需要母語就能取得標音的 API 以此為準
- `domain/ood-linguaflow.puml › Website、Settings` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T045 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature`：撰寫 22 條 Rule、29 個 Example 的 step definitions，確認因尚未選擇學習語言時設定頁沒有先選擇學習語言的提示，尚未設定母語時單字庫展開的解釋也沒有標音，以及句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T046 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature`：尚未選擇學習語言時，設定頁的語音區塊只提示先選擇學習語言，不顯示選單；尚未設定母語時，單字庫展開的解釋仍以項目的文字與語言取得並顯示標音，讓 feature 通過
- [X] T047 [重構] 範疇：`specs/truth/features/frontend/設定.feature`：整理語音區塊的空狀態、單字庫解釋取得標音的做法與 step，不改變行為

## Phase 16：database/加入單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T048 [紅燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [x] T049 [綠燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T050 [重構] 範疇：`specs/truth/features/database/加入單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 17：backend/加入單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T051 [紅燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：撰寫 25 條 Rule、31 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [x] T052 [綠燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T053 [重構] 範疇：`specs/truth/features/backend/加入單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 18：frontend/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T054 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：撰寫 27 條 Rule、29 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T055 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T056 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 19：database/匯入介面翻譯.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T057 [紅燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：撰寫 3 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [x] T058 [綠燈] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T059 [重構] 範疇：`specs/truth/features/database/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 20：backend/匯入介面翻譯.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T060 [紅燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：撰寫 13 條 Rule、18 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T061 [綠燈] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T062 [重構] 範疇：`specs/truth/features/backend/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 21：frontend/匯入介面翻譯.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-005、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T063 [紅燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T064 [綠燈] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T065 [重構] 範疇：`specs/truth/features/frontend/匯入介面翻譯.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 22：backend/匯入辭典.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T066 [紅燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T067 [綠燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T068 [重構] 範疇：`specs/truth/features/backend/匯入辭典.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 23：frontend/匯入辭典.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T069 [紅燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T070 [綠燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T071 [重構] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 24：frontend/卡片發音.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-006

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`，`packages/core/src/application/Pronunciation.ts`

**📎 必讀**：

- `research.md › R-03` — 語音的挑選、停止與失敗的處理以此為準
- `contracts/components/schemas/ReviewCard.yaml › entry` — 要念的文字從哪裡來以此為準
- `domain/ood-linguaflow.puml › Pronunciation、PronunciationResult` — 類別的職責與操作以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「按下卡片的發音」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「沒有念出任何內容」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「以 {語言} 念出 {文字}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「卡片正面只顯示 {原文}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「卡片的發音不能按，並說明原因」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「停下前一次，從頭念出 {文字}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「已停止念 {文字}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「線上語音連不上網路」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「線上語音沒有回應」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「卡片說明無法發音是因為 {原因}，並且可以再按一次」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在 {秒數} 秒內開始念 {文字}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「線上語音只收到 {文字} 與語言 {語言}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T072 [紅燈] 範疇：`specs/truth/features/frontend/卡片發音.feature`：撰寫 13 條 Rule、17 個 Example 的 step definitions，確認因卡片不能發音的說明還是先前的文字，沒有寫可以到設定頁看怎麼新增語音，以及句型「系統處於 {前置狀態}」、句型「按下卡片的發音」、句型「沒有念出任何內容」、句型「以 {語言} 念出 {文字}」、句型「卡片正面只顯示 {原文}」、句型「卡片的發音不能按，並說明原因」、句型「停下前一次，從頭念出 {文字}」、句型「已停止念 {文字}」、句型「線上語音連不上網路」、句型「線上語音沒有回應」、句型「卡片說明無法發音是因為 {原因}，並且可以再按一次」、句型「在 {秒數} 秒內開始念 {文字}」、句型「線上語音只收到 {文字} 與語言 {語言}」的 step 尚未改寫而失敗
- [X] T073 [綠燈] 範疇：`specs/truth/features/frontend/卡片發音.feature`：單字卡片的發音按鈕與不能發音、沒有連上網路、發音失敗的說明都改用共用的 `common.speech.*`，選的線上語音失敗時不改用其他語音，讓 feature 通過
- [X] T074 [重構] 範疇：`specs/truth/features/frontend/卡片發音.feature`：整理複習頁的發音說明、改寫的 step 與 Driver，不改變行為

## Phase 25：frontend/卡片的翻譯與解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T075 [紅燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T076 [綠燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T077 [重構] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 26：frontend/合併下一句.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T078 [紅燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：撰寫 10 條 Rule、22 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T079 [綠燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T080 [重構] 範疇：`specs/truth/features/frontend/合併下一句.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 27：database/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T081 [紅燈] 範疇：`specs/truth/features/database/學習時間.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [x] T082 [綠燈] 範疇：`specs/truth/features/database/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T083 [重構] 範疇：`specs/truth/features/database/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 28：backend/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T084 [紅燈] 範疇：`specs/truth/features/backend/學習時間.feature`：撰寫 9 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T085 [綠燈] 範疇：`specs/truth/features/backend/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T086 [重構] 範疇：`specs/truth/features/backend/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 29：frontend/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T087 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：撰寫 14 條 Rule、17 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T088 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T089 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 30：frontend/快速切換.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T090 [紅燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：撰寫 44 條 Rule、62 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T091 [綠燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T092 [重構] 範疇：`specs/truth/features/frontend/快速切換.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 31：frontend/插件介面語言.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T093 [紅燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：撰寫 10 條 Rule、14 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T094 [綠燈] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T095 [重構] 範疇：`specs/truth/features/frontend/插件介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 32：backend/改成已熟練.feature

**驗收 AC**：無

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T096 [紅燈] 範疇：`specs/truth/features/backend/改成已熟練.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T097 [綠燈] 範疇：`specs/truth/features/backend/改成已熟練.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T098 [重構] 範疇：`specs/truth/features/backend/改成已熟練.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 33：frontend/改成已熟練.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/modules/複習/CardDriver.ts`，`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「卡片正面只顯示 {原文}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T099 [紅燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：撰寫 8 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「卡片正面只顯示 {原文}」的 step 尚未改寫而失敗
- [X] T100 [綠燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T101 [重構] 範疇：`specs/truth/features/frontend/改成已熟練.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 34：backend/整體品質要求.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T102 [紅燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [x] T103 [綠燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T104 [重構] 範疇：`specs/truth/features/backend/整體品質要求.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 35：frontend/滑鼠暫停.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T105 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：撰寫 8 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T106 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T107 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 36：database/管理單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T108 [紅燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T109 [綠燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T110 [重構] 範疇：`specs/truth/features/database/管理單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 37：backend/管理單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統拒絕這次操作，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T111 [紅燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：撰寫 16 條 Rule、20 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「系統拒絕這次操作，因為 {原因}」的 step 尚未改寫而失敗
- [x] T112 [綠燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T113 [重構] 範疇：`specs/truth/features/backend/管理單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 38：frontend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T114 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：撰寫 31 條 Rule、36 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T115 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T116 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 39：backend/網站介面語言.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T117 [紅燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：撰寫 5 條 Rule、6 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T118 [綠燈] 範疇：`specs/truth/features/backend/網站介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T119 [重構] 範疇：`specs/truth/features/backend/網站介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 40：frontend/網站介面語言.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T120 [紅燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：撰寫 12 條 Rule、13 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T121 [綠燈] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T122 [重構] 範疇：`specs/truth/features/frontend/網站介面語言.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 41：backend/網站導覽.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T123 [紅燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：撰寫 1 條 Rule、3 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T124 [綠燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T125 [重構] 範疇：`specs/truth/features/backend/網站導覽.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 42：frontend/網站導覽.feature

**驗收 AC**：無

**NFR 約束**：NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T126 [紅燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：撰寫 13 條 Rule、24 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T127 [綠燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T128 [重構] 範疇：`specs/truth/features/frontend/網站導覽.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 43：frontend/聽力干擾.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T129 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：撰寫 55 條 Rule、78 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T130 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T131 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 44：frontend/背景噪音.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T132 [紅燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：撰寫 35 條 Rule、54 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T133 [綠燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T134 [重構] 範疇：`specs/truth/features/frontend/背景噪音.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 45：backend/複習間隔.feature

**驗收 AC**：無

**NFR 約束**：NFR-003、NFR-004

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-003、NFR-004` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T135 [紅燈] 範疇：`specs/truth/features/backend/複習間隔.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T136 [綠燈] 範疇：`specs/truth/features/backend/複習間隔.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T137 [重構] 範疇：`specs/truth/features/backend/複習間隔.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 46：frontend/複習間隔.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T138 [紅燈] 範疇：`specs/truth/features/frontend/複習間隔.feature`：撰寫 5 條 Rule、5 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T139 [綠燈] 範疇：`specs/truth/features/frontend/複習間隔.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T140 [重構] 範疇：`specs/truth/features/frontend/複習間隔.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 47：backend/詞彙量.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T141 [紅燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T142 [綠燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T143 [重構] 範疇：`specs/truth/features/backend/詞彙量.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 48：frontend/詞彙量.feature

**驗收 AC**：無

**NFR 約束**：NFR-004、NFR-005

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-004、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T144 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T145 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T146 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 49：frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T147 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：撰寫 49 條 Rule、67 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T148 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T149 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 50：database/跟讀句數.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/shared/系統狀態.java`、`資料庫約束.java`，`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/database/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/database/dsl.md ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T150 [紅燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [x] T151 [綠燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T152 [重構] 範疇：`specs/truth/features/database/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 51：backend/跟讀句數.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T153 [紅燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：撰寫 6 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T154 [綠燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T155 [重構] 範疇：`specs/truth/features/backend/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 52：frontend/跟讀句數.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T156 [紅燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T157 [綠燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T158 [重構] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 53：frontend/跟讀錄音.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T159 [紅燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：撰寫 33 條 Rule、42 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T160 [綠燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T161 [重構] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 54：backend/雙語字幕.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/shared/系統狀態.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/backend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [x] T162 [紅燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [x] T163 [綠燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [x] T164 [重構] 範疇：`specs/truth/features/backend/雙語字幕.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 55：frontend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：`tests/e2e/drivers/shared/SystemStateDriver.ts`，`tests/e2e/support/db.ts`（只改測試）

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「系統處於 {前置狀態}」` — 改寫後的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

- [X] T165 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：撰寫 24 條 Rule、35 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未改寫而失敗
- [X] T166 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：確認改寫後的 step 通過，不改產品程式，既有行為不變，讓 feature 通過
- [X] T167 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：整理改寫的 step 與 Driver，不改變行為

## Phase 56：移除

**不另列任務**：

- features/frontend/查詢解釋.feature ＞ Rule「解釋面板自動關閉時，必須捨棄等待中的 AI 解釋」：原本的行為由 `frontend/查詢解釋.feature` 的綠燈改成等待期間不關閉、不換對象，step 仍由其他 Example 使用，沒有另外要移除的程式
- features/frontend/查詢解釋.feature ＞ Rule「解釋面板改以另一個單字為對象時，必須捨棄等待中的 AI 解釋」：原本的行為由 `frontend/查詢解釋.feature` 的綠燈改成等待期間不關閉、不換對象，step 仍由其他 Example 使用，沒有另外要移除的程式
- features/frontend/查詢解釋.feature ＞ Rule「滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉」：只刪除等待 AI 解釋期間的 Example，其餘行為不變；等待期間不關閉由 `frontend/查詢解釋.feature` 的綠燈實作，step 仍由其他 Example 使用

- [x] T168 移除後端不再使用的讀音 step：刪除 `apps/backend/src/test/java/linguaflow/backend/modules/複習/卡片.java` 的「下一張卡片的讀音是」與只為它存在的程式；用 `rg` 確認 `apps/backend/src/` 沒有其他地方使用複習回應的 `reading` 欄位與英文辭典的 `phonetic` 回應欄位，加入單字庫使用的日文讀音與資料表的 `phonetic` 欄位保留
  - 📎 必讀：`truth-changes.md › features/backend/翻卡複習.feature ＞ Rule「日文卡片有讀音時，必須提供讀音」` — 刪除的範圍以此為準
  - 📎 必讀：`truth-changes.md › features/backend/dsl.md ＞ 句型「下一張卡片的讀音是 {讀音}」` — 刪除的範圍以此為準
  - 📎 必讀：`contracts/components/schemas/ReviewCard.yaml › transcription` — 取代讀音的欄位以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T169 移除前端不再使用的讀音 step：刪除 `tests/e2e/steps/modules/複習/翻卡.ts` 的「的背面顯示讀音」與「的背面沒有顯示讀音」兩個 step，以及 `tests/e2e/drivers/modules/複習/CardDriver.ts`、`tests/e2e/drivers/modules/複習/ReviewPage.ts` 中只為它們存在的函式與定位；確認 `packages/core/src/domain/review.ts`、`packages/core/src/domain/explanation.ts` 與 `apps/website/src/ui/pages/ReviewPage.tsx` 沒有留下卡片的 `reading` 與 `phonetic`；再移除已改用 `common.speech.*` 的舊介面文字代號 `website.review.speak` 與 `website.review.speech.*`，從 `packages/core/shared/translations/` 的 5 份翻譯檔與 `tests/test-data/interface-translations/` 含有它們的 7 份測試翻譯檔刪除，每份刻意缺少或寫錯的地方維持原樣，`tests/test-data/interface-translations/ja-malformed.json` 的錯誤維持在 feature 寫的行號
  - 📎 必讀：`truth-changes.md › features/frontend/翻卡複習.feature ＞ Rule「日文卡片有讀音時，必須提供讀音」` — 刪除的範圍以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/翻卡複習.feature ＞ Rule「日文卡片沒有讀音時，不能顯示讀音」` — 刪除的範圍以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「{原文} 的背面顯示讀音 {讀音}」` — 刪除的範圍以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「{原文} 的背面沒有顯示讀音」` — 刪除的範圍以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02 網站：複習頁（卡片正面與背面的標音、以選的語音發音）` — 取代讀音的標音、它的定位與移除的代號以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 取代舊代號的代號以此為準
  - 📎 必讀：`features/backend/匯入介面翻譯.feature › Feature: 匯入介面翻譯` — 測試翻譯檔錯誤的位置以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

## Phase 57：修正 frontend/查詢解釋.feature

**驗收 AC**：AC-02、AC-11

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：無

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「解釋面板仍以 {文字} 為對象」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉解釋面板」` — 改寫後的測試寫法以此為準
- `research.md › R-05` — 等待 AI 解釋期間固定與捨棄的規則以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準

- [X] T170 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」、Rule「等待 AI 解釋時，滑鼠停在其他單字上不能改變解釋面板的對象」、Rule「等待 AI 解釋時，選取其他內容不能改變解釋面板的對象」、Rule「等待 AI 解釋時選取其他內容後，解釋面板仍必須顯示原本對象的解釋」、Rule「AI 解釋回來時滑鼠正停在其他單字上，解釋面板不能立即改變對象」、Rule「等待 AI 解釋時按關閉，解釋面板必須立即關閉」、Rule「等待 AI 解釋時關閉解釋面板後，解釋面板不能再次開啟」、Rule「解釋面板的原句必須是選取內容所在的顯示句」、Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」`：撰寫 11 條 Rule、15 個 Example 的 step definitions，確認因句型「解釋面板仍以 {文字} 為對象」「關閉解釋面板」的 step 尚未改寫而失敗
- [X] T171 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」、Rule「等待 AI 解釋時，滑鼠停在其他單字上不能改變解釋面板的對象」、Rule「等待 AI 解釋時，選取其他內容不能改變解釋面板的對象」、Rule「等待 AI 解釋時選取其他內容後，解釋面板仍必須顯示原本對象的解釋」、Rule「AI 解釋回來時滑鼠正停在其他單字上，解釋面板不能立即改變對象」、Rule「等待 AI 解釋時按關閉，解釋面板必須立即關閉」、Rule「等待 AI 解釋時關閉解釋面板後，解釋面板不能再次開啟」、Rule「解釋面板的原句必須是選取內容所在的顯示句」、Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」`：確認改寫後的 step 通過，不改產品程式，讓這些 Rule 通過
- [X] T172 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」、Rule「等待 AI 解釋時，滑鼠停在其他單字上不能改變解釋面板的對象」、Rule「等待 AI 解釋時，選取其他內容不能改變解釋面板的對象」、Rule「等待 AI 解釋時選取其他內容後，解釋面板仍必須顯示原本對象的解釋」、Rule「AI 解釋回來時滑鼠正停在其他單字上，解釋面板不能立即改變對象」、Rule「等待 AI 解釋時按關閉，解釋面板必須立即關閉」、Rule「等待 AI 解釋時關閉解釋面板後，解釋面板不能再次開啟」、Rule「解釋面板的原句必須是選取內容所在的顯示句」、Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」`：整理解釋面板對象的斷言與關閉解釋面板的 step 與 Driver，不改變行為

## Phase 58：修正 frontend/解釋面板發音.feature

**驗收 AC**：AC-03

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-006

**預計修改**：無

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站的設定選擇語音 {語音}」` — 改寫後的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉解釋面板」` — 改寫後的測試寫法以此為準
- `research.md › R-03` — 插件重新取得語音選擇的時機以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-006` — NFR 約束的原文以此為準

- [X] T173 [紅燈] 範疇：`specs/truth/features/frontend/解釋面板發音.feature ＞ Rule「按下解釋面板的發音後，必須以設定選的語音念出選取的內容」、Rule「解釋面板關閉時，必須停止發音」`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「在網站的設定選擇語音 {語音}」「關閉解釋面板」的 step 尚未改寫而失敗
- [X] T174 [綠燈] 範疇：`specs/truth/features/frontend/解釋面板發音.feature ＞ Rule「按下解釋面板的發音後，必須以設定選的語音念出選取的內容」、Rule「解釋面板關閉時，必須停止發音」`：確認改寫後的 step 通過，不改產品程式，讓這些 Rule 通過
- [X] T175 [重構] 範疇：`specs/truth/features/frontend/解釋面板發音.feature ＞ Rule「按下解釋面板的發音後，必須以設定選的語音念出選取的內容」、Rule「解釋面板關閉時，必須停止發音」`：整理選擇語音後回到影片頁的等待與關閉解釋面板的 step 與 Driver，不改變行為

## Phase 59：修正 frontend/選擇語音.feature

**驗收 AC**：AC-09、AC-12、AC-13

**NFR 約束**：NFR-001、NFR-002、NFR-004、NFR-005、NFR-006

**預計修改**：無

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在網站的設定選擇語音 {語音}」` — 改寫後的測試寫法以此為準
- `research.md › R-03` — 插件重新取得語音選擇的時機以此為準
- `spec.md › NFR-001、NFR-002、NFR-004、NFR-005、NFR-006` — NFR 約束的原文以此為準

- [X] T176 [紅燈] 範疇：`specs/truth/features/frontend/選擇語音.feature ＞ Rule「按下試聽後，必須以目前選的語音念出一段當前學習語言的內容」、Rule「沒有按下試聽時，不能念出任何內容」、Rule「試聽時換選語音或離開設定頁，必須停止試聽」、Rule「選擇語音後，單字卡片必須以選的語音念出」、Rule「選擇語音後，解釋面板必須以選的語音念出」、Rule「每種學習語言必須各自保存選擇的語音」、Rule「重新開啟瀏覽器後，選擇的語音必須維持不變」、Rule「選的語音已不在電腦上時，必須改用自動挑選的語音」、Rule「選的語音已不在電腦上時，設定頁必須說明找不到」、Rule「儲存語音失敗時，必須說明失敗並可以重試」、Rule「儲存語音失敗時，選擇的語音不能改變」、Rule「選的線上語音連不上網路時，必須說明無法發音，不能改用其他語音」、Rule「選擇線上語音時，必須說明需要網路與會傳出的內容」`：撰寫 13 條 Rule、14 個 Example 的 step definitions，確認因句型「在網站的設定選擇語音 {語音}」的 step 尚未改寫而失敗
- [X] T177 [綠燈] 範疇：`specs/truth/features/frontend/選擇語音.feature ＞ Rule「按下試聽後，必須以目前選的語音念出一段當前學習語言的內容」、Rule「沒有按下試聽時，不能念出任何內容」、Rule「試聽時換選語音或離開設定頁，必須停止試聽」、Rule「選擇語音後，單字卡片必須以選的語音念出」、Rule「選擇語音後，解釋面板必須以選的語音念出」、Rule「每種學習語言必須各自保存選擇的語音」、Rule「重新開啟瀏覽器後，選擇的語音必須維持不變」、Rule「選的語音已不在電腦上時，必須改用自動挑選的語音」、Rule「選的語音已不在電腦上時，設定頁必須說明找不到」、Rule「儲存語音失敗時，必須說明失敗並可以重試」、Rule「儲存語音失敗時，選擇的語音不能改變」、Rule「選的線上語音連不上網路時，必須說明無法發音，不能改用其他語音」、Rule「選擇線上語音時，必須說明需要網路與會傳出的內容」`：確認改寫後的 step 通過，不改產品程式，讓這些 Rule 通過
- [X] T178 [重構] 範疇：`specs/truth/features/frontend/選擇語音.feature ＞ Rule「按下試聽後，必須以目前選的語音念出一段當前學習語言的內容」、Rule「沒有按下試聽時，不能念出任何內容」、Rule「試聽時換選語音或離開設定頁，必須停止試聽」、Rule「選擇語音後，單字卡片必須以選的語音念出」、Rule「選擇語音後，解釋面板必須以選的語音念出」、Rule「每種學習語言必須各自保存選擇的語音」、Rule「重新開啟瀏覽器後，選擇的語音必須維持不變」、Rule「選的語音已不在電腦上時，必須改用自動挑選的語音」、Rule「選的語音已不在電腦上時，設定頁必須說明找不到」、Rule「儲存語音失敗時，必須說明失敗並可以重試」、Rule「儲存語音失敗時，選擇的語音不能改變」、Rule「選的線上語音連不上網路時，必須說明無法發音，不能改用其他語音」、Rule「選擇線上語音時，必須說明需要網路與會傳出的內容」`：整理選擇語音後回到影片頁的等待的 step 與 Driver，不改變行為

## Phase 60：技術項

**不另列任務**：

- 句型「卡片正面只顯示 {原文}」檢查卡片正面沒有 `web-review-reading`，和正面也要顯示標音：dsl-refine 已改正句型與說明文字的依據，step 由 `frontend/翻卡複習.feature` 與 `frontend/卡片發音.feature` 的紅燈改寫，說明的文字由 `frontend/卡片發音.feature` 的綠燈改用，沒有另外要修改的程式

- [x] T179 修改 `apps/backend/src/main/java/linguaflow/lookup/adapter/transcription/kk/KkTranscriptionSource.java`、`apps/backend/src/main/java/linguaflow/lookup/adapter/transcription/kk/TranscriptionFiles.java` 與 `apps/backend/src/main/java/linguaflow/lookup/adapter/transcription/kk/KkReadings.java`，建立 `apps/backend/src/main/resources/transcription/corrections.txt` 與測試用的 `apps/backend/src/test/resources/transcription/corrections.txt`：英文的查詢改成 R-02 的六個步驟（先試補回句點與撇號、再查原樣、最後去掉頭尾標點；單獨的標點略過，其他符號視為查不到）；更正清單列出的字只採用清單的念法、不標示，同時列在標示檔時啟動時就報錯；識別加入更正清單的內容，`RULES_VERSION` 改為 `kk-2`；建立 `apps/backend/src/test/java/linguaflow/lookup/adapter/transcription/kk/KkLookUpTest.java`，以 JUnit 逐一檢查 R-02 對照表的每一列，以及 cabin、`salt & pepper`、`C++`、`50%`、`Dr. Smith`、`♪ love ♪`；在 `apps/backend` 以 `mvn -q test -Dtest=KkLookUpTest,KkReadingsTest,ArpabetToKkTest` 執行，全部通過才完成
  - 📎 必讀：`技術項.md › 英文標音的查詢會顯示錯的念法` — 要修正的問題以此為準
  - 📎 必讀：`research.md › R-01、R-02` — 更正清單的內容、查詢的步驟與對照表以此為準
  - 📎 必讀：`data-correctness.md › 程式順序 › 動作 3：啟動時更新標音` — 識別改變後更新的先後以此為準
  - 📎 必讀：`data/data-model.dbml › Project linguaflow › 交易邊界 › 啟動時更新標音` — 交易範圍以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [x] T180 以草稿 `C:/Users/azooc/AppData/Local/Temp/claude/e42da39e7c16a746/2ec2c3a2-b8ec-5341-8fe1-46001f50dad9/scratchpad/heteronyms-work/heteronyms.next.txt` 的內容取代 `apps/backend/src/main/resources/transcription/heteronyms.txt`（255 個字、510 列，含檔頭的「# 更正：」與「# 補上：」），並修改根目錄的 `THIRD_PARTY_LICENSES.md`：標示檔的改作內容補上更正 6 筆念法、照規則補上規則變化形，並說明更正清單 `corrections.txt` 是自行整理的；在 `apps/backend` 以 `mvn -q test -Dtest=KkReadingsTest` 確認標示檔讀得進來
  - 📎 必讀：`技術項.md › 標示檔缺少 records、uses 等變化形的標示` — 要修正的問題以此為準
  - 📎 必讀：`research.md › R-01` — 列入標示檔的條件、兩種例外與授權的處理以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T181 修改 `packages/core/src/application/ExplanationView.ts`：標音取得失敗後，`retryLookUp` 與 `settingsChanged` 重新查詢時一併再取得標音；已經取得過（包括確定沒有標音）的不再取；同時有兩次取得時只採用最後一次的結果；標音的失敗不影響辭典、翻譯與 AI 解釋；以 `npm run typecheck` 確認
  - 📎 必讀：`技術項.md › 標音取得失敗後，按「重試」或設定取得後沒有再取得標音` — 要修正的問題以此為準
  - 📎 必讀：`research.md › R-02` — 再取得標音的條件以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 標音的顯示與再取得的時機以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T182 修改 `apps/extension/src/entrypoints/content/index.tsx`：轉達影片開始播放之前，記住送出「請 AI 解釋」（含重試）時影片是否正在播放，以及是否剛結束廣告；送出時正在播放而且剛結束廣告時，正片的第一次播放不轉達，面板維持開啟；「剛結束廣告」在這次播放之後或正片已有進度時清除，之後使用者暫停再播放照常關閉；送出時影片是暫停的，正片的播放照常轉達；以 `npm run typecheck` 確認
  - 📎 必讀：`技術項.md › 請 AI 解釋時影片正在播放` — 要修正的問題以此為準
  - 📎 必讀：`research.md › R-05` — 判斷的條件與清除的時機以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-01 插件：解釋面板（等待 AI 解釋時維持開啟與不換詞、發音按鈕與它的說明、標音）` — 等待期間每種情況的結果以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T183 修改 `apps/extension/src/entrypoints/content/index.tsx`：影片分頁看得到而視窗重新取得焦點時，也重新取得語音的選擇，和分頁重新顯示時走同一個入口；兩件事同時發生時只採用最後一次開始取得的結果，失敗時沿用上一次的內容；以 `npm run typecheck` 確認
  - 📎 必讀：`技術項.md › 設定頁與影片並排在兩個視窗時` — 要修正的問題以此為準
  - 📎 必讀：`research.md › R-03` — 重新取得的時機以此為準
  - 📎 必讀：`data-correctness.md › 程式順序 › 動作 5：插件取得語音選擇` — 先做什麼、後做什麼與丟掉結果的條件以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

## Phase 61：NFR 重構

**不另列任務**：

- NFR-002：發音只在按下發音或試聽後呼叫語音，交給語音的只有要念的文字與它的語言，由 `Pronunciation` 與兩端的 `BrowserSpeechSynthesizer` 實作；解釋面板與單字卡片由 `frontend/解釋面板發音.feature`、`frontend/卡片發音.feature` 驗證，試聽走同一個入口、只念固定的句子，沒有按下時不念由 `frontend/選擇語音.feature` 驗證
- NFR-003：標音只由本機服務從自己的資料庫與斷詞取得，沒有任何送往外部服務的程式；解釋面板由 `frontend/標音.feature` 驗證，複習與單字庫使用同一個 `Transcriptions`

- [x] T184 建立 `apps/backend/src/test/java/linguaflow/lookup/TranscriptionFailureTest.java` 與 `apps/backend/src/test/java/linguaflow/lookup/adapter/transcription/kk/KkDataTest.java`：（1）以 JUnit 檢查標音來源丟出例外時 `Transcriptions` 回覆沒有標音，取得複習卡片、單字庫的解釋與加入單字庫照常完成；（2）更新標音資料寫到一半（已刪除舊的、寫入部分新的）失敗時整個還原，原本的標音與識別都保留，第一次就失敗時標音與識別都維持沒有，服務照常啟動，下次啟動會再試；（3）兩個服務同時第一次寫入同一種語言時，兩邊都正常啟動，內容只有一份、識別正確；（4）直接讀取 `apps/backend/src/main/resources/transcription/` 的正式檔案，標示檔與更正清單的每一列都能轉換成 KK 音標，念法在 `apps/backend/src/main/resources/transcription/cmudict.dict` 找得到或列在標示檔檔頭的「# 更正：」「# 補上：」，同一個字的標示互不相同，同一個字不同時列在標示檔與更正清單；（2）與（3）只使用測試用的資料庫；以 `apps/backend` 的 `mvn -q test -Dtest=TranscriptionFailureTest,KkDataTest` 執行，不符時修正產品程式
  - 📎 必讀：`spec.md › NFR-004` — 無法取得標音時要照常可用的範圍以此為準
  - 📎 必讀：`research.md › R-01、R-02` — 標示檔與更正清單的條件、查詢失敗時的處理以此為準
  - 📎 必讀：`data-correctness.md › 程式順序 › 動作 3：啟動時更新標音` — 先做什麼、後做什麼與失敗時的處理以此為準
  - 📎 必讀：`data/data-model.dbml › Project linguaflow › 交易邊界 › 啟動時更新標音` — 交易範圍與同時做時的保護以此為準
  - 📎 必讀：`data-migration.md › 既有資料的處理` — 更新失敗時保留的內容以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [x] T185 建立 `apps/backend/src/test/java/linguaflow/settings/VoiceChoiceConcurrencyTest.java`：以 JUnit 讓兩個請求同時第一次為同一種學習語言選擇不同的語音，兩個請求都成功，只留下一筆，內容是其中一個完整的選擇，語音的識別與名稱不會混在一起；重複送出相同的選擇時內容不變；只使用測試用的資料庫；以 `apps/backend` 的 `mvn -q test -Dtest=VoiceChoiceConcurrencyTest` 執行，不符時修正產品程式
  - 📎 必讀：`spec.md › FR-017` — 每種學習語言保存一個選擇以此為準
  - 📎 必讀：`data-correctness.md › 程式順序 › 動作 1：選擇語音` — 先做什麼、後做什麼以此為準
  - 📎 必讀：`data/data-model.dbml › Project linguaflow › 交易邊界 › 選擇語音` — 交易範圍與同時做時的保護以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T186 修改 `tests/e2e/perf/review.spec.ts`：以假的本機語音各量測 20 次按下單字卡片與解釋面板的發音到開始念的時間，95% 以上要在 1 秒內；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts review.spec.ts` 執行，不符時失敗並修正產品程式，把結果寫進 `tests/e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-001、SC-002` — 時限與比例以此為準
  - 📎 必讀：`research.md › R-06` — 兩端假的發音的用法以此為準
- [X] T187 建立 `tests/e2e/perf/panelWaiting.spec.ts`：AI 解釋 3 秒後回來、滑鼠全程在解釋面板與字幕以外，重複 10 次，提早關閉要是 0 次、看得到解釋要是 10 次；請 AI 解釋時影片正在播放、等待中插入廣告、廣告結束後正片自己接著播放時，面板維持開啟，之後使用者暫停再播放才關閉；請求時影片是暫停的，播放後立即關閉；另外確認回來的時間、語音清單、念的內容與使用的語音都由測試指定與讀取，不依賴電腦裝了哪些語音；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts panelWaiting.spec.ts` 執行，不符時失敗並修正產品程式，把結果寫進 `tests/e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-006、SC-001` — 可在測試中指定的內容與次數以此為準
  - 📎 必讀：`research.md › R-05、R-06` — 等待期間的規則與測試的做法以此為準
- [X] T188 建立 `tests/e2e/perf/transcription.spec.ts`：（1）用正式的標音資料啟動一個新的測試資料庫，量測第一次啟動寫入全部標音與第二次啟動不必寫入的時間；（2）執行時下載英文字幕詞頻表最常用的 3,000 個單字，逐一以 `GET /api/transcription` 查詢，95% 以上要有 KK 音標，詞頻表不放進 repo 與產品；（3）第二次啟動與查詢期間沒有連到本機以外的請求，下載詞頻表除外；只使用測試用的資料庫，不得連到使用者的資料庫；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts transcription.spec.ts` 執行，把兩個時間、覆蓋率與缺少的單字寫進 `tests/e2e/perf/README.md`，覆蓋率不足時失敗並修正轉換或查詢的程式
  - 📎 必讀：`spec.md › SC-003、SC-005` — 覆蓋率與不得傳送到外部的要求以此為準
  - 📎 必讀：`research.md › R-01、R-02、R-06` — 詞頻表的來源、第一次啟動要量測的時間與量測方式以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準
- [X] T189 修改 `tests/e2e/perf/interfaceLayout.spec.ts` 與 `tests/e2e/perf/reviewNarrow.spec.ts`：網站加入設定頁的語音區塊（一般、線上語音、找不到選的語音、沒有語音、展開的步驟與問答、儲存失敗）、單字卡片與單字庫的多種標音，插件加入解釋面板的發音、三種說明與多種標音；5 種內建語言的文字都完整顯示、沒有被切掉或蓋住其他內容（例外：收合的原生語音選單放不下選中項目的全部文字，展開的清單看得到全名），網站寬 720 與 390 像素時每個操作都看得到而且能按，播放器縮小時解釋面板的每一項都捲得到；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts interfaceLayout.spec.ts reviewNarrow.spec.ts` 執行，修正找到的版面問題
  - 📎 必讀：`spec.md › NFR-005` — 符合設計系統與介面文字隨介面語言顯示的要求以此為準
  - 📎 必讀：`ui/DESIGN.md › 發音按鈕、標音` — 發音按鈕、標音與語音設定的樣式以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-01 插件：解釋面板（等待 AI 解釋時維持開啟與不換詞、發音按鈕與它的說明、標音）` — 解釋面板的狀態與縮小時的捲動以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-02 網站：複習頁（卡片正面與背面的標音、以選的語音發音）` — 單字卡片的狀態以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-03 網站：單字庫頁（展開的解釋改用 KK 音標）` — 單字庫解釋的狀態以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-04 網站：設定頁（語音的選單、試聽、儲存、新增語音的提問與步驟、沒有語音與選的語音不見時的說明）` — 設定頁的狀態以此為準
- [X] T190 建立 `tests/e2e/perf/panelRefresh.spec.ts`：（1）連續兩次取得語音的選擇，較早開始的一次較晚回來時不採用，按「發音」使用較新的語音；（2）影片分頁一直看得到，只有視窗重新取得焦點時，會重新取得語音的選擇，下一次按「發音」使用新的語音；取得失敗時沿用上一次的語音；（3）標音第一次取得失敗後，按查詢失敗的「重試」或設定取得後重新查詢時再取得一次並顯示，已經取得過的不再取；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts panelRefresh.spec.ts` 執行，不符時失敗並修正產品程式，把結果寫進 `tests/e2e/perf/README.md`
  - 📎 必讀：`spec.md › NFR-004、SC-004` — 標音失敗時照常可用與使用所選語音的比例以此為準
  - 📎 必讀：`research.md › R-02、R-03、R-06` — 再取得的條件、重新取得的時機與假的發音的用法以此為準
  - 📎 必讀：`data-correctness.md › 程式順序 › 動作 5：插件取得語音選擇` — 丟掉結果的條件以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄與檔案位置以此為準

## Phase 62：Polish

- [X] T191 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `packages/core`、`apps/extension`、`apps/website` 與 `tests/e2e` 的程式碼問題
- [X] T192 執行 `npm run build -w apps/website`、`npm run build -w extension`、`npm run build:test -w extension` 與 `apps/backend` 的 `mvn -q -DskipTests package`，修正建置錯誤
- [X] T193 執行 `apps/backend` 的 `mvn -q test -Dtest=LayerRulesTest` 與根目錄的 `npm run arch`，修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 63：Verify

- [X] T194 [驗證] 執行所有端點的完整測試並與上次結果比對
