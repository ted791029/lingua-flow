# Truth 異動紀錄：20261225-154448-listening-interference

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 插件「開關、顯示字幕翻譯、快速切換與背景噪音的設定、暫存與快取」 | 項目名稱的背景噪音改為聽力干擾，技術不變 | FR-013、FR-015 |
| ADD | `techstack.md` ＞ 插件「舊版背景噪音設定的沿用」 | 新增：讀取時由舊的開關換算成選項 | FR-009 |
| MOD | `techstack.md` ＞ 插件「背景噪音的播放」 | 研究紀錄加上只剩一種噪音的決策，技術不變 | FR-006 |
| ADD | `techstack.md` ＞ 插件「影片聲音的模糊」 | 新增：以 Web Audio API 在原聲與模糊兩條路徑之間交換增益，模糊程度決定截止頻率與補償 | FR-001、FR-002、FR-003、FR-013 |
| ADD | `techstack.md` ＞ 插件「接入影片聲音的時機」 | 新增：准許出聲後才接入，接不上時保留原聲 | FR-004、FR-005、NFR-002 |
| MOD | `techstack.md` ＞ 插件「背景噪音的音檔」 | 由四種平均響度一致的音檔改為只有咖啡廳人聲 | FR-006、FR-010 |
| MOD | `techstack.md` ＞ 測試「假 YouTube 頁面」 | 影片由無聲改為帶高低兩個固定音 | NFR-007 |
| MOD | `techstack.md` ＞ 測試「插件測試版」 | 量測輸出與失敗控制由只有噪音改為另含影片聲音 | NFR-007 |
| MOD | `techstack.md` ＞ 測試「效能與噪音量測」 | 項目改名為「效能與聲音量測」，另含模糊前後的聲音 | NFR-001、NFR-007 |
| MOD | `techstack.md` ＞ 開發工具「噪音音檔的製作」 | 只製作咖啡廳人聲 | FR-010 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 練聽力由加上背景噪音改為選一種聽力干擾 | FR-001、FR-006、FR-013 |
| MOD | `ui/PRODUCT.md` ＞ 產品用途 | 背景噪音改為聽力干擾，用途寫明不逐字聽、靠節奏與語境聽懂 | FR-001、FR-006 |
| MOD | `ui/PRODUCT.md` ＞ 使用情境 | 「練聽力時」加上影片的聲音變模糊；「跟讀時」加上聽原聲、聽力干擾不作用 | FR-001、FR-017、FR-018 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 功能區的背景噪音改為聽力干擾；四種噪音且不改變影片的聲音，改為兩種干擾一次只能選一種、只留咖啡廳人聲、只有高斯模糊改變影片的聲音，程度由使用者調整 | FR-005、FR-006、FR-013、FR-015、FR-020、NFR-005 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 背景噪音不提供的項目改為聽力干擾不提供的項目，加上快捷鍵與選擇種類 | FR-006 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件設定面板」 | 「背景噪音」的開關與種類改為「聽力干擾」選單，模糊程度只在選「高斯模糊」時顯示，噪音音量只在選「噪音」時顯示；錯誤列依無法使用的干擾顯示，新增跟讀開啟中的說明 | FR-002、FR-005、FR-007、FR-013、FR-017 |
| MOD | `ui/DESIGN.md` ＞ 元件「滑桿」 | 用途由噪音音量改為模糊程度與噪音音量，外觀不變 | FR-002 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `features/frontend/聽力干擾.feature` | 整份 feature，55 條 Rule、78 個 Example（Outline 以 1 個計） | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-009、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、NFR-002 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「沒有選噪音時，不能播放背景噪音」 | 改名：原為「背景噪音關閉時，不能播放背景噪音」；「關閉背景噪音」改為選「關閉」或「高斯模糊」；新增更新插件後改為高斯模糊的 Example | FR-013、FR-014 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「選噪音後，播放中的影片必須只聽得到咖啡廳人聲」 | 改名：原為「打開背景噪音後，播放中的影片必須聽得到選定的種類」；白噪音改為咖啡廳人聲，斷言改為只聽得到這一種；新增更新插件後、打開再關閉跟讀後改回噪音的 Example | FR-006、FR-009 |
| ADD | `features/frontend/背景噪音.feature` ＞ Rule「跟讀開啟時，不能播放背景噪音」 | 新增一條 Rule，2 個 Example | FR-017 |
| ADD | `features/frontend/背景噪音.feature` ＞ Rule「關閉跟讀後，選好的噪音必須再次播放」 | 新增一條 Rule，1 個 Example | FR-017 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「插件開關關閉時，不能播放背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-016 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「插件開關關閉時調整的背景噪音設定，必須在打開插件開關後作用」 | 打開背景噪音與選種類改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，設定的表格改為聽力干擾、模糊程度與噪音音量 | FR-016 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片沒有在播放時，背景噪音必須停止」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片恢復播放時，背景噪音必須再次播放」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「調整噪音音量後，背景噪音的大小必須立即改變」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-007 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「噪音音量為最小時，不能聽到背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-007 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「噪音音量拖到底時，必須停在可調範圍的兩端」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-007 |
| ADD | `features/frontend/背景噪音.feature` ＞ Rule「第一次選噪音時，噪音音量必須為預設的大小」 | 新增一條 Rule，1 個 Example | FR-007 |
| ADD | `features/frontend/背景噪音.feature` ＞ Rule「沒有選噪音時，必須保留原本的噪音音量」 | 新增一條 Rule，2 個 Example | FR-007 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「重新開啟瀏覽器後，選好的噪音必須在播放影片時播放」 | 改名：原為「重新開啟瀏覽器後，已打開的背景噪音必須在播放影片時播放」；改以「聽力干擾」選噪音，種類改為咖啡廳人聲 | FR-015 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「播放背景噪音時，影片本身的音量不能改變」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-020 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音的大小必須跟著 YouTube 的音量等比例改變」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「調整 YouTube 的音量時，插件設定的噪音音量不能改變」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「YouTube 靜音時，不能聽到背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「取消 YouTube 靜音後，必須再次聽到背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片沒有字幕內容時，背景噪音必須照樣播放」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-018 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「服務無法連線時，背景噪音必須照常播放」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-019 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「播放背景噪音時，不能連線到外部網站」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | NFR-005 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「重新開啟瀏覽器後，第一次開啟插件設定時，不能顯示無法播放的訊息」 | 改名：原為「瀏覽器還不准發出聲音時，插件設定不能顯示無法播放的訊息」；打開背景噪音改為把聽力干擾改為「噪音」，重新開啟瀏覽器的步驟改用新的句型 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「重新開啟瀏覽器後，使用者第一次操作頁面時，必須開始播放背景噪音」 | 改名：原為「瀏覽器還不准發出聲音時，使用者第一次操作頁面後必須開始播放背景噪音」；打開背景噪音改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，重新開啟瀏覽器的步驟改用新的句型 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音無法播放時，影片必須照常播放」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音無法播放時，插件設定必須顯示無法播放的訊息與重試的操作」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「重試成功後，必須聽得到背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音播放成功後，無法播放的訊息必須消失」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片沒有在播放時重試，不能播放背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片沒有在播放時重試，無法播放的訊息必須維持顯示」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「影片恢復播放時，必須重新嘗試播放先前無法播放的背景噪音」 | 打開背景噪音與選種類的步驟改為把聽力干擾改為「噪音」，種類改為咖啡廳人聲，其餘的操作不變 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「從噪音改選其他選項後，無法播放的訊息必須消失」 | 改名：原為「關閉背景噪音後，無法播放的訊息必須消失」；改為 Outline，改選「關閉」與「高斯模糊」各一列 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「無法播放後再次選噪音時，必須重新嘗試播放」 | 改名：原為「無法播放後再次打開背景噪音時，必須重新嘗試播放」；打開與關閉背景噪音改為選「噪音」與「關閉」；第一個 Example 加上重試仍然無法播放的步驟 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「關閉插件開關後，無法播放的訊息必須消失」 | 打開背景噪音改為把聽力干擾改為「噪音」；刪除先關閉再打開背景噪音的步驟 | FR-008 |
| MOD | `features/frontend/背景噪音.feature` ＞ Rule「無法播放後再次打開插件開關時，必須重新嘗試播放」 | 打開背景噪音改為把聽力干擾改為「噪音」；刪除先關閉再打開背景噪音的步驟 | FR-008 |
| DEL | `features/frontend/背景噪音.feature` ＞ Rule「使用者從未操作過時，背景噪音必須為預設的設定」 | 刪除整條 Rule；改由 `features/frontend/聽力干擾.feature` 的「使用者從未操作過時，聽力干擾必須為預設的選項」驗證 | FR-013 |
| DEL | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音關閉時調整的種類與音量，必須在打開後作用」 | 刪除整條 Rule；不再有種類，沒有選「噪音」時也不能調整噪音音量 | FR-006、FR-007 |
| DEL | `features/frontend/背景噪音.feature` ＞ Rule「更換背景噪音的種類後，只能播放新的種類」 | 刪除整條 Rule；只留咖啡廳人聲，沒有更換種類 | FR-006 |
| DEL | `features/frontend/背景噪音.feature` ＞ Rule「更換背景噪音的種類後，大小必須維持不變」 | 刪除整條 Rule；只留咖啡廳人聲，沒有更換種類 | FR-006 |
| DEL | `features/frontend/背景噪音.feature` ＞ Rule「背景噪音的設定在重新開啟瀏覽器後必須保留」 | 刪除整條 Rule；改由 `features/frontend/聽力干擾.feature` 的「聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留」驗證 | FR-015 |
| MOD | `features/frontend/背景噪音.feature` ＞ Background | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/加入單字庫.feature` ＞ Background | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/快速切換.feature` ＞ Background | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Background | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/滑鼠暫停.feature` ＞ Background | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」 | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/跟讀.feature` ＞ Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」 | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/跟讀.feature` ＞ Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」 | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/跟讀.feature` ＞ Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」 | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| MOD | `features/frontend/跟讀.feature` ＞ Rule「插件設定必須說明跟讀時的按鍵功能」 | 只改說明：預設值註解的「背景噪音」從未操作過改為「聽力干擾」，起點不變 | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「無法使用高斯模糊」 | 新增 Given 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件更新前的背景噪音設定如下：」 | 新增 Given 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}，不操作頁面」 | 改測試寫法：影片的媒體由一直靜音改為先靜音播放，使用者第一次操作頁面後由假頁面取消靜音 | FR-004 |
| MOD | `features/frontend/dsl.md` ＞ 句型「關閉插件設定的 {設定項目}」 | 只改說明：刪除範例與對照中已不存在的「背景噪音」，其他設定項目的動作、等待與斷言不變 | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「打開插件設定的 {設定項目}」 | 只改說明：刪除範例與對照中已不存在的「背景噪音」，其他設定項目的動作、等待與斷言不變 | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「點頁面的空白處」 | 只改說明：不等待的結果加上高斯模糊，動作不變 | FR-004 |
| MOD | `features/frontend/dsl.md` ＞ 句型「把 YouTube 音量調到 {百分比}%」 | 改測試寫法：另外保存調整前影片聲音的大小，給「影片的聲音變小」 | FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「把 YouTube 靜音」 | 改測試寫法：影片的聲音已接入插件時，靜音前先等到讀得到聲音，避免把剛接入、還沒有讀值當成已經靜音 | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把 YouTube 的播放速度改為 {倍數} 倍」 | 新增 When 句型，Step 檔 `shared/播放速度.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把聽力干擾改為 {選項}」 | 新增 When 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-013、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「依序把聽力干擾改為 {選項列表}」 | 新增 When 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「高斯模糊恢復可以使用」 | 新增 When 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把模糊程度調到 {百分比}%」 | 新增 When 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-002、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把模糊程度往右拖到底」 | 新增 When 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把模糊程度往左拖到底」 | 新增 When 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試高斯模糊」 | 新增 When 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點連結，在新分頁開啟影片 {影片}」 | 新增 When 句型，Step 檔 `shared/新分頁.ts` | FR-004、FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「更新插件」 | 新增 When 句型，Step 檔 `shared/插件更新.ts` | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「重新開啟瀏覽器，還沒操作頁面」 | 改測試寫法：句型由「重新開啟瀏覽器，操作頁面之前不准發出聲音」改為「重新開啟瀏覽器，還沒操作頁面」，動作不變；補上影片先靜音播放、第一次操作後取消靜音的依據 20261225-154448/R-05 | 技術：句型只引用 20261223-190509/R-05，沒有寫出影片在操作頁面前的靜音狀態 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件設定的 {設定項目} 為 {開關狀態}」 | 只改說明：刪除範例與對照中已不存在的「背景噪音」，其他設定項目的動作、等待與斷言不變 | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示下列聽力干擾設定：」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-007、FR-013、FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「聽力干擾的選單依序提供 {選項列表}」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-006、FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定在聽力干擾下方說明 {說明}」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/選項.ts` | FR-017 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示 {提示} 與重試的操作」 | 改測試寫法：依提示分別讀取高斯模糊與背景噪音的訊息與重試鈕，並確認另一則不存在 | FR-005、FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件設定沒有顯示 {提示}」 | 改測試寫法：依提示分別讀取高斯模糊與背景噪音的訊息與重試鈕 | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「聽得到背景噪音 {種類}」 | 只改說明：範例改為咖啡廳人聲，種類的值改依 20261225-154448/UI-02，斷言不變 | FR-006 |
| MOD | `features/frontend/dsl.md` ＞ 句型「只聽得到背景噪音 {種類}」 | 只改說明：範例改為咖啡廳人聲，種類的值改依 20261225-154448/UI-02，斷言不變 | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的聲音為 {聲音}」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-001、NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的聲音比調整前更模糊」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-002、FR-014、NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的聲音比調整前清楚」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-002、FR-014、NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片的聲音變小」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「聽不到影片的聲音」 | 新增 Then 句型，Step 檔 `modules/聽力干擾/高斯模糊.ts` | FR-003 |
| DEL | `features/frontend/dsl.md` ＞ 句型「把背景噪音的種類改為 {種類}」 | 刪除句型，不再提供選擇種類 | FR-006、FR-013 |
| DEL | `features/frontend/dsl.md` ＞ 句型「插件設定顯示下列背景噪音設定：」 | 刪除句型，改用「插件設定顯示下列聽力干擾設定：」 | FR-006、FR-013 |
| DEL | `features/frontend/dsl.md` ＞ 句型「背景噪音和更換種類前差不多大」 | 刪除句型，不再提供更換種類 | FR-006、FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 改測試寫法：假 YouTube 頁面的影片聲音改為含 200 Hz 與 3000 Hz 兩個固定音；testid 的來源加上 20261225-154448 的 UI 契約 | FR-001、NFR-007 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：新增模組「聽力干擾」；「背景噪音」的範圍由開關、種類與噪音音量改為選「噪音」時咖啡廳人聲的播放與噪音音量 | FR-006、FR-013 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：設定項目的開關刪除背景噪音；種類值只留咖啡廳人聲；更新 1 列（還沒操作頁面的說法）；新增 7 列（聽力干擾的選項值、舊版的背景噪音設定、更新插件、影片的聲音與大小、接入影片的聲音失敗與恢復、播放速度） | FR-001、FR-003、FR-005、FR-006、FR-009、FR-013 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `VideoBlur` | 新增影片聲音的模糊：依選項、插件開關、廣告與跟讀決定模糊或原聲，以及重試與是否無法使用 | FR-001、FR-004、FR-005、FR-016、FR-017 |
| ADD | `domain/ood-linguaflow.puml` ＞ `VideoSound` | 新增影片聲音的抽象：准不准發出聲音、依程度模糊（回傳是否成功）、恢復原聲 | FR-001、FR-004、FR-005 |
| ADD | `domain/ood-linguaflow.puml` ＞ `BrowserVideoSound` | 新增以瀏覽器處理影片聲音的實作，把 `Browser` 轉接成 `VideoSound`（Adapter） | FR-001、FR-005 |
| ADD | `domain/ood-linguaflow.puml` ＞ `BlurScreen` | 新增顯示與移除「無法使用高斯模糊」訊息的抽象，由 `PluginUi` 實作 | FR-005 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ShadowingSwitch` | 新增跟讀開關是否開啟的抽象，由 `Shadowing` 實作 | FR-017 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ListeningInterference` | 新增聽力干擾的列舉 OFF、BLUR、NOISE | FR-013 |
| DEL | `domain/ood-linguaflow.puml` ＞ `NoiseType` | 刪除噪音種類列舉，噪音只剩咖啡廳人聲 | FR-006 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Browser` | 新增接上影片的聲音與依程度模糊或恢復原聲的操作 | FR-001、FR-002、FR-005 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginDisplaySettings` | 背景噪音的開關與種類改為聽力干擾的選項；新增更換選項、沿用舊設定、有沒有模糊與噪音的查詢；新增模糊程度與它的調整、查詢；噪音音量不變 | FR-002、FR-009、FR-013、FR-014、FR-015 |
| MOD | `domain/ood-linguaflow.puml` ＞ `BackgroundNoise` | 播放條件由背景噪音開啟改為選「噪音」且跟讀沒有開啟；`playingType` 改為 `playing`，新增來源與授權 | FR-006、FR-008、FR-017 |
| MOD | `domain/ood-linguaflow.puml` ＞ `NoiseOutput` | `play` 不再收噪音種類 | FR-006 |
| MOD | `domain/ood-linguaflow.puml` ＞ `BrowserNoiseOutput` | `play` 不再收噪音種類，只載入咖啡廳人聲 | FR-006 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Shadowing` | 新增 `isEnabled()`，暫停作用期間仍為是 | FR-017 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginSwitch` | `turnOn` 附註的背景噪音設定改為聽力干擾與噪音音量 | FR-016 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginUi` | `showSettingsPanel` 改為顯示聽力干擾選單，另收是否無法模糊與跟讀是否開啟；另轉達選項、開關、廣告、跟讀與影片的改變給 `VideoBlur` | FR-005、FR-007、FR-013、FR-017 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0P` | 加入 `VideoBlur`、`VideoSound`、`BlurScreen`、`ShadowingSwitch`、`ListeningInterference`，移除 `NoiseType` | FR-001、FR-006、FR-013、FR-017 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `A5` | 加入 `BrowserVideoSound`，說明加上模糊影片的聲音 | FR-001 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 依賴與組裝說明 | `L0P` 的實作關係加上 `BlurScreen`、`VideoSound`、`ShadowingSwitch`，組裝加上影片聲音的輸出 | FR-001、FR-005、FR-017 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 加入 5 個新類別與既有類別的新成員，移除 `NoiseType`，標色改為本 plan 新增的部分 | FR-001、FR-006、FR-013、FR-017 |
| MOD | `domain/模組/L0-核心概念/跟讀.mmd` | 加入 `Shadowing` 實作的 `ShadowingSwitch` 與 `isEnabled()` | FR-017 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 加入 `BlurScreen` 與 `VideoBlur`，標色改為本 plan 新增的部分 | FR-005、FR-013 |
| MOD | `domain/模組/L3-應用/瀏覽器的聲音輸出.mmd` | 加入 `BrowserVideoSound`、`VideoSound` 與 `Browser` 的新操作 | FR-001 |
| MOD | `domain/模組/總覽.mmd` | 兩個模組的說明與依賴線加上影片聲音的模糊與跟讀開關 | FR-001、FR-017 |
| MOD | `domain/模組/L0-核心概念/介面文字.mmd` | 只移除前一個 plan 的標色，類別不變 | 技術：模組圖只標出本 plan 新增的部分 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 只移除前一個 plan 的標色，類別不變 | 技術：模組圖只標出本 plan 新增的部分 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | 只移除前一個 plan 的標色，類別不變 | 技術：模組圖只標出本 plan 新增的部分 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 只移除前一個 plan 的標色，類別不變 | 技術：模組圖只標出本 plan 新增的部分 |
