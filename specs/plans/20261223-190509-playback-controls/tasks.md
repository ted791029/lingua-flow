---

description: "LinguaFlow 快速切換與背景噪音的實作任務清單"
---

# 任務：LinguaFlow 快速切換與背景噪音

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

這個 plan 沒有新增或修改套件，沿用既有的 workspace 與 `specs/truth/techstack.md` 的套件安裝清單；製作噪音音檔用的 FFmpeg 以容器執行，不安裝在專案中。

## Phase 2：Foundational

既有的架構測試（`eslint.config.js` 的 `no-restricted-imports`、`no-restricted-globals` 與 `no-restricted-syntax`，以 `npm run arch` 執行）以 `domain/`、`application/`、`adapter/`、`ui/` 目錄為單位檢查，已涵蓋這個 plan 新增的 `apps/extension/src/adapter/noise/` 與其他目錄，不另列架構測試的任務。

- [X] T001 修改 `tests/e2e/support/fakeYoutube.ts`：播放器加上 `getVolume()`、`isMuted()`、`setVolume()`、`mute()`、`unMute()`，每次載入或換影片時音量為 100、沒有靜音，改變時主播放器發出 `volumechange`；`video.volume` 依播放器音量乘以固定的響度標準化比例（例如 0.5），與 `getVolume()` 不同；`video` 元素維持 `muted`，不隨 `isMuted()` 改變，讓不准自動出聲的瀏覽器仍能自動播放影片；`window.__fakeYoutube` 加上開始與結束緩衝的控制（發出 `waiting`、`playing` 事件並停住、恢復影片位置，期間 `paused` 仍為 `false`），沿用既有的 `setAdShowing` 模擬廣告；頁面加上搜尋框 `input[name="search_query"]`，並在播放器右側保留可以點按的空白；影片資料新增 360 度影片的標記，標記為是時提供 `getSphericalProperties()`，焦點不在輸入框時按 `a`、`s`、`d` 會改變 `yaw` 或 `pitch`；另外記錄頁面收到的這三個按鍵次數。既有影片的行為不變，不撰寫任何 step definitions 與 Driver
  - NFR 約束：NFR-005
  - 📎 必讀：`research.md › R-05` — 假頁面要擴充的項目以此為準
  - 📎 必讀：`research.md › R-01、R-03` — 按鍵攔截後頁面收不到按鍵，以及播放器音量與 `video.volume` 不同的行為以此為準
  - 📎 必讀：`techstack.md › 測試 › 假 YouTube 頁面` — 假頁面的範圍以此為準
  - 📎 必讀：`spec.md › NFR-005` — 每個驗收情境都要能自動驗證的要求以此為準
- [X] T002 修改 `tests/e2e/support/browser.ts`：`launchBrowserWithExtension` 增加選項，可以在啟動時不帶 `--autoplay-policy=no-user-gesture-required`；沒有指定時照舊帶這個旗標，既有的呼叫不用改
  - NFR 約束：NFR-005
  - 📎 必讀：`research.md › R-05` — 自動播放限制的測試方式以此為準
  - 📎 必讀：`features/frontend/dsl.md › 重新開啟瀏覽器，操作頁面之前不准發出聲音` — 這個選項要支援的啟動方式以此為準
  - 📎 必讀：`spec.md › NFR-005` — 每個驗收情境都要能自動驗證的要求以此為準
- [X] T003 新增影片的固定資料 `tests/e2e/fixtures/videos/street-coffee.json`、`tests/e2e/fixtures/videos/evening-show.json`、`tests/e2e/fixtures/videos/slow-start.json`、`tests/e2e/fixtures/videos/rainy-window.json`、`tests/e2e/fixtures/videos/sky-tour.json`（標記為 360 度影片）與 `tests/e2e/fixtures/videos/morning-greeting.json`（長度 6 分鐘），字幕的內容、順序與時間依各 feature 的 `# 預設值：` 註解，「[Music] Hello everyone.」含每個字的時間，讓標示與第一個說出的字的時間不同；在 `tests/e2e/fixtures/translations.json` 加上這些字幕的繁體中文翻譯；六部影片都能由 `tests/e2e/support/fakeYoutube.ts` 的 `loadVideoByTitle` 載入。`tests/e2e/fixtures/videos/morning-talk.json` 與 `tests/e2e/fixtures/videos/store-story.json` 已符合註解，不用改
  - NFR 約束：NFR-005
  - 📎 必讀：`features/frontend/快速切換.feature › 預設值` — 五部影片的字幕內容、順序與時間以此為準
  - 📎 必讀：`features/frontend/學習時間.feature › Morning Greeting` — 整部只有一句話的影片以此為準
  - 📎 必讀：`research.md › R-02` — 說話開始時間與出現時間的差別以此為準
  - 📎 必讀：`spec.md › NFR-005` — 每個驗收情境都要能自動驗證的要求以此為準
- [X] T004 建立插件讀取與輸出噪音的可替換模組：`apps/extension/src/adapter/platform/noiseAudio.ts` 匯出以 `fetch()` 讀取插件內音檔並回傳 `ArrayBuffer` 的函式，以及把噪音的最後一個節點接到 `AudioContext.destination` 的函式；`apps/extension/src/adapter/platform-test/noiseAudio.ts` 匯出相同簽章的函式，讀取可由 `apps/extension/src/adapter/platform-test/testControl.ts` 的控制事件改為失敗與恢復（換影片後維持），輸出前多接一個 `AnalyserNode`，每 50 毫秒把種類、增益與量到的 RMS 寫在 `[data-testid="ext-noise-output"]` 的 `data-noise-type`、`data-noise-gain`、`data-noise-level`，沒有在播放時為 `none`、`0`、`0`；由 `apps/extension/src/adapter/platform/index.ts` 與 `apps/extension/src/adapter/platform-test/index.ts` 匯出，以別名 `#platform` 取用。這時還沒有任何程式呼叫它們，噪音何時播放、播放哪一種由 `frontend/背景噪音.feature` 的綠燈實作；`npm run build -w extension` 與 `npm run build:test -w extension` 都成功
  - NFR 約束：NFR-005
  - 📎 必讀：`research.md › R-03、R-05` — 音訊圖的節點、測試版多接的量測與失敗控制以此為準
  - 📎 必讀：`ui/ui-contract.md › UI-05 › 測試版提供的讀值` — 屬性名稱、值與更新間隔以此為準
  - 📎 必讀：`techstack.md › 測試 › 插件測試版` — 測試版替換的範圍以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準
  - 📎 必讀：`spec.md › NFR-005` — 不靠人耳判定噪音的要求以此為準
- [X] T005 建立 `apps/extension/tools/noise/build.mjs` 與 `apps/extension/tools/noise/sources.json`：`sources.json` 列出四種噪音的名稱、作者、來源網址、授權、原始檔的 SHA-256 與選用片段的起點；`build.mjs` 以容器 `mwader/static-ffmpeg:8.0` 執行 FFmpeg，白噪音以 `anoisesrc` 產生，其他三種從 `apps/extension/tools/noise/source/` 的原始錄音取 62 秒，把最後 2 秒與最前 2 秒以等功率曲線交叉淡化成 60 秒，再以固定增益調到 −18 LUFS、真實峰值不超過 −1 dBTP，輸出單聲道 48 kHz、Opus 64 kbps 的 Ogg 檔到 `apps/extension/src/adapter/noise/audio/`；原始檔的 SHA-256 不符、編碼後的平均響度與 −18 LUFS 相差超過 0.5 時以非 0 結束並寫出是哪一種；可以只指定一種執行。`.gitignore` 排除 `apps/extension/tools/noise/source/`。以 `node apps/extension/tools/noise/build.mjs white` 產生 `apps/extension/src/adapter/noise/audio/white.ogg` 成功
  - NFR 約束：NFR-003、NFR-006
  - 📎 必讀：`research.md › R-04` — 來源、製作步驟、響度與版控的範圍以此為準
  - 📎 必讀：`techstack.md › 開發工具 › 噪音音檔的製作` — 使用的工具以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準
  - 📎 必讀：`spec.md › NFR-003、NFR-006` — 循環接點與平均響度的要求以此為準
- [X] T006 製作其餘三種噪音並列出授權：使用者已把 research.md 列出的三個原始錄音（Freesound 要登入才能下載）放在 `apps/extension/tools/noise/source/`，並試聽選定沒有聽得懂的字句、喊叫、音樂或突發聲響的 62 秒片段；把 SHA-256 與片段的起點寫進 `apps/extension/tools/noise/sources.json`，以 `node apps/extension/tools/noise/build.mjs` 產生 `apps/extension/src/adapter/noise/audio/cafe.ogg`、`apps/extension/src/adapter/noise/audio/street.ogg` 與 `apps/extension/src/adapter/noise/audio/rain.ogg`；在 `THIRD_PARTY_LICENSES.md` 加上四種噪音的名稱、作者、來源網址、授權與改作內容。錄音還沒有放好或還沒有選定片段時停下來請使用者提供，不以其他聲音代替；主要來源都不合適時改用備用來源並同步修改這兩個檔案
  - NFR 約束：NFR-004、NFR-006
  - 📎 必讀：`research.md › R-04` — 主要與備用來源、選段條件與授權清單的內容以此為準
  - 📎 必讀：`spec.md › FR-019` — 授權與授權清單的要求以此為準
  - 📎 必讀：`spec.md › NFR-004、NFR-006` — 隨插件提供與四種噪音一樣大聲的要求以此為準
  - 📎 必讀：`plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

## Phase 3：frontend/快速切換.feature

**驗收 AC**：AC-01、AC-02、AC-03

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`apps/extension/src/domain/DisplaySentence.ts`、`SubtitleTrack.ts`、`PluginDisplaySettings.ts`，`apps/extension/src/application/QuickSwitch.ts`、`BilingualSubtitle.ts`，`apps/extension/src/application/port/QuickSwitchScreen.ts`、`ExplanationPanel.ts`、`Playback.ts`、`SettingsStore.ts`，`apps/extension/src/adapter/youtube/YouTube.ts`，`apps/extension/src/adapter/storage/displaySettingsStore.ts`，`apps/extension/src/ui/PluginUi.ts`、`App.tsx`、`SettingsPanel.tsx`、`QuickSwitchHint.tsx`、`quickSwitchKeys.ts`、`strings.ts`，`apps/extension/src/ui/styles/tokens.css`、`overlay.css`，`apps/extension/src/entrypoints/content/index.tsx`，`packages/core/src/application/ExplanationView.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › QuickSwitch、QuickSwitchScreen、ExplanationPanel、DisplaySentence、SubtitleTrack、Playback、PluginDisplaySettings、BilingualSubtitle、ExplanationView、YouTube、PluginUi` — 這個範疇要實作的類別、操作與實作關係以此為準，`ExplanationPanel` 由哪個類別實作也看這裡
- `research.md › R-01、R-02` — 按鍵的攔截與放行、句子的定位、跳轉位置與切換目標的做法以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T007 [紅燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：撰寫 44 條 Rule、62 個 Example 的 step definitions 與 Driver，確認因設定面板沒有 `ext-settings-quick-switch` 與 `ext-settings-keys`、播放器上沒有 `ext-quick-switch-hint`，按下 A、S、D 影片不會切換句子而失敗
- [X] T008 [綠燈] 範疇：`specs/truth/features/frontend/快速切換.feature`：在設定面板加上「快速切換」的開關與按鍵說明，由 `PluginDisplaySettings` 記住並同步到其他分頁；以 `apps/extension/src/ui/quickSwitchKeys.ts` 在 `window` 的捕獲階段攔下要處理的按鍵，輸入文字、按著修飾鍵、廣告、沒有字幕或開關關閉時放行；`SubtitleTrack` 找出有人說話的本句、上一句、下一句與第一句，`QuickSwitch` 依此從說話開始前 0.1 秒播放、記住前一次切換到的句子、在不能切換時不改變影片，並經 `ExplanationPanel` 關閉解釋面板；`BilingualSubtitle` 在提早播放的期間不顯示前一句；播放器上方短暫顯示提示；開關、按鍵說明與提示的樣式逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T009 [重構] 範疇：`specs/truth/features/frontend/快速切換.feature`：整理`QuickSwitch` 的句子定位與切換、按鍵監聽、設定面板的列與 step，不改變行為

## Phase 4：frontend/滑鼠暫停.feature

**驗收 AC**：AC-02

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`apps/extension/src/application/HoverPause.ts`、`QuickSwitch.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › HoverPause、QuickSwitch` — 滑鼠暫停與快速切換的操作和兩者的關係以此為準
- `research.md › R-02` — 切換前後滑鼠暫停與面板的先後以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T010 [紅燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature ＞ Rule「使用者暫停的影片，滑鼠移到字幕上時必須維持暫停」、Rule「插件不能恢復由使用者暫停的影片」、Rule「滑鼠停在字幕上時使用者手動播放後，插件不能再暫停影片」、Rule「滑鼠離開後再次移入字幕時，影片必須再次暫停」`：撰寫 4 條 Rule、6 個 Example 的 step definitions，確認因快速切換沒有依滑鼠是否在字幕框內把滑鼠暫停改為使用者接手或未介入，句型「使用者暫停影片」與「使用者播放影片」的 step 也尚未改寫而失敗
- [X] T011 [綠燈] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature ＞ Rule「使用者暫停的影片，滑鼠移到字幕上時必須維持暫停」、Rule「插件不能恢復由使用者暫停的影片」、Rule「滑鼠停在字幕上時使用者手動播放後，插件不能再暫停影片」、Rule「滑鼠離開後再次移入字幕時，影片必須再次暫停」`：`QuickSwitch` 改變影片前呼叫 `HoverPause.userPlayed`，滑鼠仍在字幕框內時改為使用者接手、不再次暫停，移出後再移入才暫停，提早播放的期間字幕框暫時消失不算移出，讓這些 Rule 通過
- [X] T012 [重構] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature ＞ Rule「使用者暫停的影片，滑鼠移到字幕上時必須維持暫停」、Rule「插件不能恢復由使用者暫停的影片」、Rule「滑鼠停在字幕上時使用者手動播放後，插件不能再暫停影片」、Rule「滑鼠離開後再次移入字幕時，影片必須再次暫停」`：整理`HoverPause` 的狀態轉換與 step，不改變行為

## Phase 5：frontend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`packages/core/src/application/ExplanationView.ts`，`apps/extension/src/ui/SubtitleOverlay.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ExplanationView、ExplanationPanel、QuickSwitch` — 面板的停留開啟與關閉的操作以此為準
- `research.md › R-02` — 快速切換關閉面板的先後以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T013 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「字幕換句而滑鼠沒有移動時，解釋面板不能開啟」`：撰寫 3 條 Rule、4 個 Example 的 step definitions，確認因解釋面板被快速切換關閉後、滑鼠仍停在原本的單字上時會再次開啟，句型「開啟插件的設定」「關閉插件設定的 {設定項目}」與「使用者播放影片」的 step 也尚未改寫而失敗
- [X] T014 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「字幕換句而滑鼠沒有移動時，解釋面板不能開啟」`：面板因快速切換關閉後，`ExplanationView.pointerMoved` 要等滑鼠離開該詞再停留才重新計時，字幕在提早播放的期間消失又出現時也一樣，讓這些 Rule 通過
- [X] T015 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「字幕換句而滑鼠沒有移動時，解釋面板不能開啟」`：整理`ExplanationView` 的停留計時與 step，不改變行為

## Phase 6：frontend/背景噪音.feature

**驗收 AC**：AC-04、AC-05、AC-06、AC-07、AC-08、AC-09

**NFR 約束**：NFR-001、NFR-002、NFR-005、NFR-006

**預計修改**：`apps/extension/src/domain/NoiseType.ts`、`PluginDisplaySettings.ts`，`apps/extension/src/application/BackgroundNoise.ts`，`apps/extension/src/application/port/NoiseOutput.ts`、`NoiseScreen.ts`、`VideoVolume.ts`、`Playback.ts`、`SettingsStore.ts`、`SubtitleSource.ts`，`apps/extension/src/adapter/noise/BrowserNoiseOutput.ts`，`apps/extension/src/adapter/youtube/YouTube.ts`，`apps/extension/src/adapter/messaging/bridge.ts`，`apps/extension/src/adapter/storage/displaySettingsStore.ts`，`apps/extension/src/ui/PluginUi.ts`、`SettingsPanel.tsx`、`quickSwitchKeys.ts`、`strings.ts`，`apps/extension/src/ui/styles/overlay.css`，`apps/extension/src/entrypoints/content/index.tsx`，`apps/extension/wxt.config.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › BackgroundNoise、NoiseType、NoiseOutput、NoiseScreen、VideoVolume、BrowserNoiseOutput、PluginDisplaySettings、Playback、YouTube、PluginUi` — 這個範疇要實作的類別、操作與實作關係以此為準
- `research.md › R-01、R-03、R-05` — 攔下按鍵後通知使用者已操作、噪音的播放、停止、音量、失敗與重試，以及測試版量測的做法以此為準
- `spec.md › NFR-001、NFR-002、NFR-005、NFR-006` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T016 [紅燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：撰寫 36 條 Rule、51 個 Example 的 step definitions 與 Driver，確認因設定面板沒有 `ext-settings-noise`，影片頁沒有 `ext-noise-output`而失敗
- [X] T017 [綠燈] 範疇：`specs/truth/features/frontend/背景噪音.feature`：在設定面板加上「背景噪音」的開關、種類、噪音音量的滑桿與無法播放的訊息和重試，由 `PluginDisplaySettings` 記住並同步到其他分頁；`BackgroundNoise` 依插件開關、設定、影片的播放、緩衝與廣告決定播放、停止、更換種類或重試，大小為 YouTube 音量乘以噪音音量；`YouTube` 在頁面環境讀取播放器的 `getVolume()` 與 `isMuted()`，經 `apps/extension/src/adapter/messaging/bridge.ts` 交給內容腳本；`BrowserNoiseOutput` 以 `#platform` 讀取 `apps/extension/src/adapter/noise/audio/` 的音檔，用循環的音源與增益節點播放，瀏覽器還不准發出聲音時不算無法播放，在使用者第一次點擊或按鍵後開始，被快速切換攔下的按鍵由 `apps/extension/src/ui/quickSwitchKeys.ts` 直接通知；`apps/extension/wxt.config.ts` 把音檔加入只開放給 YouTube 的 `web_accessible_resources`；設定面板的樣式與較小播放器的捲動逐條移植原型 `extension-video.html`，讓 feature 通過
- [X] T018 [重構] 範疇：`specs/truth/features/frontend/背景噪音.feature`：整理`BackgroundNoise` 的狀態判斷、`BrowserNoiseOutput` 的音訊圖、設定面板的列與 step，不改變行為

## Phase 7：frontend/加入單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-005

**預計修改**：`apps/extension/src/application/VocabularyActions.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularyCollector、ExplanationView` — 已送出的加入與切換在面板關閉後照常完成的操作以此為準
- `spec.md › NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T019 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色」`：撰寫 1 條 Rule、2 個 Example 的 step definitions，確認因句型「使用者暫停影片」的 step 尚未改寫而失敗
- [X] T020 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色」`：確認改寫後的 step 通過，解釋面板自動關閉後已送出的加入與切換照常完成並更新標色的行為不變，只有改寫後的 step 顯示行為與 Rule 不符時才修改預計修改列出的檔案，讓這些 Rule 通過
- [X] T021 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色」`：整理改寫後的 step 與它用到的 Driver，不改變行為

## Phase 8：frontend/學習時間.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`apps/extension/src/domain/StudyTimeCounter.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › StudyTimer` — 重聽計入、跳過不計入的操作以此為準
- `research.md › R-02` — 快速切換改變影片位置的方式以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T022 [紅燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「以快速切換重聽的播放時間必須計入學習時間」、Rule「服務無法連線時的學習時間必須在恢復後補記」`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因快速切換往回跳後重聽的播放時間還沒有計入學習時間，句型「使用者暫停影片」的 step 也尚未改寫而失敗
- [X] T023 [綠燈] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「以快速切換重聽的播放時間必須計入學習時間」、Rule「服務無法連線時的學習時間必須在恢復後補記」`：以快速切換往回跳時重設計時的基準、之後重聽的播放時間照常累計，只有改寫後的 step 顯示行為與 Rule 不符時才修改預計修改列出的檔案，讓這些 Rule 通過
- [X] T024 [重構] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「以快速切換重聽的播放時間必須計入學習時間」、Rule「服務無法連線時的學習時間必須在恢復後補記」`：整理學習時間的取樣與 step，不改變行為

## Phase 9：frontend/雙語字幕.feature

**驗收 AC**：無

**NFR 約束**：NFR-005

**預計修改**：`apps/extension/src/ui/SettingsPanel.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › PluginUi、PluginDisplaySettings` — 設定面板與顯示字幕翻譯的操作以此為準
- `spec.md › NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T025 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」`：撰寫 6 條 Rule、7 個 Example 的 step definitions，確認因句型「開啟插件的設定」「關閉插件設定的 {設定項目}」「打開插件設定的 {設定項目}」「插件設定的 {設定項目} 為 {開關狀態}」與「關閉插件的設定」的 step 尚未改寫而失敗
- [X] T026 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」`：確認改寫後的 step 通過，設定面板加上兩組新設定後，「顯示字幕翻譯」的開關、保存與關閉面板的方式不變，只有改寫後的 step 顯示行為與 Rule 不符時才修改預計修改列出的檔案，讓這些 Rule 通過
- [X] T027 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」`：整理插件設定的 step 與 Driver，不改變行為

## Phase 10：重跑

- [X] T028 [重跑] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「加入前，解釋面板必須在加入的操作旁顯示將存的翻譯」、Rule「解釋面板不能修改將存的翻譯」、Rule「加入單字庫後，插件字幕必須立即依狀態標示該單字」、Rule「在解釋面板切換狀態後，插件字幕必須立即改為新狀態的標示」、Rule「選取的內容已在單字庫時，解釋面板必須顯示它的狀態」、Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「片語與單字的標示重疊時，兩者必須同時看得到」、Rule「重新整理影片頁後，插件字幕必須依單字庫標示」、Rule「沒有辭典的語言，解釋面板必須顯示標示過的機器翻譯」、Rule「字幕語言不是學習語言時，解釋面板必須說明不能加入的原因」、Rule「自動翻譯的字幕，解釋面板必須說明不能加入的原因」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「長度相同的片語重疊時必須以句中先出現的片語標示」、Rule「解釋面板的加入區只能有記憶中與已熟練兩個按鈕」、Rule「選取的內容已在單字庫時，目前狀態的按鈕必須標示為目前的狀態且不能按」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」、Rule「加入時才發現內容已在單字庫，必須維持並顯示它實際的狀態」`：預設值只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T029 [重跑] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：句型「開啟影片 {影片}」只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
- [X] T030 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「不符合計時條件的播放不能計入學習時間」、Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」、Rule「服務無法連線時，打開開關必須提示服務未啟動」、Rule「服務恢復連線後，重新打開插件開關必須就能使用」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」`：句型「開啟影片 {影片}」只改說明；句型「影片播放 {分鐘} 分鐘」只改說明；句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放 {分鐘} 分鐘」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
- [X] T031 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「點選單字後，解釋面板必須顯示選取的內容、原句與辭典解釋」、Rule「解釋面板不能自動顯示 AI 解釋」、Rule「請 AI 解釋時，解釋面板必須顯示依原句以母語寫的解釋」、Rule「解釋面板開啟時，影片必須維持暫停」、Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」、Rule「辭典沒有收錄時，解釋面板必須顯示沒有收錄與標示過的機器翻譯」、Rule「AI 解釋失敗時，解釋面板必須提示失敗」、Rule「AI 解釋失敗時，解釋面板必須保留已顯示的機器翻譯」、Rule「點選日文動詞時，選取的內容必須包含它的詞尾變化」、Rule「點選有詞形變化的單字時，解釋面板必須顯示原形與原形的辭典解釋」、Rule「換到另一部影片時，解釋面板必須關閉」、Rule「服務無法連線而無法查詢辭典時，解釋面板必須提示查詢失敗」、Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」、Rule「沒有可用的母語辭典又無法機器翻譯時，解釋面板必須提示無法翻譯」、Rule「拖曳選取時，插件字幕必須即時標示目前選到的詞」、Rule「拖曳選取放開滑鼠前，解釋面板不能開啟」、Rule「拖曳選取放開後，解釋面板必須以選到的片語開啟」、Rule「解釋面板必須出現在插件字幕框的上方，並左右對齊選取的內容」、Rule「在字幕上拖曳選取不能選到字幕以外的頁面文字」、Rule「在字幕上拖曳選取不能改變影片的播放狀態」、Rule「滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉」、Rule「解釋面板自動關閉且滑鼠不在字幕上時，影片必須繼續播放」、Rule「滑鼠從選取的內容移進解釋面板時，面板必須維持開啟」、Rule「滑鼠在自動關閉之前回到解釋面板時，面板不能關閉」、Rule「解釋面板自動關閉時，必須捨棄等待中的 AI 解釋」、Rule「解釋面板的原句必須是選取內容所在的顯示句」、Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」、Rule「請 AI 解釋時，送出的上下文只能有所屬的字幕句與前後各一句」、Rule「由右往左拖曳時，必須選出兩個詞之間相連的片語」、Rule「拖到字幕框外放開時，必須以拖曳中最後經過的詞為終點」、Rule「選取內容靠近播放器邊緣時，解釋面板必須往內移到播放器內」、Rule「解釋面板自動關閉時滑鼠仍在字幕上，影片必須維持暫停」、Rule「拖曳經過的詞必須在時限內標示為選取中」、Rule「滑鼠停在單字上不到開啟的時限時，解釋面板不能開啟」、Rule「滑鼠停在單字上達到開啟的時限時，解釋面板必須以該單字開啟」、Rule「解釋面板開啟時滑鼠停在另一個單字上，面板必須改以該單字為對象」、Rule「解釋面板改以另一個單字為對象時，必須捨棄等待中的 AI 解釋」、Rule「滑鼠停在選取片語中的單字上時，選取的內容不能改變」、Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」、Rule「滑鼠移進解釋面板途中短暫經過別的單字時，面板必須維持原本的內容」、Rule「滑鼠停在單字上時，解釋面板必須在時限內開啟」、Rule「解釋面板的內容放不下時，必須能在面板內捲動看到全部內容」、Rule「解釋面板的內容放不下時，加入單字庫的按鈕必須不必捲動就能按到」`：預設值只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/查詢解釋.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T032 [重跑] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature ＞ Rule「滑鼠移到插件字幕上時，播放中的影片必須暫停」、Rule「影片因滑鼠暫停時，插件字幕必須停留在該句」、Rule「滑鼠移開插件字幕時，由插件暫停的影片必須繼續播放」、Rule「影片因滑鼠暫停時關閉開關，影片必須繼續播放」`：預設值只改說明；句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/滑鼠暫停.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T033 [重跑] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「在網站更改的狀態必須在開啟影片後反映到插件字幕」、Rule「刪除的單字在插件字幕上不能再標色」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「在單字庫查看解釋時必須使用加入時辨識出的原形」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」`：句型「開啟影片 {影片}」只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
- [X] T034 [重跑] 範疇：`specs/truth/features/frontend/網站導覽.feature ＞ Rule「首頁必須以卡片顯示當前學習語言的學習時間與詞彙量」`：句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」` — 句型的說明改了什麼以此為準
- [X] T035 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋」、Rule「尚未選擇學習語言時，解釋面板必須說明不能加入的原因」、Rule「尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作」、Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「尚未選擇學習語言時，播放不能計入學習時間」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語」、Rule「尚未設定母語時不能查詢解釋」、Rule「尚未設定母語時不能請 AI 解釋」`：句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明；句型「影片播放 {分鐘} 分鐘」只改說明；句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放 {分鐘} 分鐘」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
- [X] T036 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「使用者從未操作過時，插件開關必須為關閉」、Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「開關開啟時，插件字幕必須同時顯示原文與母語翻譯」、Rule「開關開啟時，YouTube 原本的字幕不能顯示」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「開關的狀態必須在重新開啟瀏覽器後保留」、Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」、Rule「YouTube 字幕未打開時，必須提示開啟字幕」、Rule「沒有字幕可讀取時，影片必須照常播放」、Rule「重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」、Rule「超過兩行的句子必須切成多條依序顯示」、Rule「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「縮寫與小數點不能視為句末」、Rule「插件開關與設定按鈕必須依序顯示在播放器控制列右側」、Rule「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」`：句型「開啟影片 {影片}」只改說明；預設值只改說明；句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」` — 預設值註解改了什麼以此為準

## Phase 11：移除

**不另列任務**：

- `domain/ood-linguaflow.puml` ＞ `VocabularyCollector` 到 `VocabularyBook`、`VocabularyEntry`、`LanguagePreference` 的依賴線：只刪主圖上的線，程式原本就經 `VocabularyService` 操作單字庫，沒有要移除的產品程式、step 或 Driver

- [X] T037 刪除 `tests/e2e/steps/modules/字幕/插件設定.ts` 的 step「按 Esc」；`tests/e2e/drivers/modules/字幕/PluginSettingsDriver.ts` 的 `pressEscape` 仍由句型「關閉插件的設定」使用時保留，沒有使用時一併刪除；刪除後搜尋 `tests/e2e/steps/` 沒有「按 Esc」的 step
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「按 Esc」` — 被刪除的句型與取代它的句型以此為準

## Phase 12：技術項

**不另列任務**：

- 依賴線 `BilingualSubtitle --> ServiceStatus` 在程式中沒有需要它的行為：合併 main 後 `apps/extension/src/application/BilingualSubtitle.ts` 已持有並使用 `ServiceStatus`，domain-design 判定保留這條線，程式不用改
- 依賴線 `ExplanationView --> AiExplanation` 在程式中沒有需要它的行為：合併 main 後 `packages/core/src/application/ExplanationView.ts` 已持有 `AiExplanation`，domain-design 判定保留這條線，程式不用改
- 依賴線 `VocabularyCollector --> VocabularyBook` 在程式中沒有需要它的行為：domain-design 已從主圖刪除這條線，程式原本就沒有這個依賴，不用改
- 依賴線 `VocabularyCollector --> VocabularyEntry` 在程式中沒有需要它的行為：domain-design 已從主圖刪除這條線，程式原本就沒有這個依賴，不用改
- 依賴線 `VocabularyCollector --> LanguagePreference` 在程式中沒有需要它的行為：domain-design 已從主圖刪除這條線，程式原本就沒有這個依賴，不用改

- [X] T038 修改 `apps/extension/src/entrypoints/page.ts` 與 `apps/extension/src/adapter/youtube/YouTube.ts`：YouTube 字幕打開或關閉時立即讓插件得知字幕軌改變，不等下一次 250 毫秒的輪詢；關閉 YouTube 字幕後立刻按 A、S、D 不切換句子，按鍵照原本的用途
  - 📎 必讀：`技術項.md › 關閉 YouTube 字幕後約 250 毫秒內按 A、S、D 仍會切換句子，違反 FR-005` — 要修正的問題以此為準
  - 📎 必讀：`spec.md › FR-005` — 不得觸發快速切換的情況以此為準

## Phase 13：NFR 重構

**不另列任務**：

- NFR-005：測試環境由 Phase 2 建立，每個 Feature Phase 都以它為 NFR 約束，噪音的種類、大小與有沒有聲音由 `ext-noise-output` 的讀值判定，最後由 Verify 執行全部驗收；「重複執行 10 次結果一致」依使用者的偏好不排多趟測試，需要時手動執行 `bash tests/tools/repeat-acceptance.sh`

- [X] T039 建立 `tests/e2e/perf/quickSwitch.spec.ts`：在假 YouTube 頁面以 `performance.now()` 量測按下 A、S、D 到影片跳到目標句並開始播放的時間、開始播放的位置與第一個字說出時間的差、提示出現與消失的時間，以及切換「快速切換」的開關到生效的時間，各量 15 次，對照 SC-001、SC-002、SC-010 與 SC-008 的門檻，不符時失敗；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts quickSwitch` 執行
  - 📎 必讀：`spec.md › NFR-001` — 快速切換反應時間的要求以此為準
  - 📎 必讀：`spec.md › SC-001、SC-002、SC-008、SC-010` — 各項門檻以此為準
  - 📎 必讀：`research.md › R-02、R-05` — 播放位置的決定與量測方式以此為準
- [X] T040 建立 `tests/e2e/perf/noiseTiming.spec.ts`：在假 YouTube 頁面以 `performance.now()` 量測影片開始播放、暫停，以及改變背景噪音的開關、種類、噪音音量與 YouTube 音量後，`ext-noise-output` 的讀值跟著改變的時間，每種 15 次，扣除每 50 毫秒更新一次的量測間隔後對照 SC-003 的門檻，不符時失敗；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts noiseTiming` 執行
  - 📎 必讀：`spec.md › NFR-002` — 噪音反應時間的要求以此為準
  - 📎 必讀：`spec.md › SC-003` — 時限以此為準
  - 📎 必讀：`research.md › R-03、R-05` — 預先解碼、音量升降與量測方式以此為準
- [X] T041 建立 `tests/e2e/perf/noiseAudio.spec.ts`：在 Chromium 解碼 `apps/extension/src/adapter/noise/audio/` 的四個音檔，以 `OfflineAudioContext` 各算繪 10 分鐘的循環，計算超過 10 毫秒的無聲間隔；依 ITU-R BS.1770 的 K 加權與閘門計算平均響度，檢查四種彼此相差與 −18 LUFS 的差；再依序播放四種噪音並記錄瀏覽器情境的所有連線，確認沒有連到本機、插件與假 YouTube 頁面以外的主機；對照 SC-004、SC-009 與 SC-007 的門檻，不符時失敗；結果記在 `tests/e2e/perf/README.md`；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts noiseAudio` 執行
  - 📎 必讀：`spec.md › NFR-003、NFR-004、NFR-006` — 循環接點、不連外部網站與平均響度的要求以此為準
  - 📎 必讀：`spec.md › SC-004、SC-007、SC-009` — 各項門檻以此為準
  - 📎 必讀：`research.md › R-04、R-05` — 基準響度與兩種計算方式以此為準

## Phase 14：Polish

- [X] T042 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `packages/core`、`apps/extension` 與 `tests/e2e` 的程式碼問題
- [X] T043 執行 `npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤，並確認正式版 `apps/extension/.output/chrome-mv3` 含四個噪音音檔、不含 `ext-noise-output` 與 `apps/extension/src/adapter/platform-test/` 的程式
- [X] T044 執行架構檢查 `npm run arch`：依 `specs/truth/domain/ood-linguaflow-architecture.json` 與 plan.md 的模組對照，確認 `eslint.config.js` 的規則涵蓋這次新增的模組（A4 → 插件 → `apps/extension/src/adapter/noise/`）與 L0P 新增的類別（`apps/extension/src/domain/`、`apps/extension/src/application/`），缺少時補上規則；修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 15：修正 frontend/快速切換.feature

**驗收 AC**：AC-01、AC-02、AC-03

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`apps/extension/src/domain/SubtitleTrack.ts`

**📎 必讀**：

- `truth-changes.md › features/frontend/dsl.md ＞ 句型「影片從句子 {句子} 的開頭播放」` — 跟讀與快速切換共用的測試寫法以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「影片沒有切換句子」` — 沒有切換的查證方式以此為準
- `truth-changes.md › features/frontend/dsl.md ＞ 句型「在 YouTube 的搜尋框輸入 {文字}」` — 輸入前後的切換紀錄與等待方式以此為準
- `domain/ood-linguaflow.puml › SubtitleTrack、Language` — 字幕軌判斷語言以什麼分隔詞的依賴以此為準
- `research.md › R-01、R-02` — 按鍵的攔截與放行、句子的定位與跳轉位置的做法以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T045 [紅燈] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「快速切換關閉時，按鍵不能切換句子」、Rule「插件開關關閉時，按鍵不能切換句子」、Rule「插件開關關閉時打開的快速切換，必須在打開插件開關後作用」、Rule「回到上一句時，影片必須從上一句的開頭播放」、Rule「跳到下一句時，影片必須從下一句的開頭播放」、Rule「重播本句時，影片必須從本句的開頭播放」、Rule「影片暫停時，快速切換必須讓影片從切換到的句子開始播放」、Rule「連續觸發快速切換時，必須以前一次切換到的句子為本句」、Rule「按住按鍵不放時，只能切換一次」、Rule「大寫鎖定開啟時，快速切換必須照樣可用」、Rule「本句是第一句時，回到上一句必須從第一句的開頭播放」、Rule「本句是最後一句時，跳到下一句不能改變影片的位置與播放狀態」、Rule「影片播放結束後，本句必須是最後一句」、Rule「兩句之間沒有字幕時，本句必須是剛說完的那一句」、Rule「畫面上的字幕沒有人說話時，本句必須是剛說完的那一句」、Rule「切換句子時，必須略過沒有人說話的字幕」、Rule「同一條字幕同時有聲音標示與說話內容時，必須算成一句」、Rule「一句分成多條依序顯示時，每一條必須各算一句」、Rule「還沒播到第一句時，跳到下一句必須從第一句的開頭播放」、Rule「還沒播到第一句時，回到上一句與重播本句不能改變影片的位置與播放狀態」、Rule「整份字幕沒有人說話時，快速切換不能改變影片的位置與播放狀態」、Rule「切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子」、Rule「服務無法連線或翻譯無法使用時，快速切換仍必須可用」、Rule「在設定面板開啟時切換句子，設定面板必須維持開啟」、Rule「在輸入框輸入文字時，輸入的文字必須完整出現」、Rule「在輸入框輸入文字時，按鍵不能切換句子」、Rule「同時按著修飾鍵時，按鍵不能切換句子」、Rule「沒有字幕內容可用時，按鍵不能切換句子」、Rule「播放廣告時，按鍵不能切換句子」、Rule「沒有觸發快速切換時，不能顯示提示」`：撰寫 30 條 Rule、38 個 Example 的 step definitions，確認因句型「影片從句子 {句子} 的開頭播放」、「影片沒有切換句子」與「在 YouTube 的搜尋框輸入 {文字}」的 step 尚未改寫而失敗
- [X] T046 [綠燈] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「快速切換關閉時，按鍵不能切換句子」、Rule「插件開關關閉時，按鍵不能切換句子」、Rule「插件開關關閉時打開的快速切換，必須在打開插件開關後作用」、Rule「回到上一句時，影片必須從上一句的開頭播放」、Rule「跳到下一句時，影片必須從下一句的開頭播放」、Rule「重播本句時，影片必須從本句的開頭播放」、Rule「影片暫停時，快速切換必須讓影片從切換到的句子開始播放」、Rule「連續觸發快速切換時，必須以前一次切換到的句子為本句」、Rule「按住按鍵不放時，只能切換一次」、Rule「大寫鎖定開啟時，快速切換必須照樣可用」、Rule「本句是第一句時，回到上一句必須從第一句的開頭播放」、Rule「本句是最後一句時，跳到下一句不能改變影片的位置與播放狀態」、Rule「影片播放結束後，本句必須是最後一句」、Rule「兩句之間沒有字幕時，本句必須是剛說完的那一句」、Rule「畫面上的字幕沒有人說話時，本句必須是剛說完的那一句」、Rule「切換句子時，必須略過沒有人說話的字幕」、Rule「同一條字幕同時有聲音標示與說話內容時，必須算成一句」、Rule「一句分成多條依序顯示時，每一條必須各算一句」、Rule「還沒播到第一句時，跳到下一句必須從第一句的開頭播放」、Rule「還沒播到第一句時，回到上一句與重播本句不能改變影片的位置與播放狀態」、Rule「整份字幕沒有人說話時，快速切換不能改變影片的位置與播放狀態」、Rule「切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子」、Rule「服務無法連線或翻譯無法使用時，快速切換仍必須可用」、Rule「在設定面板開啟時切換句子，設定面板必須維持開啟」、Rule「在輸入框輸入文字時，輸入的文字必須完整出現」、Rule「在輸入框輸入文字時，按鍵不能切換句子」、Rule「同時按著修飾鍵時，按鍵不能切換句子」、Rule「沒有字幕內容可用時，按鍵不能切換句子」、Rule「播放廣告時，按鍵不能切換句子」、Rule「沒有觸發快速切換時，不能顯示提示」`：確認改寫後的 step 通過，快速切換的行為不變；`SubtitleTrack` 改以 `Language` 的 `isSpaceSeparated` 決定切句時詞之間有沒有空格，切出的句子不變，讓這些 Rule 通過
- [X] T047 [重構] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「快速切換關閉時，按鍵不能切換句子」、Rule「插件開關關閉時，按鍵不能切換句子」、Rule「插件開關關閉時打開的快速切換，必須在打開插件開關後作用」、Rule「回到上一句時，影片必須從上一句的開頭播放」、Rule「跳到下一句時，影片必須從下一句的開頭播放」、Rule「重播本句時，影片必須從本句的開頭播放」、Rule「影片暫停時，快速切換必須讓影片從切換到的句子開始播放」、Rule「連續觸發快速切換時，必須以前一次切換到的句子為本句」、Rule「按住按鍵不放時，只能切換一次」、Rule「大寫鎖定開啟時，快速切換必須照樣可用」、Rule「本句是第一句時，回到上一句必須從第一句的開頭播放」、Rule「本句是最後一句時，跳到下一句不能改變影片的位置與播放狀態」、Rule「影片播放結束後，本句必須是最後一句」、Rule「兩句之間沒有字幕時，本句必須是剛說完的那一句」、Rule「畫面上的字幕沒有人說話時，本句必須是剛說完的那一句」、Rule「切換句子時，必須略過沒有人說話的字幕」、Rule「同一條字幕同時有聲音標示與說話內容時，必須算成一句」、Rule「一句分成多條依序顯示時，每一條必須各算一句」、Rule「還沒播到第一句時，跳到下一句必須從第一句的開頭播放」、Rule「還沒播到第一句時，回到上一句與重播本句不能改變影片的位置與播放狀態」、Rule「整份字幕沒有人說話時，快速切換不能改變影片的位置與播放狀態」、Rule「切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子」、Rule「服務無法連線或翻譯無法使用時，快速切換仍必須可用」、Rule「在設定面板開啟時切換句子，設定面板必須維持開啟」、Rule「在輸入框輸入文字時，輸入的文字必須完整出現」、Rule「在輸入框輸入文字時，按鍵不能切換句子」、Rule「同時按著修飾鍵時，按鍵不能切換句子」、Rule「沒有字幕內容可用時，按鍵不能切換句子」、Rule「播放廣告時，按鍵不能切換句子」、Rule「沒有觸發快速切換時，不能顯示提示」`：整理`SubtitleTrack` 的切句與三個句型的 step，不改變行為

## Phase 16：frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-005

**預計修改**：`apps/extension/src/ui/KeyMode.ts`、`QuickSwitchKeyMode.ts`、`ShadowingKeyMode.ts`、`PluginUi.ts`、`SettingsPanel.tsx`、`quickSwitchKeys.ts`（刪除），`apps/extension/src/adapter/youtube/pluginKeys.ts`、`shadowingKeys.ts`（刪除），`apps/extension/src/application/QuickSwitch.ts`，`apps/extension/src/application/port/QuickSwitchScreen.ts`、`ShadowingSwitch.ts`（刪除），`apps/extension/src/entrypoints/content/index.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › KeyMode、QuickSwitchKeyMode、ShadowingKeyMode、PluginUi、QuickSwitch、QuickSwitchScreen、Shadowing、ShadowingButton` — 這個範疇要實作的類別、操作、附註與依賴以此為準
- `research.md › R-01` — 按鍵的攔截、放行與通知其他功能的做法以此為準
- `spec.md › NFR-001、NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T048 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「打開跟讀時，影片必須從目前這一句的開頭播放」、Rule「重播時必須從這一句的開頭播放」、Rule「停下後直接播放影片時，必須接著播完下一句才停下」、Rule「顯示字幕翻譯關閉時，對答案只能顯示原文」、Rule「跟讀的條件恢復後，必須從停下的那一句的開頭重播」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」、Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」、Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」、Rule「插件設定必須說明跟讀時的按鍵功能」、Rule「正在輸入文字時，跟讀的按鍵不能有作用」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：撰寫 11 條 Rule、18 個 Example 的 step definitions，確認因還沒有依跟讀開啟或關閉更換的按鍵模式（`KeyMode`、`PluginUi.pressKey` 不存在），跟讀與快速切換的按鍵仍由 `shadowingKeys.ts` 與 `quickSwitchKeys.ts` 兩個監聽各自處理，且共用句型的 step 尚未改寫而失敗
- [X] T049 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「打開跟讀時，影片必須從目前這一句的開頭播放」、Rule「重播時必須從這一句的開頭播放」、Rule「停下後直接播放影片時，必須接著播完下一句才停下」、Rule「顯示字幕翻譯關閉時，對答案只能顯示原文」、Rule「跟讀的條件恢復後，必須從停下的那一句的開頭重播」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」、Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」、Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」、Rule「插件設定必須說明跟讀時的按鍵功能」、Rule「正在輸入文字時，跟讀的按鍵不能有作用」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：新增 `KeyMode` 與它的具體類別 `QuickSwitchKeyMode`、`ShadowingKeyMode`，跟讀開啟或關閉後由目前的模式回傳接下來的模式，跟讀暫停作用時仍為開啟、維持 `ShadowingKeyMode`，A、S、D 不切換句子也不顯示提示；`PluginUi.pressKey` 成為跟讀與快速切換唯一的按鍵入口，輸入文字、按著修飾鍵或目前的模式不處理時放行，按住不放時只攔下不重複執行；`pluginKeys.ts` 以一個在 `window` 捕獲階段的監聽取代 `shadowingKeys.ts` 與 `quickSwitchKeys.ts`，回答要處理的按鍵才攔下；刪除 `ShadowingSwitch.ts`，`QuickSwitch` 只判斷能不能切換句子，不再認得跟讀與按鍵狀況；設定面板的按鍵說明下方顯示跟讀時的按鍵功能，讓這些 Rule 通過
- [X] T050 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「打開跟讀時，影片必須從目前這一句的開頭播放」、Rule「重播時必須從這一句的開頭播放」、Rule「停下後直接播放影片時，必須接著播完下一句才停下」、Rule「顯示字幕翻譯關閉時，對答案只能顯示原文」、Rule「跟讀的條件恢復後，必須從停下的那一句的開頭重播」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」、Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」、Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」、Rule「插件設定必須說明跟讀時的按鍵功能」、Rule「正在輸入文字時，跟讀的按鍵不能有作用」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：整理`KeyMode` 與它的具體類別、`PluginUi` 的按鍵處理、`pluginKeys.ts` 的監聽與 step，不改變行為

## Phase 17：frontend/合併下一句.feature

**驗收 AC**：無

**NFR 約束**：NFR-005

**預計修改**：產品程式不用改，只在共用句型的判定不符時修改 `tests/e2e/steps/modules/跟讀/逐句停下.ts`

**📎 必讀**：

- `research.md › R-02` — 句子開頭的跳轉位置以此為準
- `spec.md › NFR-005` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T051 [紅燈] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併下一句時，必須直接從併入的句子的開頭播放」、Rule「合併後重播必須從第一句連續播到最後一句」、Rule「跳過合併的句子時，必須接著播放合併範圍之後的句子」`：撰寫 3 條 Rule、9 個 Example 的 step definitions，確認因句型「影片從句子 {句子} 的開頭播放」的 step 尚未改寫而失敗
- [X] T052 [綠燈] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併下一句時，必須直接從併入的句子的開頭播放」、Rule「合併後重播必須從第一句連續播到最後一句」、Rule「跳過合併的句子時，必須接著播放合併範圍之後的句子」`：確認改寫後的 step 在沒有按過快速切換的按鍵時仍以原本的方式判定合併的句子，不新增產品程式，讓這些 Rule 通過
- [X] T053 [重構] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併下一句時，必須直接從併入的句子的開頭播放」、Rule「合併後重播必須從第一句連續播到最後一句」、Rule「跳過合併的句子時，必須接著播放合併範圍之後的句子」`：整理共用句型「影片從句子 {句子} 的開頭播放」的 step，不改變行為

## Phase 18：重跑

- [X] T054 [重跑] 範疇：`specs/truth/features/frontend/加入單字庫.feature`：預設值只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/加入單字庫.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T055 [重跑] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T056 [重跑] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「播放合併的句子時，不能顯示原文與翻譯」、Rule「併入的句子播完時，影片必須停下」、Rule「合併到最後一句時，合併下一句與跳過這句必須不能按」、Rule「合併後對答案必須依序顯示合併的每一句與它的翻譯」、Rule「合併後必須以合併的全部句子比對念出的內容」、Rule「離開合併的句子後，必須恢復成一句一停」、Rule「離開合併的句子後，對答案不能包含之前合併的句子」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T057 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」、Rule「以快速切換重聽的播放時間必須計入學習時間」、Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」、Rule「切換統計期間時，必須顯示該期間的學習時間」、Rule「不符合計時條件的播放不能計入學習時間」、Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」、Rule「服務無法連線時，打開開關必須提示服務未啟動」、Rule「服務恢復連線後，重新打開插件開關必須就能使用」、Rule「服務無法連線時的學習時間必須在恢復後補記」、Rule「總學習時數必須加總當前學習語言的所有學習紀錄」、Rule「總學習時數不能隨查看的期間改變」、Rule「總學習時數必須只計入當前學習語言」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T058 [重跑] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「快速切換的設定在重新開啟瀏覽器後必須保留」、Rule「提早開始播放的期間，不能顯示前一句的字幕」、Rule「沒有觸發快速切換時，按鍵必須照 YouTube 原本的用途」、Rule「觸發快速切換時，不能同時觸發 YouTube 對同一個按鍵的功能」、Rule「觸發快速切換時，畫面必須短暫顯示這次切換的提示」、Rule「沒有上一句或下一句可以切換時，提示必須說明原因」、Rule「快速切換沒有改變影片時，解釋面板必須維持開啟」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T059 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature`：預設值只改說明；句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/查詢解釋.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T060 [重跑] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：預設值只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/滑鼠暫停.feature ＞ Background` — 預設值註解改了什麼以此為準
- [X] T061 [重跑] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「在網站更改的狀態必須在開啟影片後反映到插件字幕」、Rule「刪除的單字在插件字幕上不能再標色」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「在單字庫查看解釋時必須使用加入時辨識出的原形」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T062 [重跑] 範疇：`specs/truth/features/frontend/背景噪音.feature ＞ Rule「背景噪音的設定在重新開啟瀏覽器後必須保留」、Rule「重新開啟瀏覽器後，已打開的背景噪音必須在播放影片時播放」、Rule「影片沒有字幕內容時，背景噪音必須照樣播放」、Rule「背景噪音無法播放時，影片必須照常播放」、Rule「背景噪音無法播放時，插件設定必須顯示無法播放的訊息與重試的操作」、Rule「重試成功後，必須聽得到背景噪音」、Rule「背景噪音播放成功後，無法播放的訊息必須消失」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T063 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」、Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」、Rule「音軌或字幕不是當前學習語言時，跟讀不能開啟」、Rule「跟讀不能使用時，必須說明不成立的條件」、Rule「音軌與字幕都是當前學習語言時，跟讀必須可以開啟」`：句型「開啟影片 {影片}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T064 [重跑] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「每播完一句，影片必須停下」、Rule「太短的句子必須和下一句一起播完才停下」、Rule「太短的句子併入下一句後，對答案必須一起顯示併入的句子」、Rule「太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子」、Rule「太短的句子與下一句間隔過久時，必須在這一句結束時停下」、Rule「被切成多條的長句必須每條各停一次」、Rule「停在被切開的長句時，對答案必須顯示停下的那一條與整句的翻譯」、Rule「沒有對白的字幕必須直接播過去，不能停下」、Rule「停在最後一句時，合併下一句與跳過這句必須不能按」、Rule「對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與翻譯失敗的提示」、Rule「打開跟讀時，已開啟的解釋面板必須關閉」、Rule「關閉跟讀後，必須能照常查詢解釋」、Rule「播放廣告時，跟讀不能停下廣告」、Rule「播放廣告時，不能顯示跟讀的提示、按鈕與結果」、Rule「廣告結束後，跟讀必須接著進行」、Rule「跟讀播放中按 Space 必須照 YouTube 原本的功能暫停，不能出現跟讀的提示與按鈕」、Rule「換影片時，跟讀必須維持原本的狀態」`：句型「開啟影片 {影片}」只改說明；句型「影片播放到句子 {句子}」只改說明；句型「點選單字 {文字}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「點選單字 {文字}」` — 句型的說明改了什麼以此為準
- [X] T065 [重跑] 範疇：`specs/truth/features/frontend/跟讀句數.feature ＞ Rule「跟讀句數必須只計入念出聲並對過答案的句子」、Rule「總跟讀句數必須加總當前學習語言的所有跟讀紀錄」、Rule「跟讀停下的時間不能計入學習時間」、Rule「跟讀句數必須是查看的期間內的總和」、Rule「總跟讀句數不能隨查看的期間改變」、Rule「跟讀句數與總跟讀句數必須只計入當前學習語言」`：句型「影片播放到句子 {句子}」只改說明；句型「影片播放 {分鐘} 分鐘」只改說明；句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放 {分鐘} 分鐘」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」` — 句型的說明改了什麼以此為準
- [X] T066 [重跑] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「使用者按下錄音按鈕之前不能錄音」、Rule「還沒有麥克風權限時，開始錄音必須由瀏覽器要求麥克風權限」、Rule「使用者允許麥克風後，必須直接開始錄音」、Rule「錄音中，除了停止錄音以外的跟讀按鈕都不能按」、Rule「錄音中必須顯示已錄音的時間」、Rule「停止錄音後，紅點與錄音時間必須消失」、Rule「停止錄音後，對答案之前不能顯示原文與翻譯」、Rule「錄音後對答案，必須照樣顯示原文與翻譯」、Rule「對答案時必須只標出沒辨識到的字」、Rule「錄音後對答案，必須顯示聽到的內容」、Rule「寫法不同但意思相同的字不能標為沒辨識到」、Rule「日文讀音相同的字不能標為沒辨識到」、Rule「原文中同一個字出現兩次而只辨識到一次時，只能有一個標為沒辨識到」、Rule「原文中的音效說明不能列入比對」、Rule「錄音中沒有出聲時，不能自動停止錄音」、Rule「停止錄音後，跟讀的按鈕必須恢復可以按」、Rule「重新錄音時不能重播影片」、Rule「重新錄音時，錄音時間必須從頭計算」、Rule「重新錄音後，必須只比對最後一次錄的內容」、Rule「錄音達到時間上限時必須自動停止」、Rule「錄音停止時完全沒有聽到內容，必須提示沒有聽到聲音」、Rule「使用者拒絕麥克風時不能錄音」、Rule「錄音中麥克風或語音辨識服務中斷時，必須立刻停止錄音」、Rule「不能錄音或辨識時，必須說明改成自己核對的原因」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容」、Rule「語音辨識服務恢復後，必須能重新錄音」、Rule「語音辨識服務恢復後重新錄音，必須恢復比對念出的內容」、Rule「辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按」、Rule「辨識服務不支援當前學習語言時，必須說明只能自己核對」、Rule「錄音與辨識到的文字不能傳送給 LinguaFlow 服務」`：句型「開啟影片 {影片}」只改說明；句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
- [X] T067 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature`：句型「開啟影片 {影片}」只改說明；預設值只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「開啟影片 {影片}」` — 句型的說明改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」` — 預設值註解改了什麼以此為準

## Phase 19：Polish

- [X] T068 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `packages/core`、`apps/extension` 與 `tests/e2e` 的程式碼問題
- [X] T069 執行 `npm run build -w extension` 與 `npm run build:test -w extension`，修正建置錯誤
- [X] T070 執行架構檢查 `npm run arch`：依 `specs/truth/domain/ood-linguaflow-architecture.json` 與 plan.md 的模組對照，確認 `eslint.config.js` 的規則涵蓋 A1 插件畫面的按鍵模式（`apps/extension/src/ui/`）、A5 瀏覽器的聲音輸出（`apps/extension/src/adapter/noise/`）與按鍵監聽（`apps/extension/src/adapter/youtube/`），缺少時補上規則；修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 20：Verify

- [X] T071 [驗證] 執行所有端點的完整測試並與上次結果比對
