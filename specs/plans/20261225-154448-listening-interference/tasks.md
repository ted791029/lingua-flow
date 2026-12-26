---

description: "LinguaFlow 聽力干擾的實作任務清單"
---

# 任務：LinguaFlow 聽力干擾

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

這個 plan 沒有新增或修改套件，沿用既有的 workspace 與 `specs/truth/techstack.md` 的套件安裝清單；影片聲音的模糊使用瀏覽器內建的 Web Audio API。

## Phase 2：Foundational

既有的架構測試（`eslint.config.js` 的 `no-restricted-imports`、`no-restricted-globals` 與 `no-restricted-syntax`，以 `npm run arch` 執行）以 `domain/`、`application/`、`adapter/`、`ui/` 目錄為單位檢查，已涵蓋這個 plan 新增的 `apps/extension/src/adapter/video-sound/` 與其他目錄，不另列架構測試的任務。

- [X] T001 修改 `tests/e2e/support/fakeYoutube.ts`：`/fake-media/` 提供的 WAV 由無聲改為同時含 200 Hz 與 3000 Hz 兩個大小相同的固定音，長度與跳轉的行為不變；`video` 元素不再一直靜音，`mute()` 與 `unMute()` 會改變 `video.muted`，讓插件接到的聲音跟著靜音；瀏覽器不准自動出聲時（`navigator.userActivation.hasBeenActive` 為 `false` 且有聲音的自動播放被拒絕），影片先靜音播放，使用者第一次點擊頁面或按鍵後才取消靜音，這段期間 `getVolume()` 與 `isMuted()` 的回報不受影響；換影片後音量與靜音照舊恢復成預設。音量、響度標準化、緩衝、廣告、搜尋框與 360 度影片的既有行為不變，不撰寫任何 step definitions 與 Driver
  - NFR 約束：NFR-007
  - 📎 必讀：`research.md › R-05` — 假頁面的聲音與先靜音播放的做法以此為準
  - 📎 必讀：`techstack.md › 測試 › 假 YouTube 頁面` — 假頁面的範圍以此為準
  - 📎 必讀：`spec.md › NFR-007` — 不靠人耳也能自動驗證的要求以此為準
- [X] T002 建立接入影片聲音的可替換模組：`apps/extension/src/adapter/platform/videoSound.ts` 匯出以 `createMediaElementSource()` 接入 `video` 並回傳來源節點的函式、把音訊圖的最後一個節點接到 `AudioContext.destination` 的函式，以及告知目前是原聲或模糊的函式（正式版不做事）；`apps/extension/src/adapter/platform-test/videoSound.ts` 匯出相同簽章的函式，接入可由 `apps/extension/src/adapter/platform-test/testControl.ts` 的控制事件改為失敗與恢復（換影片後維持，與讀取音檔失敗各自獨立，不影響已接入的影片），輸出前多接一個 `AnalyserNode`，影片頁載入後就建立 `[data-testid="ext-video-sound-output"]`，每 50 毫秒更新 `data-video-sound`、`data-video-sound-low`、`data-video-sound-high`，還沒接入時為 `original`、`none`、`none`；由 `apps/extension/src/adapter/platform/index.ts` 與 `apps/extension/src/adapter/platform-test/index.ts` 匯出，以別名 `#platform` 取用。這時還沒有任何程式接入影片的聲音，何時接入與模糊由 `frontend/聽力干擾.feature` 的綠燈實作；`npm run build -w extension` 與 `npm run build:test -w extension` 都成功，正式版沒有 `ext-video-sound-output`
  - NFR 約束：NFR-007
  - 📎 必讀：`research.md › R-01、R-02、R-05` — 音訊圖的接法、接入失敗的情況與測試版多接的量測以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-03 › 測試版提供的讀值` — 屬性名稱、值、更新間隔與失敗控制以此為準
  - 📎 必讀：`techstack.md › 測試 › 插件測試版` — 測試版替換的範圍以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準
  - 📎 必讀：`spec.md › NFR-007` — 不靠人耳也能自動驗證的要求以此為準

## Phase 3：frontend/聽力干擾.feature

**驗收 AC**：AC-01、AC-02、AC-03

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：`apps/extension/src/domain/ListeningInterference.ts`、`PluginDisplaySettings.ts`，`apps/extension/src/application/VideoBlur.ts`、`BackgroundNoise.ts`、`Shadowing.ts`，`apps/extension/src/application/port/BlurScreen.ts`、`VideoSound.ts`、`ShadowingSwitch.ts`、`SettingsStore.ts`，`apps/extension/src/adapter/video-sound/BrowserVideoSound.ts`、`blurGraph.ts`，`apps/extension/src/adapter/storage/displaySettingsStore.ts`，`apps/extension/src/ui/PluginUi.ts`、`App.tsx`、`SettingsPanel.tsx`，`packages/core/shared/translations/zh-Hant.json`、`zh-Hans.json`、`en.json`、`ja.json`、`ko.json`，`apps/extension/src/ui/styles/overlay.css`，`apps/extension/src/entrypoints/content/index.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ListeningInterference、VideoBlur、VideoSound、BrowserVideoSound、BlurScreen、ShadowingSwitch、PluginDisplaySettings、PluginUi、Shadowing、Browser` — 這個範疇要實作的類別、操作、附註與實作關係以此為準
- `research.md › R-01、R-02、R-03、R-05` — 模糊的音訊圖、接入的時機與失敗的判定、舊設定的換算，以及測試版量測的做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T003 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：撰寫 44 條 Rule、61 個 Example 的 step definitions 與 Driver，確認因設定面板仍是「背景噪音」的開關與種類，沒有 `ext-settings-interference`，影片的聲音也不會變模糊而失敗
- [X] T004 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：在設定面板以「聽力干擾」的選單取代「背景噪音」的開關與種類，只在選「噪音」時顯示噪音音量，跟讀開啟時顯示說明，焦點所在的元素消失時移到選單；`PluginDisplaySettings` 以一個選項記住目前的選擇，`displaySettingsStore.ts` 讀不到選項時由舊的背景噪音開關換算、不寫入，第一次更換選項時寫入並刪除舊的開關與種類，同步到其他分頁；`BackgroundNoise` 改依選項決定要不要播放，選「噪音」時一律播放咖啡廳人聲；`VideoBlur` 依選項、插件開關、廣告與跟讀的開關決定模糊或原聲，准許出聲前維持原聲、不算無法使用，無法模糊時維持原聲並經 `BlurScreen` 顯示訊息與重試；`Shadowing` 實作 `ShadowingSwitch`，暫停作用時仍回答開啟；`BrowserVideoSound` 以專用的 `AudioContext` 在第一次要模糊時才接入影片，以 `blurGraph.ts` 的兩條路徑切換，每個 `video` 只接一次，換了主 `video` 時再接入新的；`blurGraph.ts` 只建立音訊圖，接受 `BaseAudioContext`、不依賴模組外的變數，讓量測腳本能以 `OfflineAudioContext` 使用同一份程式；選單、說明與訊息的文字以代號取得，5 份翻譯檔依 `ui/ui-contract.md › UI-01 › 介面文字的翻譯` 補上；選單、說明與訊息的樣式逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T005 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature`：整理`VideoBlur` 的狀態判斷、`BrowserVideoSound` 的接入與切換、`PluginDisplaySettings` 的讀寫、設定面板的列與 step，不改變行為

## Phase 4：修正 frontend/聽力干擾.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：無

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「把 YouTube 靜音」` — 靜音前先等到讀得到聲音的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準

- [X] T006 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「YouTube 靜音時，不能聽到影片的聲音」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因句型「把 YouTube 靜音」的 step 尚未改寫而失敗
- [X] T007 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「YouTube 靜音時，不能聽到影片的聲音」`：確認改寫後的 step 通過、不新增產品程式，讓這些 Rule 通過
- [X] T008 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「YouTube 靜音時，不能聽到影片的聲音」`：整理改寫後的 step，不改變行為

## Phase 5：frontend/背景噪音.feature

**驗收 AC**：AC-01、AC-02

**NFR 約束**：NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：`apps/extension/src/application/BackgroundNoise.ts`，`apps/extension/src/application/port/NoiseOutput.ts`，`apps/extension/src/adapter/noise/BrowserNoiseOutput.ts`、`typeBoost.ts`，`apps/extension/src/adapter/platform/noiseAudio.ts`，`apps/extension/src/adapter/platform-test/noiseAudio.ts`，`apps/extension/src/ui/PluginUi.ts`、`SettingsPanel.tsx`，`apps/extension/src/entrypoints/content/index.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › BackgroundNoise、NoiseOutput、BrowserNoiseOutput、NoiseScreen、ShadowingSwitch、PluginDisplaySettings、PluginUi` — 這個範疇要實作的類別、操作、附註與實作關係以此為準
- `research.md › R-03、R-04、R-05` — 噪音音量的保存、只留一種噪音與測試版量測的做法以此為準
- `spec.md › NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T009 [紅燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：撰寫 35 條 Rule、54 個 Example 的 step definitions，確認因`BackgroundNoise` 還不認得跟讀的開關，跟讀開啟時仍會播放噪音與顯示無法播放的訊息，句型「插件設定顯示 {提示} 與重試的操作」「插件設定沒有顯示 {提示}」「把 YouTube 靜音」與「把 YouTube 音量調到 {百分比}%」的 step 也尚未改寫而失敗
- [X] T010 [綠燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：`BackgroundNoise` 只在選「噪音」、插件開關開啟、跟讀沒有開啟且影片正在播放時播放，以 `playing` 記住是否正在播放；改選其他選項、關閉插件開關或打開跟讀時停止並清除無法播放的訊息，再次符合時重新嘗試，沒有選「噪音」時保留噪音音量；`NoiseOutput` 的播放與預先解碼不再接受種類，`BrowserNoiseOutput` 只讀取 `cafe.ogg` 並維持 1.3 的倍率，讓 feature 通過
- [X] T011 [重構] 範疇：`specs/truth/features/frontend/背景噪音.feature`：整理`BackgroundNoise` 的狀態判斷、`BrowserNoiseOutput` 的音訊圖與 step，不改變行為

## Phase 6：重跑

- [X] T012 [重跑] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：預設值只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T013 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「以快速切換重聽的播放時間必須計入學習時間」`：句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
- [X] T014 [重跑] 範疇：`specs/truth/features/frontend/快速切換.feature`：預設值只改說明；句型「插件設定的 {設定項目} 為 {開關狀態}」只改說明；句型「關閉插件設定的 {設定項目}」只改說明；句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件設定的 {設定項目} 為 {開關狀態}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/快速切換.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T015 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：預設值只改說明；句型「關閉插件設定的 {設定項目}」只改說明；句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/查詢解釋.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T016 [重跑] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：預設值只改說明；句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/滑鼠暫停.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T017 [重跑] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「顯示字幕翻譯關閉時，對答案只能顯示原文」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」、Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」、Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」、Rule「插件設定必須說明跟讀時的按鍵功能」`：句型「關閉插件設定的 {設定項目}」只改說明；預設值只改說明；句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/跟讀.feature ＞ Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」` — 預設值註解改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/跟讀.feature ＞ Rule「插件設定必須說明跟讀時的按鍵功能」` — 預設值註解改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/跟讀.feature ＞ Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」` — 預設值註解改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/跟讀.feature ＞ Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」` — 預設值註解改了什麼以此為準
- [X] T018 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」`：預設值只改說明；句型「插件設定的 {設定項目} 為 {開關狀態}」只改說明；句型「關閉插件設定的 {設定項目}」只改說明；句型「打開插件設定的 {設定項目}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「打開插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件設定的 {設定項目} 為 {開關狀態}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「關閉插件設定的 {設定項目}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」` — 預設值註解改了什麼以此為準

## Phase 7：移除

**不另列任務**：

- features/frontend/背景噪音.feature ＞ Rule「使用者從未操作過時，背景噪音必須為預設的設定」：改由聽力干擾的 Rule 驗證預設值，設定面板的舊開關與種類已由 Phase 3 的綠燈移除
- features/frontend/背景噪音.feature ＞ Rule「背景噪音關閉時調整的種類與音量，必須在打開後作用」：種類的選單已由 Phase 3 的綠燈移除，沒有其他要移除的程式
- features/frontend/背景噪音.feature ＞ Rule「背景噪音的設定在重新開啟瀏覽器後必須保留」：改由聽力干擾的 Rule 驗證，舊的開關與種類的保存已由 Phase 3 的綠燈改為選項

- [X] T019 刪除噪音種類與其他三種噪音：`apps/extension/src/domain/NoiseType.ts`，`apps/extension/src/adapter/noise/audio/white.ogg`、`apps/extension/src/adapter/noise/audio/street.ogg`、`apps/extension/src/adapter/noise/audio/rain.ogg`；`apps/extension/src/adapter/noise/typeBoost.ts` 與 `apps/extension/src/adapter/platform/noiseAudio.ts` 的 `NoiseKind` 只留 `cafe`；`packages/core/shared/translations/` 的 5 份翻譯檔與 `apps/extension/src/ui/styles/overlay.css` 刪除種類與舊開關的文字與樣式；`apps/extension/tools/noise/build.mjs` 與 `apps/extension/tools/noise/sources.json` 刪除白噪音、街道與雨聲的製作步驟與來源；`THIRD_PARTY_LICENSES.md` 的「背景噪音」只列咖啡廳人聲。`apps/extension/src/adapter/noise/audio/cafe.ogg` 不重新製作，內容不變；刪除後 `npm run typecheck` 通過，`apps/extension/src/` 除了讀取舊設定的鍵以外不再出現 `noiseType`，`npm run build -w extension` 的 `apps/extension/.output/chrome-mv3` 只有 `cafe.ogg` 一個噪音音檔
  - 📎 必讀：`truth-changes.md › domain/ood-linguaflow.puml ＞ NoiseType` — 被移除的類別以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/背景噪音.feature ＞ Rule「更換背景噪音的種類後，只能播放新的種類」` — 不再提供的操作以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/背景噪音.feature ＞ Rule「更換背景噪音的種類後，大小必須維持不變」` — 不再提供的操作以此為準
  - 📎 必讀：`spec.md › FR-006、FR-010` — 不再提供的噪音與授權清單的要求以此為準
  - 📎 必讀：`research.md › R-04` — 要刪除與保留的音檔、來源與製作步驟以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準
- [X] T020 刪除 `tests/e2e/steps/modules/字幕/背景噪音.ts` 的 step「把背景噪音的種類改為 {種類}」「插件設定顯示下列背景噪音設定：」「背景噪音和更換種類前差不多大」與 `tests/e2e/drivers/modules/字幕/NoiseDriver.ts` 中只有它們使用的函式，並刪除 `tests/e2e/drivers/modules/字幕/PluginSettingsDriver.ts` 的設定項目「背景噪音」；舊版種類的對照仍由句型「插件更新前的背景噪音設定如下：」使用時保留。刪除後 `tests/e2e/` 沒有 `ext-settings-noise-type`，也沒有以 `ext-settings-noise` 為完整 testid 的定位
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「把背景噪音的種類改為 {種類}」` — 被刪除的句型以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件設定顯示下列背景噪音設定：」` — 被刪除的句型與取代它的句型以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「背景噪音和更換種類前差不多大」` — 被刪除的句型以此為準

## Phase 8：技術項

**不另列任務**：

- 句型「重新開啟瀏覽器，操作頁面之前不准發出聲音」只引用 20261223-190509/R-05：dsl-refine 已把句型改為「重新開啟瀏覽器，還沒操作頁面」，並補上影片先靜音播放的依據；假頁面由 Phase 2 修改，沒有其他要改的程式
- 句型引用了這次 UI 契約移除或改變的部分：dsl-refine 已把句型改為新的定位與種類的值，step 由 Phase 3、Phase 5 的紅燈改寫，沒有其他要改的程式

## Phase 9：NFR 重構

**不另列任務**：

- NFR-007：假頁面與測試版的讀值由 Phase 2 建立，Phase 3、Phase 5 都以它為 NFR 約束，影片是否模糊與噪音是否播放由 `ext-video-sound-output`、`ext-noise-output` 的讀值判定，最後由 Verify 執行全部驗收；重複執行多趟依使用者的偏好不排任務

- [X] T021 建立 `tests/e2e/perf/videoBlurAudio.spec.ts` 與 `tests/e2e/perf/speech/make.ps1`：`make.ps1` 以 Windows 內建的語音合成（`System.Speech`）產生 3 段說話的聲音（英文 2 段、中文 1 段，各 20 秒以上）到 `tests/e2e/perf/speech/`，音檔以 `.gitignore` 排除、不放進版控；`videoBlurAudio.spec.ts` 把每段調整為 −14、−18、−23 LUFS，在 Chromium 以 `OfflineAudioContext` 用 `apps/extension/src/adapter/video-sound/blurGraph.ts` 各算繪原聲與模糊，依 ITU-R BS.1770 計算平均響度的差，並檢查模糊後的峰值低於 0 dBFS；對照 SC-003 的門檻，不符或缺少音檔時失敗並寫出是哪一段；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts videoBlurAudio` 執行
  - 📎 必讀：`spec.md › NFR-001` — 模糊後的響度與不得破音的要求以此為準
  - 📎 必讀：`spec.md › SC-003` — 門檻以此為準
  - 📎 必讀：`research.md › R-01、R-05` — 音訊圖的參數、先前量到的結果與量測方式以此為準
- [X] T022 建立 `tests/e2e/perf/interferenceTiming.spec.ts`：在假 YouTube 頁面以 `performance.now()` 量測「關閉」「高斯模糊」「噪音」之間每一種更換到 `ext-video-sound-output` 與 `ext-noise-output` 的讀值都改變的時間，各 15 次，扣除每 50 毫秒更新一次的量測間隔後對照 SC-001 的門檻；再連續更換 100 次，每次確認影片沒有暫停、播放位置持續前進且量得到影片的聲音，對照 SC-002 的門檻；全程記錄瀏覽器情境的所有連線，確認沒有連到本機、插件與假 YouTube 頁面以外的主機，對照 SC-007 的門檻；不符時失敗；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts interferenceTiming` 執行
  - 📎 必讀：`spec.md › NFR-002` — 影片不得沒有聲音、暫停或改變播放位置的要求以此為準
  - 📎 必讀：`spec.md › NFR-004` — 生效時限的要求以此為準
  - 📎 必讀：`spec.md › NFR-005` — 不得向外部網站請求與傳送影片聲音的要求以此為準
  - 📎 必讀：`spec.md › SC-001、SC-002、SC-007` — 各項門檻以此為準
  - 📎 必讀：`research.md › R-02、R-05` — 切換的做法與量測方式以此為準
- [X] T023 修改 `tests/e2e/perf/noiseTiming.spec.ts` 與 `tests/e2e/perf/noiseAudio.spec.ts`：`noiseTiming.spec.ts` 刪除更換種類的量測，打開與關閉改為以「聽力干擾」的選單選「噪音」與「關閉」；`noiseAudio.spec.ts` 只檢查 `cafe.ogg`，包括循環 10 分鐘沒有超過 10 毫秒的無聲間隔、加上倍率後的平均響度比 −18 LUFS 高 2.3 分貝且誤差在 SC-004 的範圍內，以及播放期間沒有外部連線；更新 `tests/e2e/perf/README.md` 對應的列；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts noiseTiming noiseAudio` 執行
  - 📎 必讀：`spec.md › NFR-003` — 咖啡廳人聲響度的要求以此為準
  - 📎 必讀：`spec.md › SC-004` — 響度的目標與誤差以此為準
  - 📎 必讀：`research.md › R-04、R-05` — 保留的音檔、倍率與量測腳本的範圍以此為準

## Phase 10：Polish

- [X] T024 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `apps/extension` 與 `tests/e2e` 的程式碼問題
- [X] T025 執行 `npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤，並確認正式版 `apps/extension/.output/chrome-mv3` 只含 `cafe.ogg` 一個噪音音檔，不含 `ext-noise-output`、`ext-video-sound-output` 與 `apps/extension/src/adapter/platform-test/` 的程式；再以 `npx playwright test -c tests/e2e/playwright.perf.config.ts interfaceLayout` 確認 5 種介面語言的設定面板沒有被切掉的文字與重疊的按鈕，涵蓋選「噪音」、跟讀開啟的說明與無法使用高斯模糊的訊息
- [X] T026 執行架構檢查 `npm run arch`：依 `specs/truth/domain/ood-linguaflow-architecture.json` 與 plan.md 的模組對照，確認 `eslint.config.js` 的規則涵蓋 A5（插件 → `apps/extension/src/adapter/noise/`、`apps/extension/src/adapter/video-sound/`）與 L0P 新增的類別（`apps/extension/src/domain/`、`apps/extension/src/application/`），缺少時補上規則；修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 11：修正 frontend/聽力干擾.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：`apps/extension/src/entrypoints/content/index.tsx`，`apps/extension/src/adapter/noise/BrowserNoiseOutput.ts`

**📎 必讀**：

- `research.md › R-02、R-05` — 准許出聲後才接入影片，以及假頁面取消靜音的時機以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準

- [X] T027 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「重新開啟瀏覽器後，使用者第一次操作頁面時，影片的聲音必須變模糊」`：撰寫 1 條 Rule、2 個 Example 的 step definitions，確認因第一次操作是插件自己的按鍵時沒有重新判斷高斯模糊而失敗；假頁面取消靜音的監聽要比插件攔下按鍵更早執行
- [X] T028 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「重新開啟瀏覽器後，使用者第一次操作頁面時，影片的聲音必須變模糊」`：插件按鍵與頁面上的第一次操作（包括觸控放開）共用同一個處理，准許出聲後只重新判斷一次高斯模糊；接入的影片只取 `#movie_player` 內的主 `video`，首頁與 Shorts 不受影響；讀取噪音音檔失敗時不中斷設定面板的開啟，讓這些 Rule 通過
- [X] T029 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「重新開啟瀏覽器後，使用者第一次操作頁面時，影片的聲音必須變模糊」`：整理第一次操作的處理，不改變行為

## Phase 12：修正 frontend/聽力干擾.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：`apps/extension/src/adapter/video-sound/BrowserVideoSound.ts`，`apps/extension/src/entrypoints/content/index.tsx`

**📎 必讀**：

- `research.md › R-02、R-05` — 瀏覽器准許出聲的判斷與測試的影片聲音以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「點連結，在新分頁開啟影片 {影片}」` — 新句型的測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準

- [X] T030 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「換到另一部影片後，影片的聲音必須照樣模糊」`：撰寫 1 條 Rule、2 個 Example 的 step definitions，確認因新分頁已准許出聲、插件卻只看使用者有沒有操作過頁面，影片維持原聲而失敗
- [X] T031 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「換到另一部影片後，影片的聲音必須照樣模糊」`：`BrowserVideoSound` 在要模糊時建立專用的 `AudioContext`，它自己成為 `running` 也算准許出聲，並通知重新判斷一次高斯模糊，讓這些 Rule 通過
- [X] T032 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「換到另一部影片後，影片的聲音必須照樣模糊」`：整理准許出聲的判斷，不改變行為

## Phase 13：修正 frontend/聽力干擾.feature

**驗收 AC**：AC-01、AC-02

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：`apps/extension/src/domain/PluginDisplaySettings.ts`，`apps/extension/src/application/VideoBlur.ts`、`BilingualSubtitle.ts`，`apps/extension/src/application/port/VideoSound.ts`、`SettingsStore.ts`，`apps/extension/src/adapter/video-sound/blurGraph.ts`、`BrowserVideoSound.ts`，`apps/extension/src/adapter/storage/displaySettingsStore.ts`，`apps/extension/src/ui/SettingsPanel.tsx`、`PluginUi.ts`、`App.tsx`，`apps/extension/src/entrypoints/content/index.tsx`，`packages/core/shared/translations/` 的 5 種語言，`tests/test-data/interface-translations/` 的 5 種語言

**📎 必讀**：

- `domain/ood-linguaflow.puml › PluginDisplaySettings、VideoBlur、VideoSound、BrowserVideoSound、PluginUi、Browser` — 模糊程度的屬性、操作與附註以此為準
- `research.md › R-01、R-03、R-05` — 模糊程度對應的截止頻率與補償、設定的保存，以及測試版量測的做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T033 [紅燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「使用者從未操作過時，聽力干擾必須為預設的選項」、Rule「第一次選高斯模糊時，模糊程度必須為預設的程度」、Rule「模糊程度調大後，影片的聲音必須立即變得更模糊」、Rule「模糊程度調小後，影片的聲音必須立即變得比較清楚」、Rule「調整模糊程度時，影片必須繼續播放」、Rule「模糊程度為最小時，影片的聲音必須是原聲」、Rule「模糊程度為最小時，聽力干擾必須維持在高斯模糊」、Rule「模糊程度從最小調大後，影片的聲音必須再次變模糊」、Rule「模糊程度拖到底時，必須停在可調範圍的兩端」、Rule「沒有選高斯模糊時，必須保留原本的模糊程度」、Rule「影片暫停時調整模糊程度，影片必須維持暫停」、Rule「影片暫停時調整模糊程度，恢復播放後必須以新的程度作用」、Rule「聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留」、Rule「插件更新後，聽力干擾必須沿用原本的背景噪音設定」、Rule「插件開關關閉時調整的聽力干擾，必須在打開插件開關後作用」、Rule「打開再關閉跟讀後，聽力干擾的設定必須維持不變」、Rule「跟讀開啟時調整的聽力干擾，必須在關閉跟讀後作用」`：撰寫 17 條 Rule、24 個 Example 的 step definitions 與 Driver，確認因設定面板沒有 `ext-settings-blur-level` 與 `ext-settings-blur-level-slider`、模糊的程度固定而失敗
- [X] T034 [綠燈] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「使用者從未操作過時，聽力干擾必須為預設的選項」、Rule「第一次選高斯模糊時，模糊程度必須為預設的程度」、Rule「模糊程度調大後，影片的聲音必須立即變得更模糊」、Rule「模糊程度調小後，影片的聲音必須立即變得比較清楚」、Rule「調整模糊程度時，影片必須繼續播放」、Rule「模糊程度為最小時，影片的聲音必須是原聲」、Rule「模糊程度為最小時，聽力干擾必須維持在高斯模糊」、Rule「模糊程度從最小調大後，影片的聲音必須再次變模糊」、Rule「模糊程度拖到底時，必須停在可調範圍的兩端」、Rule「沒有選高斯模糊時，必須保留原本的模糊程度」、Rule「影片暫停時調整模糊程度，影片必須維持暫停」、Rule「影片暫停時調整模糊程度，恢復播放後必須以新的程度作用」、Rule「聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留」、Rule「插件更新後，聽力干擾必須沿用原本的背景噪音設定」、Rule「插件開關關閉時調整的聽力干擾，必須在打開插件開關後作用」、Rule「打開再關閉跟讀後，聽力干擾的設定必須維持不變」、Rule「跟讀開啟時調整的聽力干擾，必須在關閉跟讀後作用」`：選「高斯模糊」時顯示「模糊程度」的百分比與滑桿；`PluginDisplaySettings` 記住模糊程度並與噪音音量分開保存；`VideoBlur` 以目前的程度模糊，0% 時恢復原聲而且不算無法使用；`BrowserVideoSound` 與音訊圖依程度漸變截止頻率與補償，不重新接入影片，讓這些 Rule 通過
- [X] T035 [重構] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「使用者從未操作過時，聽力干擾必須為預設的選項」、Rule「第一次選高斯模糊時，模糊程度必須為預設的程度」、Rule「模糊程度調大後，影片的聲音必須立即變得更模糊」、Rule「模糊程度調小後，影片的聲音必須立即變得比較清楚」、Rule「調整模糊程度時，影片必須繼續播放」、Rule「模糊程度為最小時，影片的聲音必須是原聲」、Rule「模糊程度為最小時，聽力干擾必須維持在高斯模糊」、Rule「模糊程度從最小調大後，影片的聲音必須再次變模糊」、Rule「模糊程度拖到底時，必須停在可調範圍的兩端」、Rule「沒有選高斯模糊時，必須保留原本的模糊程度」、Rule「影片暫停時調整模糊程度，影片必須維持暫停」、Rule「影片暫停時調整模糊程度，恢復播放後必須以新的程度作用」、Rule「聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留」、Rule「插件更新後，聽力干擾必須沿用原本的背景噪音設定」、Rule「插件開關關閉時調整的聽力干擾，必須在打開插件開關後作用」、Rule「打開再關閉跟讀後，聽力干擾的設定必須維持不變」、Rule「跟讀開啟時調整的聽力干擾，必須在關閉跟讀後作用」`：整理模糊程度與噪音音量兩組滑桿的共用部分、`VideoBlur` 的判斷、音訊圖的程度換算與 step，不改變行為

## Phase 14：修正 frontend/背景噪音.feature

**驗收 AC**：AC-02

**NFR 約束**：NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007

**預計修改**：無

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「插件設定顯示下列聽力干擾設定：」` — 設定表格的欄位與測試寫法以此為準
- `spec.md › NFR-001、NFR-002、NFR-003、NFR-004、NFR-005、NFR-007` — NFR 約束的原文以此為準

- [X] T036 [紅燈] 範疇：`specs/truth/features/frontend/背景噪音.feature ＞ Rule「插件開關關閉時調整的背景噪音設定，必須在打開插件開關後作用」、Rule「沒有選噪音時，必須保留原本的噪音音量」`：撰寫 2 條 Rule、3 個 Example 的 step definitions，確認因句型「插件設定顯示下列聽力干擾設定：」的 step 還不認得「模糊程度」欄而失敗
- [X] T037 [綠燈] 範疇：`specs/truth/features/frontend/背景噪音.feature ＞ Rule「插件開關關閉時調整的背景噪音設定，必須在打開插件開關後作用」、Rule「沒有選噪音時，必須保留原本的噪音音量」`：確認選「噪音」時不顯示模糊程度、不新增產品程式，讓這些 Rule 通過
- [X] T038 [重構] 範疇：`specs/truth/features/frontend/背景噪音.feature ＞ Rule「插件開關關閉時調整的背景噪音設定，必須在打開插件開關後作用」、Rule「沒有選噪音時，必須保留原本的噪音音量」`：確認 step 沒有重複的讀取，不改變行為

## Phase 15：移除

**不另列任務**：

- features/frontend/聽力干擾.feature ＞ Rule「聽力干擾與噪音音量在重新開啟瀏覽器後必須保留」：改名為「聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留」，由 Phase 13 實作，沒有要移除的程式

## Phase 16：NFR 重構

- [X] T039 修改 `tests/e2e/perf/videoBlurAudio.spec.ts`：3 段說話的聲音在 −14、−18、−23 LUFS，以 1%、5%、10%…100% 的每一種模糊程度比較模糊前後的平均響度與峰值，並確認 0% 與原聲相同、程度越大留下的高頻越少；`tests/e2e/perf/README.md` 記下結果
  - 📎 必讀：`spec.md › NFR-001` — 模糊後的響度與不得破音的要求以此為準
  - 📎 必讀：`spec.md › SC-003` — 每一種模糊程度的門檻以此為準
  - 📎 必讀：`research.md › R-01、R-05` — 音訊圖的參數與量測方式以此為準
- [X] T040 修改 `tests/e2e/perf/interferenceTiming.spec.ts` 與 `tests/e2e/perf/interfaceLayout.spec.ts`：量測調整模糊程度到影片的聲音改變的時間 15 次，調整期間播放位置持續前進；5 種介面語言的設定面板在顯示模糊程度時沒有文字重疊或超出；`tests/e2e/perf/README.md` 記下結果
  - 📎 必讀：`spec.md › NFR-002` — 調整時影片不得沒有聲音、暫停或改變播放位置的要求以此為準
  - 📎 必讀：`spec.md › NFR-004` — 生效時限的要求以此為準
  - 📎 必讀：`spec.md › SC-001` — 時限的門檻以此為準
  - 📎 必讀：`research.md › R-05` — 量測方式以此為準

## Phase 17：Polish

- [X] T041 在根目錄執行 `npm run lint`、`npm run typecheck`、`npm run arch` 與 `npm run format`，修正 `apps/extension`、`packages/core` 與 `tests/e2e` 的程式碼問題
- [X] T042 執行 `npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤，並確認正式版 `apps/extension/.output/chrome-mv3` 不含 `ext-video-sound-output`

## Phase 18：Verify

- [X] T043 [驗證] 執行所有端點的完整測試並與上次結果比對
