# Truth 異動紀錄：20261230-233556-panel-pronunciation

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 解釋面板的停留開啟、位置與自動關閉 | 由一律 300 毫秒後關閉或換詞，改為等待 AI 解釋期間固定不關閉、不換詞 | FR-001、FR-002、FR-003、FR-004 |
| MOD | `techstack.md` ＞ 單字與片語的發音 | 由網站移到前端共用；由系統挑選改為先用使用者選的語音，自動時才挑選 | FR-005、FR-015、FR-018 |
| ADD | `techstack.md` ＞ 語音的選單 | 即時讀取瀏覽器的語音清單供選擇，標示線上語音 | FR-017、FR-021 |
| ADD | `techstack.md` ＞ 加裝語音的教學 | 設定頁內建的逐步說明 | FR-020 |
| MOD | `techstack.md` ＞ 設定與單字庫同步 | 由只在載入影片頁時取得，改為分頁重新顯示時再取得一次語音的選擇 | FR-015 |
| ADD | `techstack.md` ＞ 英文的 KK 音標 | 由 CMU Pronouncing Dictionary 轉成 KK 音標的純函式 | FR-011 |
| ADD | `techstack.md` ＞ 標音資料的更新 | 啟動時比對識別，不同才重新寫入資料庫 | FR-009、FR-013 |
| ADD | `techstack.md` ＞ 標音的取得 | 每種語言一個實作的共用介面，查詢時即時取得 | FR-009、FR-010、FR-012、FR-013 |
| ADD | `techstack.md` ＞ 語音選擇的保存 | 每種學習語言記下所選語音，沒有紀錄就是自動 | FR-017 |
| MOD | `techstack.md` ＞ 辭典匯入 | 由匯入 ECDICT 的音標改為不匯入音標 | FR-014 |
| MOD | `techstack.md` ＞ 日文原形與讀音 | 套件不變，用途增加推算畫面上的日文標音 | FR-011 |
| MOD | `techstack.md` ＞ 插件測試版 | 建置時替換的模組增加發音 | NFR-006 |
| MOD | `techstack.md` ＞ 假的發音 | 可設定的內容增加語音的名稱與地區並可中途更換，記下的內容增加使用的語音 | NFR-006 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `contracts/paths/查詢解釋/api_transcription.yaml` | 整份檔案，1 個操作：GET /api/transcription，以文字與語言取得標音，由標音資料與日文辭典的讀音即時查出；服務 UI-01「顯示標音」，UI-03 在尚未設定母語時也可使用 | FR-009、FR-011、FR-012、FR-013、NFR-003、NFR-004 |
| ADD | `contracts/paths/設定/api_settings_voice.yaml` | 整份檔案，1 個操作：PUT /api/settings/voice，保存一種學習語言的語音或改回自動，要保存在資料庫；和目前的選擇相同或本來就是自動時同樣成功；服務 UI-04「儲存語音」「儲存語音失敗」 | FR-015、FR-017 |
| ADD | `contracts/components/schemas/Transcription.yaml` | 標音的種類與一種以上的念法，每種念法含內容與可為 null 的時態或詞性標示 `label`（和念法一起保存在資料庫），由取得標音、複習卡片與單字庫項目的解釋共用 | FR-009、FR-011、FR-013 |
| ADD | `contracts/components/schemas/VocabularyEntryLookup.yaml` | 辭典解釋加上項目本身的標音 `transcription`，由標音資料與日文辭典的讀音即時查出；服務 UI-03「查看解釋」 | FR-011、FR-012、FR-014 |
| ADD | `contracts/components/schemas/ChosenVoice.yaml` | 選的語音的識別與名稱，要保存在資料庫 | FR-017 |
| ADD | `contracts/components/schemas/VoiceChoice.yaml` | 一種學習語言與它選的語音 | FR-015、FR-017 |
| MOD | `contracts/components/schemas/DictionaryLookup.yaml` | 刪除欄位 `phonetic`（英文原本的音標），影響查詢辭典與查詢單字庫項目的辭典解釋兩個操作；其他欄位不變 | FR-014 |
| MOD | `contracts/components/schemas/ReviewCard.yaml` | 欄位 `reading`（只有日文讀音）改為 `transcription`（各語言的標音），由取自項目保存的讀音改為即時查出，影響取得下一張複習卡片與保存一次選擇兩個操作；服務 UI-02「看正面」「看背面」 | FR-010、FR-011、FR-012、FR-013 |
| MOD | `contracts/components/schemas/Settings.yaml` | 新增欄位 `voiceChoices`，列出每種學習語言選的語音，來自保存的語音選擇，影響設定的全部操作；服務 UI-01「取得語音的選擇」、UI-02「發音」、UI-04「顯示語音區塊」 | FR-015、FR-017 |
| MOD | `contracts/paths/複習/`（`api_review.yaml`、`api_review_answers.yaml` 的 2 個操作） | `x-inner-needs` 新增讀取 `transcriptions` 與 `dictionary_entries` | FR-010 |
| MOD | `contracts/paths/單字庫/api_vocabulary_{entryId}_dictionary.yaml` | 回應由 `DictionaryLookup` 改為 `VocabularyEntryLookup`，說明寫出附上標音，`x-inner-needs` 新增讀取 `transcriptions` | FR-011、FR-014 |
| MOD | `contracts/paths/設定/api_settings.yaml` | 說明由母語與當前學習語言改為另含每種學習語言選的語音，`x-inner-needs` 新增讀取 `voice_choices` | FR-015、FR-017 |
| MOD | `contracts/paths/設定/`（`api_settings_learning-language.yaml`、`api_settings_native-language.yaml` 的 2 個操作） | 回應的設定含語音選擇，`x-inner-needs` 新增讀取 `voice_choices` | FR-017 |
| MOD | `contracts/openapi.yaml` | 新增 `/api/transcription`、`/api/settings/voice` 與 4 個 schema 的 `$ref` | 技術：新增的路徑與 schema 必須掛進入口檔 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `data/查詢解釋.dbml` ＞ Table `transcriptions` | 查表取得的標音，一段文字的一種念法一列（語言、比對鍵、順序、標音、可為空的時態或詞性標示），不分語言共用 | FR-009、FR-010、FR-011、FR-012、FR-013、NFR-003 |
| ADD | `data/查詢解釋.dbml` ＞ Table `transcription_releases` | 每種語言已寫入的標音資料的識別（含標示檔與更正清單的版本），一種語言一列，更新時先以空字串占住 | FR-011、FR-013 |
| ADD | `data/設定.dbml` ＞ Table `voice_choices` | 每種學習語言選的語音（語言、識別、名稱），一種語言一列，沒有列就是自動 | FR-015、FR-017 |
| MOD | `data/查詢解釋.dbml` ＞ Table `dictionary_entries` | 欄位 `phonetic` 的說明由詞的音標改為已停用、只供退回先前版本的程式讀取；欄位與既有內容保留，結構不變 | FR-014 |
| MOD | `data/data-model.dbml` ＞ 交易邊界 | 新增「同時做時怎麼保護」一欄，既有的動作填未檢查；新增「選擇語音」與「啟動時更新標音」兩列 | FR-009、FR-013、FR-017 |
| MOD | `data/data-model.dbml` ＞ 資料模型說明 | 查詢解釋的資料表由辭典改為辭典與標音 | FR-009 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 新增聽發音、看標音與選語音 | FR-005、FR-009、FR-017 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 發音由系統挑選改為使用者可為每種學習語言選語音；新增標音依內容語言顯示 | FR-011、FR-013、FR-015、FR-017 |
| MOD | `ui/DESIGN.md` ＞ 字體 | 新增標音使用的字型與要帶入的子集 | FR-011 |
| MOD | `ui/DESIGN.md` ＞ 插件解釋面板 | 詞條下方新增發音按鈕與標音一列；等待 AI 時面板固定；播放器較小時加入區固定在底部 | FR-001、FR-005、FR-009 |
| MOD | `ui/DESIGN.md` ＞ 複習卡片 | 日文讀音只在背面，改為標音正反面都有；發音的狀態移到「發音按鈕」 | FR-010 |
| ADD | `ui/DESIGN.md` ＞ 發音按鈕 | 解釋面板、複習卡片與設定頁共用的外觀與狀態 | FR-005、FR-008、FR-019 |
| ADD | `ui/DESIGN.md` ＞ 標音 | 標音的外觀與沒有標音時的呈現 | FR-011、FR-012 |
| ADD | `ui/DESIGN.md` ＞ 語音設定 | 設定頁的語音選單、試聽、儲存、新增語音按鈕與有圖的步驟 | FR-017、FR-019、FR-020、FR-021 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉」 | 由 2 個 Example 減為 1 個，移除「請 AI 解釋 morning 後在解釋回來之前把滑鼠移到字幕與面板以外」 | FR-001 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時，滑鼠離開後解釋面板不能自動關閉」 | 新增一條 Rule，1 個 Example | FR-001 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時，由插件暫停的影片必須維持暫停」 | 新增一條 Rule，1 個 Example | FR-001 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時滑鼠離開後，解釋回來時解釋面板必須顯示這份解釋」 | 新增一條 Rule，1 個 Example | FR-001、FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「AI 解釋回來後，滑鼠離開解釋面板必須恢復自動關閉」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「AI 解釋失敗後，滑鼠離開解釋面板必須恢復自動關閉」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時，滑鼠停在其他單字上不能改變解釋面板的對象」 | 新增一條 Rule，1 個 Example | FR-002 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時，選取其他內容不能改變解釋面板的對象」 | 新增一條 Rule，2 個 Example | FR-002 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時選取其他內容後，解釋面板仍必須顯示原本對象的解釋」 | 新增一條 Rule，1 個 Example | FR-002 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「AI 解釋回來時滑鼠正停在其他單字上，解釋面板不能立即改變對象」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「AI 解釋回來後，滑鼠停在其他單字上必須恢復改以該單字為對象」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時按關閉，解釋面板必須立即關閉」 | 新增一條 Rule，1 個 Example | FR-004 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時關閉解釋面板後，解釋面板不能再次開啟」 | 新增一條 Rule，2 個 Example | FR-004 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「等待 AI 解釋時，自己播放影片、換影片、關閉插件開關或開啟跟讀必須關閉解釋面板」 | 新增一條 Rule，4 個 Example | FR-004 |
| DEL | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板自動關閉時，必須捨棄等待中的 AI 解釋」 | 刪除整條 Rule，1 個 Example；等待期間不會再自動關閉 | FR-001 |
| DEL | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板改以另一個單字為對象時，必須捨棄等待中的 AI 解釋」 | 刪除整條 Rule，1 個 Example；等待期間不會再換對象 | FR-002 |
| ADD | `features/frontend/標音.feature` | 整份 feature，11 條 Rule、16 個 Example（Outline 以 1 個計） | FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、NFR-003、NFR-004 |
| MOD | `features/frontend/翻卡複習.feature` ＞ Rule「翻面前，卡片不能顯示翻譯與例句」 | 改名：原為「翻面前，卡片只能顯示單字或片語」；其餘不變 | FR-010 |
| DEL | `features/frontend/翻卡複習.feature` ＞ Rule「日文卡片有讀音時，必須提供讀音」 | 刪除整條 Rule，1 個 Example；由標音.feature 的卡片標音取代 | FR-010 |
| DEL | `features/frontend/翻卡複習.feature` ＞ Rule「日文卡片沒有讀音時，不能顯示讀音」 | 刪除整條 Rule，1 個 Example；由標音.feature「查不到標音時，不能提供標音」取代 | FR-012 |
| ADD | `features/frontend/解釋面板發音.feature` | 整份 feature，11 條 Rule、13 個 Example（Outline 以 1 個計） | FR-005、FR-006、FR-007、FR-008、FR-015、NFR-001、NFR-002 |
| ADD | `features/frontend/設定.feature` ＞ Rule「尚未選擇學習語言時，設定頁不能顯示語音的選擇」 | 新增一條 Rule，1 個 Example | FR-017 |
| ADD | `features/frontend/設定.feature` ＞ Rule「尚未設定母語時，單字庫必須照常顯示標音」 | 新增一條 Rule，1 個 Example | FR-014 |
| ADD | `features/frontend/選擇語音.feature` | 整份 feature，23 條 Rule、25 個 Example（Outline 以 1 個計） | FR-015、FR-017、FR-018、FR-019、FR-020、FR-021、AC-12、AC-13 |
| MOD | `features/frontend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：清空的使用者資料加上 `voice_choices`，標音的資料表不清空，假的發音同時設定網站與插件，網站讀到的作業系統固定為 Windows | FR-017、FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}」 | 只改說明：補上影片 "World Record" 的範例，測試寫法不變 | FR-011 |
| MOD | `features/frontend/dsl.md` ＞ 句型「線上語音連不上網路」 | 改測試寫法：由只設定網站分頁，改為插件的假發音模組也回報沒有連上網路 | FR-008 |
| MOD | `features/frontend/dsl.md` ＞ 句型「線上語音沒有回應」 | 改測試寫法：由只設定網站分頁，改為也設定插件的假發音模組 | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦有下列語音：」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-005、FR-015、FR-017、FR-018、FR-019、FR-020、FR-021、AC-12、AC-13 |
| ADD | `features/frontend/dsl.md` ＞ 句型「從電腦移除語音 {語音}」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在 Windows 的語音設定加裝下列語音：」 | 新增 Given 句型，Step 檔 `modules/發音/語音設定.ts` | FR-017、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦不是 Windows」 | 新增 Given 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「標音無法取得」 | 新增 Given 句型，Step 檔 `modules/標音/標音.ts` | NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點選單字 {文字}，不等解釋面板改變」 | 新增 When 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-002、FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「按下卡片的發音」 | 改測試寫法：另外保存發音的分頁為網站分頁，供發音的斷言分辨 | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「關閉解釋面板」 | 改測試寫法：正在等插件開始念時，先等它開始念或被停下再關閉，沒有發音時不變 | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下解釋面板的發音」 | 新增 When 句型，Step 檔 `modules/發音/解釋面板發音.ts` | FR-005、FR-006、FR-007、FR-008、FR-015、NFR-001、NFR-002、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在網站的設定選擇語音 {語音}」 | 新增 When 句型，Step 檔 `modules/發音/語音設定.ts` | FR-005、FR-015、FR-017、FR-019、FR-021、AC-12、AC-13 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下試聽」 | 新增 When 句型，Step 檔 `modules/發音/語音設定.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點開新增語音的提問」 | 新增 When 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下新增語音」 | 新增 When 句型，Step 檔 `modules/發音/語音設定.ts` | FR-017、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點開裝好後找不到語音的問答」 | 新增 When 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板立刻關閉」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「等待 {秒數} 秒，AI 解釋回來後，解釋面板還是關著，沒有再打開」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板仍以 {文字} 為對象」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-002、FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「卡片正面只顯示 {原文}」 | 改測試寫法：不再要求沒有 `web-review-reading`，其他不能出現的內容不變 | FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板在 {文字} 旁顯示標音 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-009、FR-011、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板沒有標音」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-012、FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片正面在 {原文} 旁顯示標音 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-010、FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片正面在 {原文} 旁沒有標音」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-012、FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面在 {原文} 旁顯示標音 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫在 {文字} 的解釋顯示標音 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「取得標音的期間沒有把 {文字} 傳送給外部服務」 | 新增 Then 句型，Step 檔 `modules/標音/標音.ts` | NFR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「沒有念出任何內容」 | 改測試寫法：由只看網站分頁，改為網站分頁與影片分頁都沒有發音紀錄 | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「以 {語言} 念出 {文字}」 | 改測試寫法：由只看網站分頁，改為看按下發音的分頁；影片分頁以選取的內容與字幕語言查證 | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以語音 {語音} 念出 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-005、FR-015、FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以語音 {語音} 試聽一段 {語言}」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「停下前一次，從頭念出 {文字}」 | 改測試寫法：由只看網站分頁，改為看按下發音的分頁 | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「已停止念 {文字}」 | 改測試寫法：由只看網站分頁，改為看按下發音的分頁 | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「已停止試聽」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「卡片的發音不能按，並說明原因」 | 改測試寫法：說明文字的依據由 20261225-153844/UI-02 改為 20261230-233556 UI 契約「發音的三種說明」 | FR-008、FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「卡片說明無法發音是因為 {原因}，並且可以再按一次」 | 改測試寫法：說明文字的依據由 20261225-153844/UI-02 改為 20261230-233556 UI 契約「發音的三種說明」，並加上沒有改用其他語音的斷言 | AC-13 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板的發音不能按，並說明原因」 | 新增 Then 句型，Step 檔 `modules/發音/解釋面板發音.ts` | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板說明無法發音是因為 {原因}，並且可以再按一次」 | 新增 Then 句型，Step 檔 `modules/發音/解釋面板發音.ts` | FR-008 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在 {秒數} 秒內開始念 {文字}」 | 改測試寫法：由只看網站分頁，改為看按下發音的分頁 | NFR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「線上語音只收到 {文字} 與語言 {語言}」 | 改測試寫法：由只看網站分頁，改為看按下發音的分頁 | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「選擇的語音是 {語音}」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「可以選擇的語音依序為 {語音列表}」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-017、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「目前的語音仍是 {語音}」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | AC-12 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁提示 {提示}，並可以重試」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | AC-12 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁說明找不到語音 {語音}，先改用自動」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁說明選的語音需要網路，以及會傳出的內容」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁說明沒有 {語言} 的語音」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「新增語音的提問是收合的」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「新增語音的提問已經展開，步驟依序為 {步驟列表}」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「新增語音的提問只說明在系統的語音設定中加裝，沒有新增語音的按鈕與步驟」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「打開 Windows 的語音設定」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁說明裝好後找不到語音時要重新開啟瀏覽器」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁沒有選擇語音的選單，並提示先選擇學習語言」 | 新增 Then 句型，Step 檔 `modules/發音/語音設定.ts` | FR-017 |
| DEL | `features/frontend/dsl.md` ＞ 句型「{原文} 的背面顯示讀音 {讀音}」 | 刪除句型，改用卡片標音的句型 | FR-010 |
| DEL | `features/frontend/dsl.md` ＞ 句型「{原文} 的背面沒有顯示讀音」 | 刪除句型，改用卡片標音的句型 | FR-012 |
| MOD | `features/frontend/dsl.md` ＞ 檔案開頭說明 | 改測試寫法：「假的發音」由只有網站分頁的語言與本機或線上，改為網站與插件各一份並加上名稱、識別與地區，可中途更換；電腦有哪些語音、每次發音要幾秒的既有句型依它設定兩邊；另加上插件測試版替換發音與「發音的分頁」的定義 | NFR-006 |
| ADD | `features/backend/標音.feature` | 整份 feature，9 條 Rule、10 個 Example（Outline 以 1 個計） | FR-010、FR-011、FR-012、FR-013、FR-014 |
| DEL | `features/backend/翻卡複習.feature` ＞ Rule「日文卡片有讀音時，必須提供讀音」 | 刪除整條 Rule，1 個 Example；由標音.feature 的卡片標音取代 | FR-010 |
| ADD | `features/backend/設定.feature` ＞ Rule「尚未設定母語時，標音必須照常提供」 | 新增一條 Rule，1 個 Example | FR-009 |
| ADD | `features/backend/選擇語音.feature` | 整份 feature，5 條 Rule、5 個 Example（Outline 以 1 個計） | FR-017 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：每個 Example 也清空 `voice_choices`；標音的資料表由服務啟動時寫入，不清空 | FR-017 |
| MOD | `features/backend/dsl.md` ＞ 句型「在單字庫查看 {文字} 的解釋」 | 只改說明：回應改為附上標音的 `VocabularyEntryLookup`，並補上 home 的範例 | FR-014 |
| ADD | `features/backend/dsl.md` ＞ 句型「取得 {語言} {文字} 的標音」 | 新增 When 句型，Step 檔 `modules/標音/標音.java` | FR-009、FR-011、FR-012、FR-013 |
| ADD | `features/backend/dsl.md` ＞ 句型「為 {語言} 選擇語音 {語音}」 | 新增 When 句型，Step 檔 `modules/發音/語音選擇.java` | FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「為 {語言} 選擇沒有名稱的語音」 | 新增 When 句型，Step 檔 `modules/發音/語音選擇.java` | FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「為 {語言} 把語音改回自動」 | 新增 When 句型，Step 檔 `modules/發音/語音選擇.java` | FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「標音為 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.java` | FR-009、FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「沒有標音」 | 新增 Then 句型，Step 檔 `modules/標音/標音.java` | FR-011、FR-012、FR-013 |
| ADD | `features/backend/dsl.md` ＞ 句型「單字庫的解釋附上標音 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.java` | FR-014 |
| ADD | `features/backend/dsl.md` ＞ 句型「設定中 {語言} 的語音為 {語音}」 | 新增 Then 句型，Step 檔 `modules/發音/語音選擇.java` | FR-017 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統拒絕這次操作，因為 {原因}」 | 改測試寫法：新增原因「語音不正確」與它的查證（語音選擇和動作前相同），其他原因不變 | FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「下一張卡片的標音是 {標音}」 | 新增 Then 句型，Step 檔 `modules/標音/標音.java` | FR-010 |
| DEL | `features/backend/dsl.md` ＞ 句型「下一張卡片的讀音是 {讀音}」 | 刪除句型，改用卡片標音的句型 | FR-010 |
| ADD | `features/database/選擇語音.feature` | 整份 feature，1 條 Rule、1 個 Example（Outline 以 1 個計） | FR-017 |
| MOD | `features/database/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：合法值加上「已有一筆語音選擇」與它的寫入方式 | FR-017 |
| ADD | `features/database/dsl.md` ＞ 句型「再寫入 {語言} 的語音選擇 {語音}」 | 新增 When 句型，Step 檔 `modules/發音/語音選擇資料表.java` | FR-017 |
| MOD | `features/database/dsl.md` ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」 | 改測試寫法：新增原因「這種語言已有選擇的語音」，以 `voice_choices` 的主鍵衝突判定並查證資料不變 | FR-017 |
| MOD | `features/用語表.md` ＞ 端點 | 只改說明：資料庫的可用起點加上「已有一筆語音選擇」 | FR-017 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：新增模組「標音」；「發音」的範圍由複習的卡片擴大到解釋面板與選擇語音；「查詢解釋」加上等待 AI 解釋時的行為 | FR-001、FR-004、FR-005、FR-009、FR-017 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：複習卡片的 `reading`（卡片的讀音）改為 `transcription`（卡片的標音）；新增標音、念法的標示、選擇語音與新增語音的 19 個說法；念出的內容加上插件的假發音模組 | FR-005、FR-010、FR-011、FR-017、FR-020 |
| MOD | `features/用語表.md` ＞ 參數合法值「{語言}」 | 只改說明：「英文（美國）」「英文（英國）」由只有後端使用，改為前端也用來寫語音的地區 | FR-017、FR-018 |
| MOD | `features/用語表.md` ＞ 同名 Rule | 只改說明：刪除「日文卡片有讀音時，必須提供讀音」，新增標音與選擇語音的 7 條 | FR-010、FR-011、FR-012、FR-014、FR-017 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `VoiceChoice` | 使用者為一種學習語言選的語音，沒有紀錄就是自動 | FR-015、FR-017 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Transcriptions` | 依內容的語言從來源即時查出標音，查不到或失敗時沒有標音 | FR-009、FR-010、FR-012、NFR-004 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Transcription` | 標音：種類與一種以上念法 | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranscriptionReading` | 一種念法的內容與可沒有的標示 | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranscriptionLabel` | 念法的標示：現在式、過去式、名詞、動詞、形容詞、副詞 | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranscriptionKind` | 標音的種類：KK 音標、平假名讀音 | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranscriptionSource` | 每種語言的標音來源的抽象，增加語言只多一個實作 | FR-013 |
| ADD | `domain/ood-linguaflow.puml` ＞ `KkTranscriptionSource` | 英文的 KK 音標、時態與詞性的標示（標示檔有的字每個標示只採用一種念法）與資料的更新 | FR-011、FR-012、NFR-003 |
| ADD | `domain/ood-linguaflow.puml` ＞ `HiraganaTranscriptionSource` | 日文的平假名讀音：先取辭典，沒有才推算 | FR-011 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationView` | 新增等待 AI 解釋的狀態，這段期間不自動關閉也不換對象，使用者自己播放影片時關閉（`playbackStarted`）；新增發音，關閉與換內容時停止 | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginUi` | 轉達給 `ExplanationView` 的內容加上影片開始播放 | FR-004 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PanelDisplay` | 新增發音結果的呈現 | FR-008 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationDisplay` | 新增標音與念法標示的呈現，取代辭典原本的英文音標 | FR-009、FR-014 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationQuery` | 查詢時一併取得標音 | FR-009 |
| MOD | `domain/ood-linguaflow.puml` ＞ `LanguagePreference` | 新增讀取一種語言選的語音 | FR-015 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Settings` | 新增選擇與讀取每種學習語言的語音 | FR-017 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Pronunciation` | 由系統挑選改為先用選的語音，自動時英文優先美國；新增列出語音、試聽與選的語音不見時的判斷 | FR-015、FR-017、FR-018、FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Voice` | 新增識別、名稱、地區與是不是選的語音 | FR-017、FR-018 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ReviewDeck` | 取得卡片時即時查出標音 | FR-010 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ReviewCard` | 新增標音的關係 | FR-010 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Website` | 新增語音的選擇與試聽的依賴；卡片背面由日文讀音改為標音 | FR-010、FR-017、FR-019、FR-021 |
| MOD | `domain/ood-linguaflow.puml` ＞ `LinguaFlowService` | 新增保存 `VoiceChoice` 的關係 | FR-017 |
| MOD | `domain/ood-linguaflow-architecture.json` | 新增「標音」「標音插件」2 個模組，`VoiceChoice` 歸入設定與語言 | FR-013、FR-017 |
| ADD | `domain/模組/L0-核心概念/標音.mmd` | 新模組「標音」的模組圖，6 個類別 | FR-009 |
| ADD | `domain/模組/L1-插件/標音插件.mmd` | 新模組「標音插件」的模組圖，2 個類別 | FR-013 |
| MOD | `domain/模組/L0-核心概念/發音.mmd` | 新增語音的選擇、清單與試聽 | FR-015、FR-017 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 新增`VoiceChoice` 與它的讀取和選擇 | FR-017 |
| MOD | `domain/模組/L0-核心概念/解釋檢視.mmd` | 新增等待 AI 解釋的狀態、影片開始播放的處理與發音 | FR-001、FR-004、FR-005 |
| MOD | `domain/模組/L0-核心概念/查詢解釋.mmd` | 新增標音的取得與呈現 | FR-009 |
| MOD | `domain/模組/L0-核心概念/複習.mmd` | 新增卡片的標音 | FR-010 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | 新增對 `VoiceChoice` 的依賴 | FR-017 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 對 `ExplanationView` 的依賴說明加上轉達影片開始播放 | FR-004 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 新增對語音選擇與發音的依賴 | FR-017 |
| MOD | `domain/模組/總覽.mmd` | 新增2 個模組與它們的依賴 | FR-013 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 移除前一個 plan 的新增標色，內容不變 | 技術：模組圖只標出這次 plan 的新增 |
