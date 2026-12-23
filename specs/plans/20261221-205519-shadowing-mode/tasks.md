---

description: "LinguaFlow 跟讀模式的實作任務清單"
---

# 任務：LinguaFlow 跟讀模式

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

- [X] T001 在 `apps/extension/package.json` 的 dependencies 加上 `to-words@^7.7.4`，其餘相依與 scripts 不變；在根目錄執行 `npm install` 成功並更新 `package-lock.json`；在 `THIRD_PARTY_LICENSES.md` 加上 `to-words` 的名稱、版本、來源與授權
  - 📎 必讀：`techstack.md › 套件安裝清單` — `apps/extension` 的 dependencies 與版本以此為準，不得增列清單以外的套件
  - 📎 必讀：`techstack.md › 插件 › 數字的文字寫法` — `to-words` 的用途以此為準
  - 📎 必讀：`research.md › R-04` — 選用 `to-words` 的理由與授權以此為準

## Phase 2：Foundational

- [X] T002 在 `apps/backend/src/main/resources/application.yml` 的 `spring.flyway` 加入 `out-of-order: true`，其餘設定不變，讓版號較早、較晚合併的遷移可以補跑；以 `mvn -f apps/backend/pom.xml spring-boot:run` 啟動時 Flyway 不報錯
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 後端設定檔與 Flyway 遷移的位置以此為準
- [X] T003 建立 `apps/backend/src/main/resources/db/migration/V20261222150508__create_shadowing_records.sql` 的遷移骨架：檔頭以註解寫出所屬 plan `20261221-205519-shadowing-mode` 與遷移步驟 1（在 `${user_schema}` 建立 `shadowing_records`），內容暫時沒有 DDL；資料表由 `database/跟讀句數.feature` 的綠燈填入；Flyway 執行這個版本後成功
  - 📎 必讀：`data-migration.md › 遷移步驟` — 這次遷移的步驟與 schema 以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 遷移檔的位置以此為準
- [X] T004 修改 `apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`：`CONTEXTS` 加入 `shadowing`，讓既有的檢查涵蓋新的限界上下文：（1）`linguaflow.shadowing.adapter..` → `linguaflow.shadowing.application..` → `linguaflow.shadowing.domain..` 的依賴方向，反方向的引用失敗；（2）`..domain..` 不引用 `org.springframework..`、`jakarta.persistence..`、`com.fasterxml.jackson..`；（5）`shadowing` 與 `settings`、`lookup`、`vocabulary`、`studytime` 之間只經對方的 `..application..` 引用且沒有循環；只建立檢查、不撰寫業務程式；以 `mvn -f apps/backend/pom.xml test -Dtest=LayerRulesTest` 執行並在空的 `shadowing` 目錄上通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — `shadowing` 上下文的分層目錄、上下文依賴與 `shadowing` 只依賴 `settings` 以此為準
- [X] T005 修改 `eslint.config.js` 的架構規則：`restrictedGlobals` 加入 `navigator`、`SpeechRecognition`、`webkitSpeechRecognition`，讓 `apps/extension/src/domain/`、`apps/extension/src/application/` 與 `packages/core/src/` 不能直接使用麥克風與語音辨識的瀏覽器 API；保留既有的檢查：（1）`apps/extension/src/{adapter,ui}` → `application` → `domain` 的依賴方向；（3）`apps/extension/src/{domain,application}` 與 `packages/core/src` 不引用 `react`、`wxt`、`chrome`／`browser` 全域物件與 DOM 型別；（4）`packages/core/src` 不引用 `apps/extension/`、`apps/website/`，`apps/website/src` 沒有 `domain/`、`application/`；只建立檢查、不撰寫業務程式；以根目錄的 `npm run arch` 執行並通過
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 插件的分層目錄，以及 `navigator.mediaDevices`、`SpeechRecognition` 只能在 `adapter/` 使用的規則以此為準
- [X] T006 以 `specs/truth/ui/tokens.css` 更新 `apps/extension/src/ui/styles/tokens.css` 與 `apps/website/src/ui/styles/tokens.css`：加上 `--color-caption-record`、`--color-caption-danger`，並同步 `--color-danger`、`--color-counter-bg`、`--text-stat`、`--radius-pill` 的值與用途註解；不新增任何元件與畫面
  - NFR 約束：NFR-009
  - 📎 必讀：`ui/prototype/extension-video.html › <style>` — 插件的設計代幣與全域樣式以此為準
  - 📎 必讀：`ui/prototype/home.html › <style>` — 網站的設計代幣與全域樣式以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 設計代幣的來源與插件、網站共用的約定以此為準
  - 📎 必讀：`spec.md › NFR-009` — 符合產品設計系統的要求以此為準
- [X] T007 修改 `tests/e2e/support/fakeYoutube.ts`：假頁面在 `document` 的冒泡階段監聽 `keydown`，按下 `Space`（`event.code` 為 `Space`）時切換播放，焦點在 YouTube 自己的按鈕上時同樣切換；插件在捕獲階段呼叫 `stopImmediatePropagation()` 時假頁面不得切換；既有的 `k` 鍵、點擊切換播放、劇院與全螢幕按鈕不變；不撰寫任何 step definitions 與 Driver
  - NFR 約束：NFR-011
  - 📎 必讀：`research.md › R-06、R-08` — 跟讀攔下 `Space` 的方式與假頁面要補的行為以此為準
  - 📎 必讀：`techstack.md › 測試 › 假 YouTube 頁面` — 假頁面的範圍以此為準
  - 📎 必讀：`spec.md › NFR-011` — 不連線真實 YouTube、重複結果一致的要求以此為準
- [X] T008 建立插件測試版的假麥克風與假語音辨識：依主圖建立 `apps/extension/src/application/port/Microphone.ts` 與 `apps/extension/src/application/port/SpeechRecognizer.ts` 的介面（只有型別，沒有實作）；建立 `apps/extension/src/adapter/platform-test/fakeMicrophone.ts` 與 `apps/extension/src/adapter/platform-test/fakeSpeechRecognizer.ts`，由 `apps/extension/src/adapter/platform-test/testControl.ts` 的 `microphone`、`speech` 兩個 target 控制：權限回應（允許、拒絕、尚未詢問）、有沒有麥克風、錄音中拔除、依時間傳回的文字、開始 8 秒沒有聲音時的 `no-speech`、連線中斷與恢復、不支援的語言，以及開始與停止錄音的次數，計時一律使用 `apps/extension/src/adapter/platform-test/fakeClock.ts`；在 `apps/extension/src/adapter/platform-test/index.ts` 匯出 `createMicrophone`、`createSpeechRecognizer`；正式版的 `apps/extension/src/adapter/platform/index.ts` 由 `frontend/跟讀錄音.feature` 的綠燈補上；不撰寫任何業務程式、step definitions 與 Driver；`npm run build:test -w extension` 成功
  - NFR 約束：NFR-011
  - 📎 必讀：`research.md › R-01、R-02、R-08` — 實測到的麥克風與辨識行為、`no-speech` 的時間與假模組要能設定的項目以此為準
  - 📎 必讀：`techstack.md › 測試 › 插件測試版` — 測試版要替換的假模組以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › Microphone、SpeechRecognizer` — 兩個 port 的操作名稱以此為準
  - 📎 必讀：`spec.md › NFR-011` — 不使用真實麥克風與真實語音辨識服務的要求以此為準
- [X] T009 準備前端測試的固定資料：新增 `tests/e2e/fixtures/videos/harbor-walk.json`、`tests/e2e/fixtures/videos/music-break.json`、`tests/e2e/fixtures/videos/cairo-morning.json`、`tests/e2e/fixtures/videos/dog-park.json`、`tests/e2e/fixtures/videos/kyoto-walk.json`、`tests/e2e/fixtures/videos/quiet-morning.json`，內容（音軌語言、字幕語言與種類、每個字的時間、說話停頓、兩個字以下的短句、只有 `[Music]` 的字幕）依各 frontend feature 的 `# 預設值：` 註解；在 `tests/e2e/fixtures/videos/morning-talk.json`、`tests/e2e/fixtures/videos/store-story.json` 等既有影片補上起點「觀看英文影片」預設值註解寫出的影片原音；在 `tests/e2e/fixtures/translations.json` 加上這些字幕句的繁體中文翻譯；所有影片都能由 `tests/e2e/support/fakeYoutube.ts` 載入
  - 📎 必讀：`features/frontend/dsl.md › 系統處於 {前置狀態}` — 每部影片的測試內容以此句型與各 feature 的預設值註解為準
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ 起點「觀看英文影片」的預設值註解` — 既有影片要補上的原音與跟讀預設值以此為準
  - 📎 必讀：`research.md › R-08` — 說話停頓、短句與只有音效說明的字幕資料以此為準

## Phase 3：frontend/跟讀.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-16、AC-17、AC-20

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`、`ShadowingResult.ts`、`ShadowingAction.ts`、`ShadowingCondition.ts`、`TranslationStatus.ts`、`DisplaySentence.ts`，`apps/extension/src/application/Shadowing.ts`、`BilingualSubtitle.ts`、`HoverPause.ts`、`VocabularyMarker.ts`，`apps/extension/src/application/port/ShadowingScreen.ts`、`Playback.ts`、`SubtitleScreen.ts`，`packages/core/src/application/port/ShadowingStatus.ts`，`packages/core/src/application/ExplanationView.ts`、`VocabularyCollector.ts`，`apps/extension/src/adapter/youtube/YouTube.ts`、`controlBar.ts`、`shadowingKeys.ts`，`apps/extension/src/entrypoints/content/index.tsx`，`apps/extension/src/ui/PluginUi.ts`、`ControlBar.tsx`、`ShadowingButton.tsx`、`ShadowingPrompt.tsx`、`ShadowingResultView.tsx`、`strings.ts`，`apps/extension/src/ui/styles/controls.css`、`shadowing.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Shadowing、ShadowingSentence、ShadowingResult、ShadowingAction、ShadowingCondition、ShadowingStatus、ShadowingScreen、ShadowingButton、TranslationStatus、BilingualSubtitle、Playback、SubtitleScreen、DisplaySentence、HoverPause、ExplanationView、VocabularyMarker、YouTube、PluginUi` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/設定/api_settings.yaml › getSettings` — 判斷跟讀能不能使用時取得當前學習語言的 API 以此為準
- `research.md › R-05、R-06` — 逐句停下的狀態機、停下的時間點、分辨使用者的操作，以及按鍵攔截與螢幕閱讀器的做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T010 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：撰寫 45 條 Rule、60 個 Example 的 step definitions 與 Driver，確認因播放器控制列沒有 `ext-shadowing-switch` 而失敗
- [X] T011 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：在控制列的插件開關與設定按鈕之間加上以圖示表示的「跟讀」（`ShadowingButton`），以 `Shadowing` 狀態機實作開啟條件與不能使用的原因、從目前這一句開頭播放、依 `ShadowingSentence` 的範圍與停下時間點逐句停下（短句併入、略過沒有對白的字幕）、停下時以提示與帶按鍵標示的按鈕列取代字幕、重播、對答案顯示原文與翻譯（翻譯失敗時顯示「翻譯失敗」）、合併下一句與跳過這句的播放、在捕獲階段攔下跟讀的按鍵、跟讀開啟時字幕不顯示原文與翻譯、不能開啟解釋面板與加入單字、不依單字庫標色、不介入滑鼠暫停，以及暫停作用與關閉插件開關時的處理；開始錄音時只經 `Microphone` 要求權限，讓 feature 通過
- [X] T012 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature`：整理`Shadowing` 狀態機、`ShadowingSentence` 的範圍計算、按鍵攔截、跟讀畫面元件與 step，不改變行為

## Phase 4：backend/雙語字幕.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T013 [紅燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T014 [綠燈] 範疇：`specs/truth/features/backend/雙語字幕.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T015 [重構] 範疇：`specs/truth/features/backend/雙語字幕.feature`：整理測試資料清除與 step，不改變行為

## Phase 5：frontend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/adapter/youtube/controlBar.ts`，`apps/extension/src/ui/ControlBar.tsx`、`SwitchButton.tsx`、`SettingsButton.tsx`、`ShadowingButton.tsx`、`PluginTooltip.tsx`、`strings.ts`，`apps/extension/src/ui/styles/controls.css`，`tests/e2e/support/db.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › PluginUi、ShadowingButton、YouTube` — 這個範疇要實作的類別與操作名稱以此為準
- `research.md › R-06` — 控制列插入點與按鈕的鍵盤操作以此為準
- `spec.md › NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 控制列元件與測試資料清除的位置以此為準

- [X] T016 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：撰寫 24 條 Rule、35 個 Example 的 step definitions，確認因控制列沒有包住插件開關、「跟讀」與設定按鈕的 `ext-plugin-group`，且句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T017 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：把插件開關、「跟讀」與設定按鈕依序包進同一組外框，放在控制列右側、YouTube 自己的按鈕左邊，三個按鈕同高，滑鼠移入或聚焦時顯示插件說明文字，讓 feature 通過
- [X] T018 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：整理插件按鈕組、說明文字元件與 step，不改變行為

## Phase 6：database/跟讀句數.feature

**驗收 AC**：無

**NFR 約束**：NFR-007

**預計修改**：`apps/backend/src/main/resources/db/migration/V20261222150508__create_shadowing_records.sql`

**📎 必讀**：

- `spec.md › NFR-007` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 遷移檔的位置以此為準

- [X] T019 [紅燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions 與資料表 Driver，確認因 `shadowing_records` 資料表尚未建立而失敗
- [X] T020 [綠燈] 範疇：`specs/truth/features/database/跟讀句數.feature`：在 `V20261222150508__create_shadowing_records.sql` 建立 `shadowing_records` 的欄位、主鍵與 `ix_shadowing_records_language_date`，讓 feature 通過
- [X] T021 [重構] 範疇：`specs/truth/features/database/跟讀句數.feature`：整理`V20261222150508__create_shadowing_records.sql` 與資料表 Driver，不改變行為

## Phase 7：backend/跟讀句數.feature

**驗收 AC**：AC-09、AC-10、AC-11、AC-18

**NFR 約束**：NFR-007、NFR-011

**預計修改**：`apps/backend/src/main/java/linguaflow/shadowing/domain/ShadowingRecord.java`、`ShadowingRecordRepository.java`，`apps/backend/src/main/java/linguaflow/shadowing/application/SubmitShadowingRecords.java`、`GetShadowingSummary.java`，`apps/backend/src/main/java/linguaflow/shadowing/application/port/ShadowingHistory.java`，`apps/backend/src/main/java/linguaflow/shadowing/adapter/ShadowingController.java`、`JdbcShadowingRecordRepository.java`、`JdbcShadowingHistory.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingRecord、ShadowingHistory、StatisticsPeriod、LinguaFlowService` — 這個範疇要實作的類別與操作名稱以此為準
- `data/跟讀句數.dbml › Table shadowing_records` — 跟讀紀錄的欄位、主鍵與索引以此為準
- `data/data-model.dbml › Project linguaflow › 交易邊界 › 收下一批跟讀紀錄` — 收下一批紀錄的交易範圍與重送的處理以此為準
- `research.md › R-07` — 以識別碼略過重送、依期間即時計數的做法以此為準
- `spec.md › NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — `shadowing` 上下文的分層目錄與上下文依賴以此為準

- [X] T022 [紅燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：撰寫 6 條 Rule、10 個 Example 的 step definitions 與 Driver，確認因 `POST /api/shadowing/records` 回 404 而失敗
- [X] T023 [綠燈] 範疇：`specs/truth/features/backend/跟讀句數.feature`：新增 `shadowing` 上下文：`POST /api/shadowing/records` 以識別碼略過已收下的紀錄並回覆每一筆的收件結果，`GET /api/shadowing` 以當前學習語言依期間計數、計數全部紀錄，紀錄依送出時帶的當地日期歸類，讓 feature 通過
- [X] T024 [重構] 範疇：`specs/truth/features/backend/跟讀句數.feature`：整理`shadowing` 上下文的用例、唯讀查詢與 step，不改變行為

## Phase 8：frontend/跟讀錄音.feature

**驗收 AC**：AC-04、AC-05、AC-06、AC-19

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/AnswerComparison.ts`、`ShadowingResult.ts`、`SelfCheckReason.ts`、`RecordingStatus.ts`，`apps/extension/src/application/Recording.ts`、`Shadowing.ts`，`apps/extension/src/application/port/ShadowingScreen.ts`，`apps/extension/src/adapter/microphone/BrowserMicrophone.ts`，`apps/extension/src/adapter/speech/webspeech/WebSpeechRecognizer.ts`，`apps/extension/src/adapter/platform/index.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/ui/PluginUi.ts`、`ShadowingPrompt.tsx`、`ShadowingResultView.tsx`、`RecordingIndicator.tsx`、`strings.ts`，`apps/extension/src/ui/styles/shadowing.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Recording、Microphone、BrowserMicrophone、SpeechRecognizer、WebSpeechRecognizer、AnswerComparison、ShadowingResult、SelfCheckReason、RecordingStatus、Shadowing、ShadowingScreen、PluginUi` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/跟讀句數/api_shadowing_records.yaml › submitShadowingRecords` — 對過答案的句子送出跟讀紀錄的 API 與內容以此為準
- `contracts/paths/跟讀句數/api_shadowing.yaml › getShadowingSummary` — 確認紀錄已送到服務時讀取的 API 以此為準
- `research.md › R-01、R-02、R-03、R-04` — 麥克風與語音辨識、錄音的續接與 60 秒停止、辨識語言的對照，以及可接受寫法與對應的比對做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T025 [紅燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：撰寫 33 條 Rule、42 個 Example 的 step definitions 與 Driver，確認因按「開始錄音」並允許麥克風後影片畫面沒有 `ext-recording` 而失敗
- [X] T026 [綠燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：以 `Recording` 實作按下才錄音、要求權限後直接開始、沒有聲音時續接、60 秒自動停止與停止後重新錄音，影片右下角顯示紅點與已錄時間；以 `AnswerComparison` 依可接受寫法（數字、幣別、時間、縮寫與寫法不同的字）對應原文，對答案時先顯示原文與翻譯，再以底線標出沒辨識到的字並顯示聽到的內容；拒絕麥克風、沒有麥克風、拔除、辨識服務中斷或不支援當前學習語言時立刻停止錄音並說明改成自己核對的原因，恢復後可重新錄音；新增正式版的 `BrowserMicrophone`、`WebSpeechRecognizer` 與它們的工廠；對過答案的句子只以識別碼、語言與日期送出跟讀紀錄，錄音與辨識文字不送給服務，讓 feature 通過
- [X] T027 [重構] 範疇：`specs/truth/features/frontend/跟讀錄音.feature`：整理`Recording` 的續接與計時、`AnswerComparison` 的可接受寫法、錄音指示與結果元件與 step，不改變行為

## Phase 9：frontend/合併下一句.feature

**驗收 AC**：AC-07、AC-08、AC-14

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`、`ShadowingResult.ts`，`apps/extension/src/application/Shadowing.ts`，`apps/extension/src/ui/ShadowingPrompt.tsx`、`ShadowingResultView.tsx`、`strings.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Shadowing、ShadowingSentence、ShadowingResult、ShadowingAction、PluginUi` — 這個範疇要實作的類別與操作名稱以此為準
- `research.md › R-05` — 合併後的跟讀句範圍與停下時間點以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T028 [紅燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：撰寫 10 條 Rule、22 個 Example 的 step definitions，確認因按「合併下一句」後跟讀結果只顯示原本那一句的原文與翻譯而失敗
- [X] T029 [綠燈] 範疇：`specs/truth/features/frontend/合併下一句.feature`：按「合併下一句」時把下一句併入目前的跟讀句並接著播放，停下後的重播、錄音與對答案涵蓋合併後的每一句，結果逐句列出原文與翻譯，沒有下一句時按鈕不能按，讓 feature 通過
- [X] T030 [重構] 範疇：`specs/truth/features/frontend/合併下一句.feature`：整理`ShadowingSentence` 的合併範圍、結果的逐句顯示與 step，不改變行為

## Phase 10：frontend/跟讀句數.feature

**驗收 AC**：AC-09、AC-10、AC-11、AC-18

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/ShadowingCounter.ts`、`ShadowingRecord.ts`，`apps/extension/src/application/Shadowing.ts`、`UnsentShadowing.ts`、`StudyTimer.ts`，`apps/extension/src/application/port/ShadowingSink.ts`、`ShadowingStore.ts`，`apps/extension/src/adapter/api/LinguaFlowService.ts`，`apps/extension/src/adapter/messaging/backgroundShadowing.ts`，`apps/extension/src/adapter/storage/pendingStore.ts`，`apps/extension/src/entrypoints/background.ts`，`packages/core/src/domain/ShadowingHistory.ts`、`StatisticsPeriod.ts`，`apps/website/src/adapter/api/shadowingApi.ts`，`apps/website/src/ui/Website.ts`、`strings.ts`，`apps/website/src/ui/pages/HomePage.tsx`、`HomePage.module.css`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingCounter、ShadowingRecord、ShadowingSink、ShadowingStore、UnsentShadowing、ShadowingHistory、StatisticsPeriod、StudyTimer、LinguaFlowService、Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/跟讀句數/api_shadowing_records.yaml › submitShadowingRecords` — 送出與補送跟讀紀錄的 API、批次上限與收件結果以此為準
- `contracts/paths/跟讀句數/api_shadowing.yaml › getShadowingSummary` — 首頁取得期間跟讀句數與總跟讀句數的 API 以此為準
- `contracts/paths/學習時間/api_study-time.yaml › getStudyTimeSummary` — 首頁與跟讀句數使用同一組期間的學習時間 API 以此為準
- `research.md › R-07` — 計入的時機、背景服務的暫存與定時補送以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 插件、`packages/core/` 與網站的目錄對照以此為準

- [X] T031 [紅燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：撰寫 11 條 Rule、12 個 Example 的 step definitions 與 Driver，確認因網站首頁沒有 `web-shadowing-count` 與 `web-shadowing-total` 而失敗
- [X] T032 [綠燈] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：以 `ShadowingCounter` 只計入念出聲並對過答案、離開前同一句（含合併與拖到合併範圍內的句子）只計一次的句子，計入後交給背景服務以 `UnsentShadowing` 暫存並於寫入後、每 30 秒與瀏覽器啟動時補送，服務恢復後補記且不重複；跟讀停下的時間不計入學習時間；網站首頁的「學習時間與跟讀」卡片顯示總學習時數、總跟讀句數與該期間的學習時間和跟讀句數，只計入當前學習語言，讓 feature 通過
- [X] T033 [重構] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：整理`ShadowingCounter` 的計入、背景服務的暫存與補送、首頁卡片元件與 step，不改變行為

## Phase 11：backend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-007、NFR-011

**預計修改**：`apps/backend/src/main/java/linguaflow/shadowing/application/GetShadowingSummary.java`，`apps/backend/src/main/java/linguaflow/shadowing/adapter/ShadowingController.java`，`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingHistory、Settings` — 這個範疇要實作的類別與操作名稱以此為準
- `research.md › R-07` — 跟讀句數取自當前學習語言的做法以此為準
- `spec.md › NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — `shadowing` 依賴 `settings` 的方式與測試資料清除的位置以此為準

- [X] T034 [紅燈] 範疇：`specs/truth/features/backend/設定.feature`：撰寫 12 條 Rule、13 個 Example 的 step definitions，確認因尚未選擇學習語言時 `GET /api/shadowing` 沒有回覆 `language` 為 null，且句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T035 [綠燈] 範疇：`specs/truth/features/backend/設定.feature`：讓 `GET /api/shadowing` 在尚未選擇學習語言時回覆沒有當前學習語言，其餘設定的行為不變，讓 feature 通過
- [X] T036 [重構] 範疇：`specs/truth/features/backend/設定.feature`：整理`GetShadowingSummary` 取得當前學習語言的流程與 step，不改變行為

## Phase 12：frontend/設定.feature

**驗收 AC**：AC-12、AC-13、AC-15

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`apps/extension/src/domain/ShadowingCondition.ts`、`ShadowingSentence.ts`、`AnswerComparison.ts`，`apps/extension/src/application/Shadowing.ts`，`apps/extension/src/adapter/tokenizer/kuromoji/kuromojiTokenizer.ts`，`apps/extension/src/ui/ShadowingButton.tsx`、`strings.ts`，`apps/website/src/ui/pages/HomePage.tsx`，`tests/e2e/support/db.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingCondition、ShadowingSentence、AnswerComparison、Shadowing、ShadowingButton、JapaneseTokenizer、Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/設定/api_settings.yaml › getSettings` — 取得當前學習語言的 API 以此為準
- `contracts/paths/跟讀句數/api_shadowing.yaml › getShadowingSummary` — 尚未選擇學習語言時首頁讀到的跟讀句數回應以此為準
- `research.md › R-03、R-04、R-05` — 辨識語言的對照、以詞比對沒辨識到的內容，以及以詞判斷太短的句子的做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T037 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature`：撰寫 20 條 Rule、27 個 Example 的 step definitions，確認因學習語言是日文時跟讀仍以空格判斷太短的句子、對答案沒有逐詞標出沒辨識到的內容，「跟讀」同時有好幾個條件不成立時沒有只說明最前面的一個，且句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T038 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature`：學習語言不以空格分隔單字時，跟讀以日文斷詞的詞判斷太短的句子、對答案逐詞標出沒辨識到的內容；音軌或字幕不是當前學習語言時「跟讀」不能開啟，並依條件順序只說明最前面一個不成立的條件；尚未選擇學習語言時首頁不顯示跟讀句數與總跟讀句數，讓 feature 通過
- [X] T039 [重構] 範疇：`specs/truth/features/frontend/設定.feature`：整理`ShadowingCondition` 的條件順序、以詞計算的短句與比對和 step，不改變行為

## Phase 13：backend/網站導覽.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T040 [紅燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：撰寫 1 條 Rule、3 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T041 [綠燈] 範疇：`specs/truth/features/backend/網站導覽.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T042 [重構] 範疇：`specs/truth/features/backend/網站導覽.feature`：整理測試資料清除與 step，不改變行為

## Phase 14：frontend/網站導覽.feature

**驗收 AC**：無

**NFR 約束**：NFR-009、NFR-011

**預計修改**：`apps/website/src/ui/pages/HomePage.tsx`、`HomePage.module.css`，`tests/e2e/support/db.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website` — 這個範疇要實作的類別與操作名稱以此為準
- `contracts/paths/跟讀句數/api_shadowing.yaml › getShadowingSummary` — 首頁總跟讀句數的來源以此為準
- `spec.md › NFR-009、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 網站頁面與測試資料清除的位置以此為準

- [X] T043 [紅燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：撰寫 12 條 Rule、21 個 Example 的 step definitions，確認因首頁的計數器窗仍是這段期間的學習時間 `web-time-counter`，沒有總學習時數 `web-time-total-hours`、`web-time-total-minutes` 與總跟讀句數 `web-shadowing-total-counter`，且句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T044 [綠燈] 範疇：`specs/truth/features/frontend/網站導覽.feature`：首頁的計數器窗改為顯示總學習時數（時、分兩個小窗）與總跟讀句數，以打字機字顯示，移除這段期間學習時間的計數器窗，讓 feature 通過
- [X] T045 [重構] 範疇：`specs/truth/features/frontend/網站導覽.feature`：整理首頁計數器元件、樣式與 step，不改變行為

## Phase 15：database/加入單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 資料庫測試資料清除的位置以此為準

- [X] T046 [紅燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T047 [綠燈] 範疇：`specs/truth/features/database/加入單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T048 [重構] 範疇：`specs/truth/features/database/加入單字庫.feature`：整理資料庫測試資料清除與 step，不改變行為

## Phase 16：backend/加入單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T049 [紅燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：撰寫 19 條 Rule、23 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T050 [綠燈] 範疇：`specs/truth/features/backend/加入單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T051 [重構] 範疇：`specs/truth/features/backend/加入單字庫.feature`：整理測試資料清除與 step，不改變行為

## Phase 17：frontend/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-008、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T052 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：撰寫 21 條 Rule、22 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識，句型「等待 {秒數} 秒」的 step 尚未改寫而失敗
- [X] T053 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T054 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 18：backend/匯入辭典.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T055 [紅燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：撰寫 4 條 Rule、5 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T056 [綠燈] 範疇：`specs/truth/features/backend/匯入辭典.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T057 [重構] 範疇：`specs/truth/features/backend/匯入辭典.feature`：整理測試資料清除與 step，不改變行為

## Phase 19：frontend/匯入辭典.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T058 [紅燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T059 [綠燈] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T060 [重構] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 20：database/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 資料庫測試資料清除的位置以此為準

- [X] T061 [紅燈] 範疇：`specs/truth/features/database/學習時間.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、句型「資料庫拒絕這次寫入，因為 {原因}」的 step 尚未改寫而失敗
- [X] T062 [綠燈] 範疇：`specs/truth/features/database/學習時間.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T063 [重構] 範疇：`specs/truth/features/database/學習時間.feature`：整理資料庫測試資料清除與 step，不改變行為

## Phase 21：backend/學習時間.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T064 [紅燈] 範疇：`specs/truth/features/backend/學習時間.feature`：撰寫 9 條 Rule、10 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、句型「查看前一個期間」的 step 尚未分開保存學習時間與跟讀句數的起訖而失敗
- [X] T065 [綠燈] 範疇：`specs/truth/features/backend/學習時間.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T066 [重構] 範疇：`specs/truth/features/backend/學習時間.feature`：整理測試資料清除、期間的起訖與 step，不改變行為

## Phase 22：frontend/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-002、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T067 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：撰寫 13 條 Rule、16 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T068 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T069 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 23：backend/整體品質要求.feature

**驗收 AC**：無

**NFR 約束**：NFR-007、NFR-011

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `spec.md › NFR-007、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T070 [紅燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「從其他裝置連線讀取 {資料}」的 step 還不能讀取「跟讀句數」，且句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T071 [綠燈] 範疇：`specs/truth/features/backend/整體品質要求.feature`：確認 `GET /api/shadowing` 與其他 API 一樣只接受這台電腦的連線、不新增產品程式，讓 feature 通過
- [X] T072 [重構] 範疇：`specs/truth/features/backend/整體品質要求.feature`：整理從其他裝置連線的 step，不改變行為

## Phase 24：backend/查詢解釋.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T073 [紅燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：撰寫 8 條 Rule、11 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T074 [綠燈] 範疇：`specs/truth/features/backend/查詢解釋.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T075 [重構] 範疇：`specs/truth/features/backend/查詢解釋.feature`：整理測試資料清除與 step，不改變行為

## Phase 25：frontend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-008、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T076 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：撰寫 46 條 Rule、56 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識，句型「滑鼠移到單字 {文字} 上」與「等待 {秒數} 秒」的 step 尚未改寫而失敗
- [X] T077 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T078 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：整理前端測試資料清除與滑鼠移動的 step，不改變行為

## Phase 26：frontend/滑鼠暫停.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-008、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T079 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：撰寫 8 條 Rule、8 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T080 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T081 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 27：database/管理單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/database/drivers/shared/DatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 資料庫測試資料清除的位置以此為準

- [X] T082 [紅燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T083 [綠燈] 範疇：`specs/truth/features/database/管理單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T084 [重構] 範疇：`specs/truth/features/database/管理單字庫.feature`：整理資料庫測試資料清除與 step，不改變行為

## Phase 28：backend/管理單字庫.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T085 [紅燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：撰寫 15 條 Rule、18 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T086 [綠燈] 範疇：`specs/truth/features/backend/管理單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T087 [重構] 範疇：`specs/truth/features/backend/管理單字庫.feature`：整理測試資料清除與 step，不改變行為

## Phase 29：frontend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-008、NFR-010、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-001、NFR-008、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T088 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：撰寫 30 條 Rule、35 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T089 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T090 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 30：backend/詞彙量.feature

**驗收 AC**：無

**預計修改**：`apps/backend/src/test/java/linguaflow/backend/drivers/shared/TestDatabaseDriver.java`

**📎 必讀**：

- `plan.md › 原始碼（repo 根目錄）` — 測試資料清除的位置以此為準

- [X] T091 [紅燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records` 而失敗
- [X] T092 [綠燈] 範疇：`specs/truth/features/backend/詞彙量.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T093 [重構] 範疇：`specs/truth/features/backend/詞彙量.feature`：整理測試資料清除與 step，不改變行為

## Phase 31：frontend/詞彙量.feature

**驗收 AC**：無

**NFR 約束**：NFR-009、NFR-011

**預計修改**：`tests/e2e/support/db.ts`

**📎 必讀**：

- `spec.md › NFR-009、NFR-011` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 前端測試資料清除的位置以此為準

- [X] T094 [紅燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：撰寫 4 條 Rule、4 個 Example 的 step definitions，確認因句型「系統處於 {前置狀態}」的 step 尚未一併清空 `shadowing_records`、重設假麥克風與假語音辨識而失敗
- [X] T095 [綠燈] 範疇：`specs/truth/features/frontend/詞彙量.feature`：確認改寫後的 step 通過、不新增產品程式，讓 feature 通過
- [X] T096 [重構] 範疇：`specs/truth/features/frontend/詞彙量.feature`：整理前端測試資料清除與 step，不改變行為

## Phase 32：移除

- [X] T097 刪除被取代的兩個前端句型留下的程式：`tests/e2e/steps/modules/字幕/插件設定.ts` 中「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關與設定按鈕」的 step，`tests/e2e/steps/modules/網站導覽/外觀.ts` 中「首頁的學習時間顯示在計數器窗裡」的 step，`tests/e2e/drivers/modules/網站導覽/AppearanceDriver.ts` 中只供這兩個 step 使用、定位 `web-time-counter` 與 `web-time-unit` 的方法，以及 `apps/website/src/ui/pages/HomePage.tsx` 中仍輸出 `web-time-counter`、`web-time-unit` 的元素；刪除後搜尋 `tests/e2e/` 與 `apps/website/` 沒有這兩個句型的文字，也沒有 `web-time-counter`、`web-time-unit`
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關與設定按鈕」` — 被刪除的句型與取代它的句型以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「首頁的學習時間顯示在計數器窗裡」` — 被刪除的句型與取代它的句型以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-06 網站：首頁（「學習時間與跟讀」卡片：總學習時數與總跟讀句數、該期間的學習時間與跟讀句數） › 文案與無障礙` — 首頁移除的定位以此為準

## Phase 33：技術項

**不另列任務**：

- spec.md 的 FR-009 寫按「跳過這句」或「下一句」時「從下一句的開頭播放」：clarify-over-specs 已把 FR-009 改為從停下的位置接著往後播放、經過沒有對白的字幕不停下，程式由 `frontend/跟讀.feature` 的綠燈依修正後的需求實作
- DESIGN.md 沒有說明文字：ui-direction 已在 `specs/truth/ui/DESIGN.md` 新增元件「插件說明文字」，程式由 `frontend/雙語字幕.feature` 的綠燈依修正後的文件實作
- DESIGN.md 的「跟讀的提示與按鈕列」與「錄音指示」只寫了一般大小的播放器：ui-direction 已在 `specs/truth/ui/DESIGN.md` 補上播放器 640px 以下的排法，程式由 `frontend/跟讀.feature`、`frontend/跟讀錄音.feature` 的綠燈依修正後的文件實作
- DESIGN.md 只寫跟讀按鈕的 `aria-label` 要寫出功能名稱與按鍵：ui-direction 已在 `specs/truth/ui/DESIGN.md` 寫明「{按鍵} {標籤}」的順序，程式由 `frontend/跟讀.feature` 的綠燈依修正後的文件實作
- `specs/truth/features/frontend/dsl.md` 的「首頁的學習時間顯示在計數器窗裡」：dsl-refine 已以新句型取代並改寫字型句型的定位，step 由 `frontend/網站導覽.feature` 的紅燈改寫，舊 step 由移除 Phase 刪除
- DESIGN.md 的「插件開關」寫與 YouTube 控制列按鈕同高：ui-direction 已把插件開關與設定按鈕改為 `28px`，程式由 `frontend/雙語字幕.feature` 的綠燈依修正後的文件實作
- UI 契約沒有寫用滑鼠按「跟讀」之後焦點在哪裡：ui-ux-plan 已在 UI 契約寫明以滑鼠按「跟讀」後焦點移回播放器，程式由 `frontend/跟讀.feature` 的綠燈依修正後的契約實作
- `specs/truth/features/frontend/跟讀.feature` 的 Example「機器翻譯暫時無法使用時對 I ate an apple this morning. 的答案」照寫法走不到：dsl-refine 已把它改從「設定完成」起點、先注入故障再開啟影片，feature 因此不再有 Background，由「修正 frontend/跟讀.feature」重新驗證，不需要另外改程式
- `specs/truth/features/frontend/dsl.md` 的「開啟影片」句型擬定相鄰兩句間隔不超過 1 秒：dsl-refine 已在 Music Break 的預設值註解寫明「[Music]」與下一句間隔超過 1 秒，測試固定資料 `tests/e2e/fixtures/videos/music-break.json` 已是 1.1 秒，不需要另外改程式

- [X] T098 把學習時間的補送移到背景服務：`apps/extension/src/application/StudyTimer.ts` 的 `start()` 不再每 30 秒在內容腳本補送，只負責取樣與暫存；`apps/extension/src/adapter/messaging/backgroundStudyTime.ts` 在背景服務以 `UnsentStudyTime` 讀取暫存並送出，`apps/extension/src/entrypoints/background.ts` 註冊每 30 秒的 `chrome.alarms` 與 `chrome.runtime.onStartup`，兩者都觸發補送，成功後才刪除暫存、失敗時保留；與跟讀句數的暫存使用不同的鍵；完成後關閉所有 YouTube 分頁，暫存的學習時間仍在 30 秒內送出，重新開啟瀏覽器時也會送出，`frontend/學習時間.feature` 仍全部通過
  - 📎 必讀：`技術項.md › 學習時間的補送只在 YouTube 影片頁開著時由內容腳本每 30 秒執行` — 要修正的補送時機以此為準
  - 📎 必讀：`techstack.md › 插件 › 學習時間補送` — 以 `chrome.alarms` 定時送出的做法以此為準
  - 📎 必讀：`research.md › R-07` — 背景服務暫存、定時與瀏覽器啟動時送出的做法以此為準
  - 📎 必讀：`contracts/paths/學習時間/api_study-time_records.yaml › submitStudyTimeRecords` — 補送學習時間紀錄的 API 以此為準

## Phase 34：NFR 重構

**不另列任務**：

- NFR-002：`frontend/跟讀.feature` 已驗證停下時五個按鈕的「{按鍵} {標籤}」名稱、以鍵盤操作「跟讀」與按鈕列，以及不能按的按鈕以虛線框與半透明表示；「停止錄音」「下一句」與這五個按鈕由同一個按鈕列元件 `apps/extension/src/ui/ShadowingPrompt.tsx` 產生名稱、`aria-disabled` 與鍵盤操作，不需要另外重構
- NFR-003：`frontend/跟讀錄音.feature` 已驗證 LinguaFlow 服務收不到錄音與辨識文字；插件只用 `getUserMedia` 與瀏覽器的語音辨識（R-01），沒有任何錄音檔，辨識文字只存在 `ShadowingResult` 的記憶體，不寫入 `chrome.storage`，沒有要重構的程式
- NFR-006：`frontend/跟讀錄音.feature` 已驗證拒絕麥克風、拔除與辨識服務中斷後仍能對答案、跳到下一句並繼續停下；錯誤只經 `Recording` 改為自己核對，不會傳到 `Shadowing` 的停下流程，不需要另外重構
- NFR-007：`backend/跟讀句數.feature` 與 `frontend/跟讀句數.feature` 已驗證補送與重送只計入一次；每計入一句就立刻交給背景服務寫入暫存（R-07），瀏覽器異常關閉時最多遺失一句，沒有可自動重現瀏覽器異常關閉的測試，由人工 Demo 驗收
- NFR-009：由 implement 的原型檢查驗證，每個 Feature Phase 結束與收尾時執行；介面文字與錯誤說明由各前端 feature 的 Then 比對
- NFR-011：插件測試版的假麥克風、假語音辨識與假頁面的 `Space` 由 T007、T008 承接，不連線真實服務由各 Feature Phase 的 NFR 約束與 T107 的全端點驗證承接；「重複執行 10 次結果一致」沿用 20261218-234241 的決定不排任務，需要時手動執行 `bash tests/tools/repeat-acceptance.sh`

- [X] T099 建立 `tests/e2e/perf/shadowingTiming.spec.ts`：在假 YouTube 頁面以有每個字時間的字幕連續跟讀 20 句，量測每句停下的時間與最後一個字說完的差（SC-001，95% 以上在門檻內、漏停 0 次）、按下跟讀的按鈕與按鍵後影片或畫面反應的時間，以及開始播放到按「對答案」之間插件字幕顯示原文或翻譯的次數（SC-002）、按「對答案」後原文出現與沒辨識到的字和聽到的內容出現的時間（SC-003），結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts shadowingTiming` 執行並全部符合門檻
  - 📎 必讀：`spec.md › NFR-001、NFR-005` — 停下、按鈕反應與對答案顯示的時限要求以此為準
  - 📎 必讀：`spec.md › SC-001、SC-002、SC-003` — 三項量測的門檻以此為準
  - 📎 必讀：`research.md › R-05、R-08` — 停下的偵測方式與以既有 Playwright 量測腳本量測的做法以此為準
- [X] T100 建立 `tests/e2e/perf/shadowingPlayerModes.spec.ts`：在假 YouTube 頁面分別切換一般、劇院（`.ytp-size-button`）與全螢幕（`.ytp-fullscreen-button`）模式，各打開跟讀播完一句，確認 `ext-shadowing-switch` 可以開啟、`ext-shadowing-prompt` 與 `ext-shadowing-actions` 完整顯示在播放器內、錄音時 `ext-recording` 在播放器的右下角；播放器寬度 640px 以下時跟讀框與錄音指示改用窄版排法；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts shadowingPlayerModes` 執行並全部通過
  - 📎 必讀：`spec.md › NFR-010` — 一般、劇院與全螢幕模式都能使用的要求以此為準
  - 📎 必讀：`ui/ui-contract.md › 共用約定` — 插件畫面在各模式與窄播放器下的位置以此為準
- [X] T101 [重構] 範疇：`specs/truth/features/frontend/`：NFR-008：把 `apps/extension/src/application/Shadowing.ts` 各入口與 `apps/extension/src/adapter/youtube/shadowingKeys.ts` 按鍵攔截的例外處理集中到 `Shadowing` 的單一守衛，任何錯誤都關閉跟讀、恢復字幕並放行 YouTube 原本的按鍵，各入口不再各自捕捉例外
  - 📎 必讀：`spec.md › NFR-008` — 跟讀出錯時不得影響 YouTube 播放與原本功能的要求以此為準
  - 📎 必讀：`research.md › R-05、R-06` — 狀態機以例外處理包住各入口與按鍵攔截的做法以此為準

## Phase 35：Polish

- [X] T102 在根目錄執行 `npm run lint` 與 `npm run format`，修正 `packages/core`、`apps/extension`、`apps/website`、`tests/e2e` 與 `tests/tools` 的程式碼問題
- [X] T103 執行 `npm run build -w website`、`npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤並確認正式版插件不含 `platform-test/` 的假麥克風與假語音辨識、`apps/website/dist` 可由後端提供
- [X] T104 執行 `mvn -f apps/backend/pom.xml package`，修正編譯警告與建置錯誤
- [X] T105 執行 `npm run typecheck`，修正 `apps/extension` 的型別錯誤
- [X] T106 依 `specs/truth/domain/ood-linguaflow-architecture.json` 與 plan.md 的模組對照（L0R 跟讀 → 插件 → `apps/extension/src/domain/`、`apps/extension/src/application/`；L0C 跟讀句數 → 後端 → `apps/backend/src/main/java/linguaflow/shadowing/`；P6 語音辨識插件 → 插件 → `apps/extension/src/adapter/speech/webspeech/`；A4 麥克風 → 插件 → `apps/extension/src/adapter/microphone/`）執行架構檢查 `npm run arch` 與 `mvn -f apps/backend/pom.xml test -Dtest=LayerRulesTest`，修正違反分層與上下文依賴的產品程式，不得以放寬規則讓檢查通過

## Phase 36：修正 frontend/跟讀.feature

**驗收 AC**：AC-01、AC-02、AC-03、AC-16、AC-17、AC-20

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：無

**📎 必讀**：

- `技術項.md › 的 Example「機器翻譯暫時無法使用時對 I ate an apple this morning. 的答案」照寫法走不到` — 這次重做的原因與改後的起點以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `truth-changes.md › features/frontend/跟讀.feature` — 拿掉 Background、每個 Example 自帶起點的異動以此為準

- [X] T107 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：撰寫 45 條 Rule、60 個 Example 的 step definitions，確認因 Example「機器翻譯暫時無法使用時對 I ate an apple this morning. 的答案」在開啟影片之前注入的翻譯故障尚未讓跟讀結果顯示「翻譯失敗」而失敗
- [X] T108 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature`：確認每個 Example 從自己的起點出發後通過、不新增產品程式，讓這些 Rule 通過
- [X] T109 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature`：整理起點與 step，不改變行為

## Phase 37：修正 frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011

**預計修改**：無

**📎 必讀**：

- `技術項.md › 「廣告結束」句型的說明以行內程式碼寫 YouTube 的 class` — 這次只改句型說明的原因以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-006、NFR-008、NFR-009、NFR-010、NFR-011` — NFR 約束的原文以此為準
- `truth-changes.md › features/frontend/dsl.md` — 「廣告結束」句型的異動以此為準

- [X] T110 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「廣告結束後，跟讀必須接著進行」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因廣告結束後跟讀沒有接著進行、播完 I ate an apple this morning. 沒有停下而失敗
- [X] T111 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「廣告結束後，跟讀必須接著進行」`：還原廣告結束後接著跟讀的行為、不新增產品程式，讓這些 Rule 通過
- [X] T112 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「廣告結束後，跟讀必須接著進行」`：整理廣告的起點與 step，不改變行為

## Phase 38：技術項

**不另列任務**：

- 「廣告結束」句型的說明以行內程式碼寫 YouTube 的 class `ad-showing`：dsl-refine 已改成 class 選擇器的寫法 `.ad-showing`，程式不用改
- 主圖的 `LinguaFlowService → Settings`、`LinguaFlowService → VocabularyBook`、`Website → VocabularyBook` 與 plan.md 的結構決策：domain-design 已移除這三條線，程式原本就只經 API 取得內容，不用改
- 主圖的 `ShadowingHistory → ShadowingRecord` 與契約不一致：domain-design 已移除這條線，前端的 `ShadowingHistory` 原本就只有句數，不用改
- 主圖的 `AnswerComparison → Word`、`AnswerComparison → ShadowingSentence` 與技術研究不一致：domain-design 已改成以文字與詞的位置傳遞，程式原本就是這個形式，不用改
- 主圖的 `VocabularyMarker → JapaneseTokenizer` 找不到需要它的行為：domain-design 已移除這條線，標色原本就只比對已切好的詞，不用改
- 主圖的 `DisplaySentence → CaptionSegment` 找不到需要它的行為：domain-design 已移除這條線，顯示句的時間原本就由 `SubtitleTrack` 推算，不用改
- 主圖的 C1～C5 都標成 Strategy，但換一家供應商後使用者感覺不出不同：domain-design 已改正標籤並補上第三方類別，四個 Adapter 原本就負責轉接第三方，辭典原本就只查自己的資料庫，不用改
- 主圖的 `Microphone` 與 `BrowserMicrophone` 沒有標出模式：domain-design 已標成 Adapter 並補上 `MediaDevices`，`BrowserMicrophone` 原本就負責轉接瀏覽器的麥克風，不用改

- [X] T113 讓前端端點的測試可以分多個 worker 執行：新增 `tests/e2e/support/workers.ts` 決定數量（預設 3，`E2E_WORKERS` 可覆寫），`tests/e2e/playwright.config.ts` 採用它，`tests/e2e/support/env.ts`、`tests/e2e/support/globalSetup.ts`、`tests/e2e/support/globalTeardown.ts`、`tests/e2e/support/backendPort.ts`、`tests/e2e/support/db.ts` 依 worker 編號各給一套後端連接埠、測試資料庫、辭典資料庫、轉送器與假 Claude；`tests/e2e/playwright.perf.config.ts` 維持 1 個 worker；完成後以 3 個 worker 執行全部前端端點，失敗的以 1 個 worker 重跑後全部通過，結果與改之前相同
  - 📎 必讀：`技術項.md › 前端端點的測試只有一套環境` — 要拆開的環境、預設數量與重跑方式以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 測試支援程式的位置以此為準
- [X] T114 `apps/extension/src/domain/DisplaySentence.ts` 刪除 `LastWord`，最後一個字改以 `WordTiming` 保存（`char` 為在顯示句原文中的位置），`speechEndMs()` 由它的開始時間與原文中的字計算；`apps/extension/src/domain/SubtitleSentence.ts` 的 `lastWordOf()` 建立 `WordTiming`；跟讀停下的時間點不變
  - 📎 必讀：`技術項.md › 主圖的 DisplaySentence → WordTiming 沒有實作` — 要合併的重複型別以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › DisplaySentence、WordTiming` — 兩個類別的關係以此為準
- [X] T115 補上跟讀的依賴：`apps/extension/src/application/Recording.ts` 宣告實作 `apps/extension/src/domain/ShadowingCounter.ts` 的 `CountedRecording`；`ShadowingSink` 與 `AnswerComparer` 的定義移到 `apps/extension/src/domain/ShadowingSink.ts`、`apps/extension/src/domain/AnswerComparer.ts`，`apps/extension/src/application/port/` 的同名檔案只重新匯出；`ShadowingCounter` 收 `ShadowingSink`，`apps/extension/src/domain/AnswerComparison.ts` 宣告實作 `AnswerComparer`；`apps/extension/src/application/Shadowing.ts` 以 `Playback` 操作影片，刪除 `ShadowingPlayer`；`apps/extension/src/domain/ShadowingSentence.ts` 的 `subtitleSentences()` 寫明回傳 `SubtitleSentence`；`npm run arch` 通過
  - 📎 必讀：`技術項.md › 主圖上跟讀的 5 條依賴線沒有實作` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › ShadowingCounter、Shadowing、ShadowingSentence、Playback` — 依賴的對象與 `Playback` 的操作以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 介面定義在 `domain/`、由 port 重新匯出的做法以此為準
- [X] T116 補上學習時間、滑鼠暫停與單字庫的依賴：`apps/extension/src/application/StudyTimer.ts` 寫明使用 `SubtitleTrack` 與 `AudioTrack`；`apps/extension/src/application/port/Player.ts` 併入 `apps/extension/src/application/port/Playback.ts` 後刪除，`apps/extension/src/adapter/youtube/YouTube.ts` 只實作 `Playback`；`apps/extension/src/application/HoverPause.ts` 收 `Playback` 與 `ShadowingStatus`；`apps/extension/src/application/BilingualSubtitle.ts` 以 `MarkedWords` 套用單字庫；`apps/extension/src/domain/studyRecord.ts` 的 `StudyTimeRecord` 實作 `packages/core/` 的 `StudyTimeEntry`，由 `StatisticsPeriod` 加總
  - 📎 必讀：`技術項.md › 主圖上 6 條依賴線沒有實作` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › StudyTimer、HoverPause、BilingualSubtitle、StatisticsPeriod` — 依賴的對象以此為準
- [X] T117 `packages/core/src/application/ExplanationView.ts` 改以 `LanguagePreference` 取得母語，並以 `AiExplanation` 保存 AI 解釋的結果：`LanguagePreference` 移到 `packages/core/src/application/port/LanguagePreference.ts`、`Settings` 移到 `packages/core/src/application/Settings.ts`，由 `packages/core/src/index.ts` 匯出，`apps/extension/src/application/port/LanguagePreference.ts` 重新匯出；`packages/core/src/application/ExplanationQuery.ts` 的 `askAi()` 回傳 `AiExplanation`，由 `ExplanationView` 顯示，改選其他內容或關閉時清除；設定還在取得、從未取得與尚未設定母語時面板顯示的內容不變
  - 📎 必讀：`技術項.md › 主圖上 ExplanationView → LanguagePreference` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › ExplanationView、LanguagePreference、AiExplanation` — 依賴與保存的關係以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — `packages/core/` 的內容與單向依賴以此為準
- [X] T118 `apps/extension/src/application/BilingualSubtitle.ts` 改由 `CaptionFeed` 讀取字幕、由 `Playback` 判斷播放廣告、由 `ServiceStatus` 判斷服務有沒有啟動，不再自己保存播放器狀態；`apps/extension/src/adapter/messaging/PageCaptionFeed.ts` 提供目前字幕軌的識別，換影片時只清除字幕內容；`apps/extension/src/adapter/messaging/backgroundSync.ts` 依最近一次取得設定的結果實作 `ServiceStatus`，不另外送出請求；`apps/extension/src/application/HoverPause.ts` 依 `PluginSwitch` 與 `Playback` 判斷，插件關閉或播放廣告時不暫停；換影片與切換字幕時的提示不變
  - 📎 必讀：`技術項.md › 主圖上 BilingualSubtitle → CaptionFeed` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › BilingualSubtitle、HoverPause、CaptionFeed、ServiceStatus` — 各對象負責的判斷以此為準
- [X] T119 `apps/extension/src/application/Shadowing.ts` 自己判斷使用條件：直接向 `PluginSwitch`、`CaptionFeed`、`LanguagePreference` 取得現況，以 `SubtitleTrack` 與 `AudioTrack` 比對，`BilingualSubtitle` 不再整理 `ShadowingFacts`；對答案時依 `PluginDisplaySettings` 決定顯示翻譯；開啟跟讀或恢復作用時自己關閉 `ExplanationView`；`apps/extension/src/domain/ShadowingCondition.ts` 的判定依據改收 `SubtitleTrack`；十二種不能使用的原因與先後順序不變
  - 📎 必讀：`技術項.md › 主圖上 Shadowing 對 PluginSwitch` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › Shadowing、ShadowingCondition` — 使用條件的判斷依據以此為準
- [X] T120 插件畫面的操作一律經過 `apps/extension/src/ui/PluginUi.ts` 轉達給 `PluginSwitch`、`BilingualSubtitle`、`HoverPause`、`ExplanationView`、`VocabularyCollector`、`VocabularyMarker`、`PluginDisplaySettings` 與 `Shadowing`：`apps/extension/src/ui/App.tsx`、`apps/extension/src/ui/ControlBar.tsx` 與 `apps/extension/src/ui/ShadowingBox.tsx` 只收 `PluginUi`，不再引用 `BilingualSubtitle` 與 `Shadowing`；拖曳中的標示以 `DisplaySentence` 的詞計算；`apps/extension/src/application/port/ShadowingScreen.ts` 以 `ShadowingCondition` 說明不能使用的原因；各對象在 `apps/extension/src/entrypoints/content/index.tsx` 組裝
  - 📎 必讀：`技術項.md › 主圖上 PluginUi 對 PluginSwitch` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › PluginUi` — 轉達的操作與對象以此為準
- [X] T121 網站的統計、解釋與設定一律經過 `apps/website/src/ui/Website.ts`：總學習時數由 `StudyTimeHistory`、跟讀句數由 `ShadowingHistory` 計算後顯示，`apps/website/src/ui/period.ts` 只留期間的文字與服務回覆的轉換；`Website` 持有 `ExplanationView` 與 `Settings`，負責展開、收起、重試、依例句請 AI 解釋，以及儲存母語與學習語言；刪除 `apps/website/src/ui/hooks/useEntryExplanation.ts`，`apps/website/src/ui/pages/HomePage.tsx`、`apps/website/src/ui/pages/VocabularyPage.tsx`、`apps/website/src/ui/pages/SettingsPage.tsx` 改用 `Website`；畫面的文字與行為不變
  - 📎 必讀：`技術項.md › 主圖上 Website 對 StudyTimeHistory` — 要補上的依賴以此為準
  - 📎 必讀：`domain/ood-linguaflow.puml › Website、StudyTimeHistory、ShadowingHistory、Settings` — `Website` 顯示與處理的內容以此為準

## Phase 39：Verify

- [X] T122 [驗證] 執行所有端點的完整測試並與上次結果比對
