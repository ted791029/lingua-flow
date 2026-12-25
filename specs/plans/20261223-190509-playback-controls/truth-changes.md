# Truth 異動紀錄：20261223-190509-playback-controls

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 插件「開關、顯示字幕翻譯、快速切換與背景噪音的設定、暫存與快取」 | 用途由「開關、顯示字幕翻譯、暫存與快取」改為另含快速切換與背景噪音的設定，技術不變 | FR-020、FR-022 |
| MOD | `techstack.md` ＞ 插件「播放器狀態偵測」 | 讀取的內容由字幕軌、音軌與 `video` 事件，改為另含播放器的音量與靜音 | FR-014 |
| ADD | `techstack.md` ＞ 插件「快速切換的按鍵」 | 新增：在 `window` 的捕獲階段監聽並攔下按鍵，輸入文字與同時按著修飾鍵時放行 | FR-005、FR-006、FR-007、FR-021 |
| ADD | `techstack.md` ＞ 插件「快速切換的句子定位」 | 新增：從顯示句濾出有人說話的句子，找出要跳到的句子並直接設定播放位置 | FR-001、FR-002、FR-003、FR-004 |
| ADD | `techstack.md` ＞ 插件「背景噪音的播放」 | 新增：以 Web Audio API 循環播放，依影片的播放狀態、播放器音量與設定調整 | FR-012、FR-013、FR-014、FR-015、FR-016、FR-018 |
| ADD | `techstack.md` ＞ 插件「背景噪音的音檔」 | 新增：隨插件打包、頭尾相接且平均響度一致的 Opus 音檔 | FR-011、FR-019、NFR-003、NFR-004、NFR-006 |
| MOD | `techstack.md` ＞ 測試「假 YouTube 頁面」 | 在固定頁面、字幕與點擊切換播放之外，加上模擬音量與響度標準化、緩衝、搜尋框與 360 度影片的按鍵 | NFR-005 |
| MOD | `techstack.md` ＞ 測試「插件測試版」 | 在翻譯器、時鐘與服務網址的假模組之外，加上量測噪音輸出與讓讀取音檔失敗 | NFR-005 |
| MOD | `techstack.md` ＞ 測試「效能與噪音量測」 | 項目由「效能量測」改名，在 Playwright 量測腳本之外加上噪音的循環與平均響度檢查 | NFR-001、NFR-002、NFR-003、NFR-005、NFR-006 |
| ADD | `techstack.md` ＞ 開發工具「噪音音檔的製作」 | 新增：以容器執行 FFmpeg，把錄音製成循環、調整平均響度並編成 Opus | FR-016、FR-019、NFR-006 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 在讀懂字幕、查詞、整理單字庫之外，新增以鍵盤重聽或跳句，以及加上背景噪音練聽力 | FR-001、FR-012 |
| MOD | `ui/PRODUCT.md` ＞ 產品用途 | 在字幕、查詞、單字庫與學習時間之外，新增用鍵盤逐句重聽與加上背景噪音練聽力 | FR-001、FR-012 |
| MOD | `ui/PRODUCT.md` ＞ 使用情境 | 新增「練聽力時」：影片可能沒有字幕，或不是當前學習語言 | FR-001、FR-017 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 插件功能區加上快速切換與背景噪音；新增兩者第一次使用時為關閉、設定只在插件，以及四種噪音隨插件提供、不向外部網站請求、不改變影片的聲音 | FR-011、FR-012、FR-013、FR-020、FR-022、NFR-004 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 新增不提供自訂按鍵、單句無限循環、變速、上傳噪音與同時播放多種噪音 | FR-001、FR-011 |
| MOD | `ui/DESIGN.md` ＞ 整體方向 | 不分淺色或深色主題的插件畫面，由字幕與控制列按鈕改為另含快速切換提示 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 色彩「`--color-caption-scrim`」 | 用途由插件字幕框改為另含快速切換提示，值不變 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 色彩「`--color-caption-text`」 | 用途由字幕原文改為另含快速切換提示，值不變 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 字體 | 字幕翻譯的用途加上快速切換提示，面板內文加上設定面板的項目名稱、選單與百分比，面板標籤加上按鍵說明，值不變 | FR-010、FR-011、FR-024 |
| MOD | `ui/DESIGN.md` ＞ 間距與版面「`--control-height`」 | 插件面板用 `32px` 的元件由按鈕改為按鈕與選單，值不變 | FR-011 |
| MOD | `ui/DESIGN.md` ＞ 圓角 | `--radius-caption` 的用途加上快速切換提示，`--radius-pill` 加上滑桿，值不變 | FR-011、FR-024 |
| ADD | `ui/DESIGN.md` ＞ 動態「`--duration-hint`」 | 新增 `1000ms`：快速切換提示從出現到消失的時間 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 動態「動態原則」 | 不加動畫的畫面由字幕改為字幕與快速切換提示 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件設定面板」 | 由只有「顯示字幕翻譯」一列，改為以虛線分開的「顯示字幕翻譯」「快速切換」「背景噪音」三組；新增最大高度與捲動（含按鈕疊在播放器右上角時）、項目關閉時仍可調整，以及背景噪音無法播放時的訊息與「重試」 | FR-010、FR-011、FR-018、FR-020 |
| ADD | `ui/DESIGN.md` ＞ 元件「按鍵說明」 | 新增設定面板中 `A`、`S`、`D` 的按鍵方塊與功能名稱 | FR-010 |
| ADD | `ui/DESIGN.md` ＞ 元件「滑桿」 | 新增噪音音量的滑桿與它的狀態，每格 1%，目前的百分比以文字顯示、不能輸入 | FR-011 |
| ADD | `ui/DESIGN.md` ＞ 元件「快速切換提示」 | 新增播放器上方置中的單行提示，沿用字幕的半透明深色底，直接出現與消失 | FR-024 |
| MOD | `ui/DESIGN.md` ＞ 元件「輸入框與選單」 | 新增插件設定面板中 `32px` 高的選單 | FR-011 |
| MOD | `ui/tokens.css` | 新增 `--duration-hint`，其餘的值不變 | FR-024 |
| MOD | `ui/tokens.json` | 新增 `duration-hint`；8 個既有 token 的說明改為新的用途，值不變 | FR-010、FR-011、FR-024 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `features/frontend/快速切換.feature` | 整份 feature，44 條 Rule、62 個 Example（Outline 以 1 個計） | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-010、FR-020、FR-021、FR-022、FR-024 |
| ADD | `features/frontend/背景噪音.feature` | 整份 feature，36 條 Rule、51 個 Example | FR-011、FR-012、FR-013、FR-014、FR-015、FR-017、FR-018、FR-022、NFR-004、NFR-006、AC-07、AC-08、AC-09 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「以快速切換重聽的播放時間必須計入學習時間」 | 新增一條 Rule，1 個 Example | FR-023 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」 | 新增一條 Rule，3 個 Scenario Outline：播放中按 3 個按鍵、停下時按 2 個按鍵、跟讀暫停作用時按 3 個按鍵（暫停時跟讀仍為開啟，依 20261221-205519/FR-015），都不切換也不顯示提示；改名：原為「跟讀開啟時，快速切換的按鍵不能切換句子」 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」 | 新增一條 Rule，1 個 Example；改名：原為「快速切換打開時，跟讀停下後按 S 必須播放下一句」 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」 | 新增一條 Rule，2 個 Example：原本已打開時重播本句、從未操作過時不切換 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「插件設定必須說明跟讀時的按鍵功能」 | 新增一條 Rule，1 個 Example | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| MOD | `features/frontend/滑鼠暫停.feature` ＞ Rule「滑鼠停在字幕上時使用者手動播放後，插件不能再暫停影片」 | 新增 1 個以快速切換繼續播放的 Example，原有的 Example 不變 | FR-009 |
| MOD | `features/frontend/滑鼠暫停.feature` ＞ Rule「滑鼠離開後再次移入字幕時，影片必須再次暫停」 | 新增 1 個以快速切換繼續播放後移開再移入的 Example，原有的 Example 不變 | FR-009 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」 | 新增 1 個面板因快速切換而關閉的 Example，原有的 Example 不變 | FR-008 |
| MOD | `features/frontend/加入單字庫.feature` ＞ Background | 只改說明：起點句的預設值註解加上「插件設定的「快速切換」與「背景噪音」都從未操作過」 | FR-011、FR-020 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Background | 只改說明：起點句的預設值註解加上「插件設定的「快速切換」與「背景噪音」都從未操作過」 | FR-011、FR-020 |
| MOD | `features/frontend/滑鼠暫停.feature` ＞ Background | 只改說明：起點句的預設值註解加上「插件設定的「快速切換」與「背景噪音」都從未操作過」 | FR-011、FR-020 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變」 | 改名：原為「按 Esc 或點設定面板以外的地方時，設定面板必須關閉且設定不變」；步驟由「按 Esc」改為「關閉插件的設定」並在上方註解按鍵，行為不變 | 技術：步驟與標題改以功能名稱撰寫，按鍵改以上方的註解標示 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」 | 只改說明：起點句的預設值註解加上「插件設定的「快速切換」與「背景噪音」都從未操作過」，1 個 Example，步驟不變 | FR-011、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重新開啟瀏覽器，操作頁面之前不准發出聲音」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012、FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}，不操作頁面」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012、FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點頁面的空白處」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「背景噪音無法播放」 | 新增 Given 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}」 | 只改說明：補上 6 部新影片的範例，動作不變 | FR-001、FR-004、FR-007、FR-023 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟插件的設定」 | 改測試寫法：由一律點設定按鈕，改為設定面板已開啟時不點 | FR-011、AC-08、AC-09 |
| MOD | `features/frontend/dsl.md` ＞ 句型「關閉插件設定的 {設定項目}」 | 改測試寫法：設定項目由只有「顯示字幕翻譯」，加上「快速切換」與「背景噪音」的切換開關 | FR-011、FR-020、AC-09 |
| MOD | `features/frontend/dsl.md` ＞ 句型「打開插件設定的 {設定項目}」 | 改測試寫法：設定項目由只有「顯示字幕翻譯」，加上「快速切換」與「背景噪音」的切換開關 | FR-011、FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放到句子 {句子}」 | 只改說明：補上 5 個句子的範例，動作不變 | FR-001、FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放到字幕 {字幕內容}」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-001、FR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放到結束」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-002、FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片開始緩衝」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片結束緩衝」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片開始播放廣告」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-005、FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片結束播放廣告」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把 YouTube 音量調到 {百分比}%」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把 YouTube 靜音」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「取消 YouTube 靜音」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下 {切換功能} 的按鍵」 | 新增 When 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按住 {切換功能} 的按鍵不放」 | 新增 When 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在大寫鎖定開啟時按下 {切換功能} 的按鍵」 | 新增 When 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按住 {修飾鍵} 再按下 {切換功能} 的按鍵」 | 新增 When 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「等待這一句播完」 | 新增 When 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-002、FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在 YouTube 的搜尋框輸入 {文字}」 | 改測試寫法：加上輸入前開始切換紀錄，並等插件處理完最後一次按鍵；補上 1 個文字的範例 | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把背景噪音的種類改為 {種類}」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把噪音音量調到 {百分比}%」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把噪音音量往右拖到底」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、AC-07 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把噪音音量往左拖到底」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「背景噪音恢復可以播放」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試播放背景噪音」 | 新增 When 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-018、AC-08 |
| MOD | `features/frontend/dsl.md` ＞ 句型「使用者暫停影片」 | 改測試寫法：按快捷鍵前，焦點在插件的畫面上時先讓焦點回到頁面 | FR-012、AC-08 |
| MOD | `features/frontend/dsl.md` ＞ 句型「使用者播放影片」 | 改測試寫法：按快捷鍵前，焦點在插件的畫面上時先讓焦點回到頁面 | FR-012、AC-08 |
| MOD | `features/frontend/dsl.md` ＞ 句型「點選單字 {文字}」 | 只改說明：補上 1 個單字的範例，動作不變 | FR-008 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件設定的 {設定項目} 為 {開關狀態}」 | 改測試寫法：設定項目由只有「顯示字幕翻譯」，加上「快速切換」與「背景噪音」的切換開關 | FR-020、FR-022 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件的設定面板維持開啟」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定列出下列按鍵說明：」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-010 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片從句子 {句子} 的開頭播放」 | 改測試寫法：由只看操作後第一次讀到的位置，改為有切換紀錄時另外檢查恰好跳轉一次、位置在允許的範圍內與字幕出現的第一句，沒有切換紀錄時不變；補上 5 個句子的範例，Step 檔維持 `modules/跟讀/逐句停下.ts` | FR-001、FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片沒有切換句子」 | 新增 Then 句型，Step 檔 `modules/字幕/快速切換.ts`；跟讀作用中時，查證改為畫面上沒有插件字幕與 YouTube 原本的字幕，暫停作用時照平常判斷 | FR-004、FR-005、FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示跟讀的按鍵說明 {說明}」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片接著播放句子 {句子}」 | 新增 Then 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕在句子 {句子} 出現之前沒有顯示其他句子」 | 新增 Then 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面短暫顯示提示 {提示}」 | 新增 Then 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-024 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面沒有顯示快速切換的提示」 | 新增 Then 句型，Step 檔 `modules/字幕/快速切換.ts` | FR-024 |
| ADD | `features/frontend/dsl.md` ＞ 句型「YouTube 的搜尋框顯示 {文字}」 | 新增 Then 句型，Step 檔 `shared/影片.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的視角有改變」 | 新增 Then 句型，Step 檔 `shared/影片.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的視角沒有改變」 | 新增 Then 句型，Step 檔 `shared/影片.ts` | FR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示下列背景噪音設定：」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、FR-022 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定的噪音音量為 {百分比}%」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-011、FR-014、AC-07 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示 {提示} 與重試的操作」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-018、AC-08、AC-09 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定沒有顯示 {提示}」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-018、AC-08、AC-09 |
| ADD | `features/frontend/dsl.md` ＞ 句型「聽得到背景噪音 {種類}」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「只聽得到背景噪音 {種類}」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「聽不到背景噪音」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-012、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「背景噪音變大」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「背景噪音和更換種類前差不多大」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「背景噪音的大小變為原本的一半」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片本身的音量不變」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「播放背景噪音的期間沒有連線到外部網站」 | 新增 Then 句型，Step 檔 `modules/字幕/背景噪音.ts` | NFR-004 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放 {分鐘} 分鐘」 | 只改說明：補上 1 個分鐘數的範例，動作不變 | FR-023 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」 | 只改說明：補上 1 個時間的範例，斷言不變 | FR-023 |
| ADD | `features/frontend/dsl.md` ＞ 句型「關閉插件的設定」 | 新增 When 句型，取代「按 Esc」，動作不變，Step 檔 `modules/字幕/插件設定.ts` | 技術：步驟與標題改以功能名稱撰寫，按鍵改以上方的註解標示 |
| DEL | `features/frontend/dsl.md` ＞ 句型「按 Esc」 | 刪除句型，改用「關閉插件的設定」 | 技術：步驟與標題改以功能名稱撰寫，按鍵改以上方的註解標示 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 只改說明：testid 的來源加上 20261223-190509 的 UI 契約；寫明假 YouTube 頁面的播放器每次載入時音量為最大且沒有靜音；新增「切換紀錄」的定義，供快速切換的句型共用 | FR-001、FR-014、FR-024 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：「字幕」的範圍加上快速切換；新增模組「背景噪音」 | FR-001、FR-011 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：新增 12 列（設定項目的開關、噪音的種類、大小與聽不聽得到、按住不放、修飾鍵、緩衝、播放結束、視角、使用者還沒有操作頁面、操作頁面之前不准發出聲音） | FR-005、FR-006、FR-007、FR-011、FR-012、FR-014、FR-018、FR-020 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `QuickSwitch` | 新增以按鍵切換句子：上一句、重播本句、下一句、能不能觸發、提早播放期間的判斷，並記住前一次切換到的句子 | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-024 |
| ADD | `domain/ood-linguaflow.puml` ＞ `QuickSwitchScreen` | 新增快速切換顯示提示用的抽象，由 `PluginUi` 實作；輸入文字、修飾鍵與按住不放由 `PluginUi` 的 `pressKey` 判斷，不經過它 | FR-024 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ExplanationPanel` | 新增快速切換關閉解釋面板用的抽象：是否開著、關閉；由 `ExplanationView` 實作 | FR-008 |
| ADD | `domain/ood-linguaflow.puml` ＞ `BackgroundNoise` | 新增背景噪音：依影片的播放、開關與設定決定播放、停止或改變大小，以及重試與是否無法播放 | FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018 |
| ADD | `domain/ood-linguaflow.puml` ＞ `NoiseType` | 新增噪音種類列舉 WHITE_NOISE（白噪音）、CAFE_CHATTER（咖啡廳人聲）、STREET（街道）、RAIN（雨聲） | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `NoiseScreen` | 新增顯示與移除「無法播放背景噪音」訊息的抽象，由 `PluginUi` 實作 | FR-018 |
| ADD | `domain/ood-linguaflow.puml` ＞ `VideoVolume` | 新增讀取 YouTube 目前音量與是否靜音的抽象，由 `YouTube` 實作 | FR-014 |
| ADD | `domain/ood-linguaflow.puml` ＞ `NoiseOutput` | 新增噪音輸出的抽象：准不准發出聲音、播放（回傳是否成功）、改變大小、停止 | FR-012、FR-013、FR-014、FR-016、FR-018 |
| ADD | `domain/ood-linguaflow.puml` ＞ `KeyMode` | 新增按鍵模式的抽象類別：要不要處理這個按鍵、執行按鍵的操作、跟讀開啟或關閉後換成哪一種模式（State） | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `domain/ood-linguaflow.puml` ＞ `QuickSwitchKeyMode` | 新增跟讀關閉時的按鍵模式：`A`、`S`、`D` 在快速切換能觸發時切換到上一句、重播本句、下一句 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ShadowingKeyMode` | 新增跟讀開啟時的按鍵模式：只在影片因跟讀而停下時依畫面上的按鈕執行，`A`、`D` 沒有作用；播放中、暫停作用與播放廣告時都不處理 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| ADD | `domain/ood-linguaflow.puml` ＞ `BrowserNoiseOutput` | 新增以瀏覽器發出噪音的實作，把 `Browser` 發出聲音的能力轉接成 `NoiseOutput`（Adapter） | FR-012、FR-014、FR-016、FR-018 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Browser` | 新增第三方瀏覽器的邊界類別：准不准頁面發出聲音、發出聲音、改變大小、停止 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `DisplaySentence` | 新增 `isSpoken()`（只有聲音標示或音樂符號時為否）與 `speechStartTime()`（第一個說出的字的時間）；附註加上同一份字幕中依出現的時間有前後順序 | FR-001、FR-003 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleTrack` | 新增 `sentenceAt()`、`sentenceBefore()`、`sentenceAfter()`、`firstSentence()`，找出本句、上一句、下一句與第一句時略過沒有人說話的顯示句 | FR-001、FR-002、FR-004 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Playback` | 新增 `position()` 與 `isBuffering()`，`playFrom` 附註加上影片原本暫停時也開始播放；`isPlaying` 附註寫明暫停或播放結束為否、緩衝時仍為是（答案沒有改變） | FR-002、FR-003、FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `YouTube` | 由實作 `Playback`、`CaptionFeed`，改為另外也實作 `VideoVolume` | FR-014 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginDisplaySettings` | 由只有「顯示字幕翻譯」，新增「快速切換」的開關（預設關閉）與背景噪音的開關（預設關閉）、種類（預設白噪音）、音量（預設 30%，以拖曳調整，拖到底時停在 0% 或 100%）及各自的設定與查詢；`remember` 也記住這些設定 | FR-011、FR-015、FR-020、FR-021、FR-022 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginUi` | `showSettingsPanel` 由只收是否顯示翻譯，改為收全部的插件設定與噪音是否無法播放，並列出三個按鍵的功能與「跟讀時，S 是跳過這句或下一句，A、D 沒有作用」；`pressShadowingKey` 改為跟讀與快速切換共用的 `pressKey`，依目前的 `KeyMode` 處理，`shadowingKeyHeld` 改名 `handledKeyHeld`；`showShadowingSwitch` 加上更換按鍵模式；新增 `shownShadowingButtons()`；實作 `QuickSwitchScreen` 與 `NoiseScreen`；轉達影片、音量與設定的改變；觸發快速切換時設定面板維持開啟 | FR-005、FR-006、FR-010、FR-011、FR-018、FR-020、FR-024 |
| MOD | `domain/ood-linguaflow.puml` ＞ `BilingualSubtitle` | `show` 附註加上快速切換後提早播放的期間不顯示前一句的字幕 | FR-003 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationView` | 實作 `ExplanationPanel`；`close` 加上快速切換改變影片前也執行，`askAi` 加上因此關閉時捨棄等待中的結果，`pointerMoved` 加上關閉後仍停在原本的詞上時不再開啟 | FR-008 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyCollector` | `add`、`switchStatus` 附註加上面板因快速切換而關閉時，已送出的照常完成 | FR-008 |
| DEL | `domain/ood-linguaflow.puml` ＞ `VocabularyCollector` 到 `VocabularyBook`、`VocabularyEntry`、`LanguagePreference` 的依賴線 | 刪除 3 條依賴線；`add`、`switchStatus` 附註由直接呼叫單字庫與單字庫項目，改為請服務執行，語言隨候選內容帶入 | 技術：依技術項.md 的依賴線，程式中沒有需要它的行為 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Shadowing` | `turnOn`、`turnOff` 附註加上傳達目前是開啟或關閉（`showShadowingSwitch`）；操作不變 | 技術：合併 main 後兩邊同時成立，依 20261221-205519/FR-010 |
| MOD | `domain/ood-linguaflow.puml` ＞ `HoverPause` | `userPlayed` 附註加上快速切換使影片開始播放也視同手動播放，`pointerEntered` 加上之後滑鼠仍停在字幕上時不再次暫停 | FR-009 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginSwitch` | `turnOn` 附註加上關閉期間調整的快速切換與背景噪音設定，開啟後才作用 | FR-012、FR-021 |
| MOD | `domain/ood-linguaflow.puml` ＞ `StudyTimer` | `count` 附註加上快速切換重聽的時間照常計入、跳過的部分不計入 | FR-023 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0P` | 加入 `QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel`、`BackgroundNoise`、`NoiseType`、`NoiseScreen`、`VideoVolume`、`NoiseOutput`，說明加上快速切換與背景噪音 | FR-001、FR-008、FR-011、FR-012、FR-014 |
| ADD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `A5` | 新增 Level 3 模組「瀏覽器的聲音輸出」，包含 `BrowserNoiseOutput` 與 `Browser` | FR-012 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `P5` | 說明由「播放器、字幕與音軌」改為「播放器（播放、音量）、字幕與音軌」 | FR-014 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `A1` | 說明由「滑鼠與按鍵操作、面板、跟讀的按鈕與說明文字」改為「滑鼠與按鍵操作、面板與提示、跟讀的按鈕與說明文字」，並加上「跟讀與快速切換的按鍵模式」；加入 `KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` | FR-001、FR-024 |
| ADD | `domain/模組/L3-應用/瀏覽器的聲音輸出.mmd` | 新增模組圖，包含 2 個類別與它們實作的 `NoiseOutput` | FR-012 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 加入快速切換、背景噪音與 8 個新類別、既有類別的新成員，並標出本 plan 新增的類別與成員 | FR-001、FR-008、FR-011、FR-012、FR-014 |
| MOD | `domain/模組/L0-核心概念/解釋檢視.mmd` | 加入 `ExplanationView` 實作的 `ExplanationPanel` | FR-008 |
| MOD | `domain/模組/L0-核心概念/單字庫.mmd` | 刪除 `VocabularyCollector` 到 `VocabularyBook`、`VocabularyEntry`、`LanguagePreference` 的 3 條依賴線 | 技術：依技術項.md 的依賴線，程式中沒有需要它的行為 |
| MOD | `domain/模組/L1-插件/YouTube 讀取插件.mmd` | 加入 `YouTube` 實作的 `VideoVolume` | FR-014 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 加入 `KeyMode` 與它的 2 個具體類別、`PluginUi` 實作的 `QuickSwitchScreen`、`NoiseScreen`，與它們呼叫的 `QuickSwitch`、`BackgroundNoise` | FR-001、FR-018、FR-024 |
| MOD | `domain/模組/總覽.mmd` | 加入「瀏覽器的聲音輸出」模組與它對插件的字幕與學習輔助的實作線，更新 3 個模組的說明 | FR-001、FR-012、FR-014 |
| MOD | `domain/模組/L0-核心概念/學習時間.mmd`、`domain/模組/L0-核心概念/設定與語言.mmd`、`domain/模組/L0-核心概念/跟讀.mmd`、`domain/模組/L0-核心概念/跟讀句數.mmd`、`domain/模組/L1-插件/AI 解釋插件.mmd`、`domain/模組/L1-插件/日文斷詞插件.mmd`、`domain/模組/L1-插件/機器翻譯插件.mmd`、`domain/模組/L1-插件/語音辨識插件.mmd`、`domain/模組/L3-應用/本機服務.mmd`、`domain/模組/L3-應用/網站畫面.mmd`、`domain/模組/L3-應用/麥克風.mmd` | 標色由 20261221-205519-shadowing-mode 新增的類別與成員，改為這個 plan 新增的（這 11 張沒有新增，所以沒有標色）；類別、成員與關係不變 | 技術：發布模組圖時標色只標目前這個 plan 新增的類別與成員 |
