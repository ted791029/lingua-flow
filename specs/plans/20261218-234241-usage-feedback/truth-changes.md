# Truth 異動紀錄：20261218-234241-usage-feedback

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 執行環境「資料庫與後端（含網站）的執行方式」 | 由只以 Docker Compose 執行資料庫，改為同時執行資料庫與後端（含網站） | FR-022 |
| ADD | `techstack.md` ＞ 前端共用「標題與標籤的字型檔」 | 新增 `@fontsource/courier-prime@^5.3.1`，裝在根目錄的開發相依 | FR-021、NFR-006、NFR-007 |
| ADD | `techstack.md` ＞ 前端共用「內文的字型檔」 | 新增 `@fontsource/source-sans-3@^5.3.2`，裝在根目錄的開發相依 | FR-021、NFR-006、NFR-007 |
| ADD | `techstack.md` ＞ 前端共用「元件樣式」 | 新增把設計原型的 CSS 規則逐條搬進元件樣式檔的做法 | FR-021 |
| ADD | `techstack.md` ＞ 插件「開關與設定按鈕的位置」 | 新增插入 YouTube 控制列右側、被移除時重新插入的做法 | FR-028、FR-013 |
| ADD | `techstack.md` ＞ 插件「字型載入」 | 新增以 `FontFace` 把插件內的字型註冊到頁面的做法 | NFR-006、NFR-007 |
| MOD | `techstack.md` ＞ 插件「開關、顯示字幕翻譯、暫存與快取」 | `chrome.storage.local` 另外保存「顯示字幕翻譯」 | FR-015 |
| MOD | `techstack.md` ＞ 插件「字幕取得」 | 由只解析字幕事件，改為一併解析每個字的時間 | FR-026 |
| MOD | `techstack.md` ＞ 插件「切句與顯示句」 | 由依句末標點、段數與間隔合併字幕段，改為切成字幕句再依兩行與 7 秒切成顯示句，並決定出現時間 | FR-001、FR-026 |
| ADD | `techstack.md` ＞ 插件「拖曳選取片語」 | 新增捕獲指標、阻止冒泡、依座標找詞的拖曳選取做法 | FR-003、FR-004、FR-005 |
| ADD | `techstack.md` ＞ 插件「解釋面板的停留開啟、位置與自動關閉」 | 新增停留 300 毫秒開啟或換詞、貼在整個字幕框上方的定位與 300 毫秒自動關閉的做法 | FR-006、FR-007、FR-027、FR-063 |
| MOD | `techstack.md` ＞ 網站「路由」 | 研究紀錄加上 20261218-234241/R-06，路由改為首頁、單字庫、設定，其他路徑導向首頁 | FR-016、FR-017 |
| ADD | `techstack.md` ＞ 網站「版面與導覽」 | 新增以 `NavLink` 標示目前頁的側邊選單與 720px 以下的單欄版面 | FR-016、NFR-004、NFR-005 |
| ADD | `techstack.md` ＞ 網站「單字庫分頁」 | 新增以網址查詢參數保存分頁與條件的 WAI-ARIA 分頁做法 | FR-019、FR-020 |
| MOD | `techstack.md` ＞ 網站「樣式」 | 研究紀錄加上 20261218-234241/R-08，元件樣式改由設計原型移植 | FR-021 |
| MOD | `techstack.md` ＞ 後端「AI 解釋」 | 研究紀錄加上 20261218-234241/R-02，送出的內容另含前後的字幕句 | FR-012、NFR-003 |
| MOD | `techstack.md` ＞ 後端「存取範圍」 | 由只監聽回送位址，改為容器中監聽所有介面、連接埠只發布在主機的回送位址 | NFR-008 |
| ADD | `techstack.md` ＞ 部署 | 新增一節，2 列：後端與網站的三階段 image、以 Docker Compose 一個指令啟動與停止 | FR-022、FR-023、FR-024 |
| MOD | `techstack.md` ＞ 測試「假 YouTube 頁面」 | 字幕另含每個字的時間，播放器點擊時切換播放 | FR-026、FR-005 |
| ADD | `techstack.md` ＞ 測試「啟動方式的檢查腳本」 | 新增以獨立 Compose 專案名稱與連接埠實際啟動一次、逐項檢查後清除的做法 | FR-022、FR-023、NFR-009 |
| MOD | `techstack.md` ＞ 套件安裝清單「`.` devDependencies」 | 加上兩個字型套件 | NFR-006、NFR-007 |
| MOD | `techstack.md` ＞ 研究紀錄編號 | 說明與每一列引用的 plan 編號由三位數改為時間戳記，技術與版本不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `contracts/paths/查詢解釋/api_explanations.yaml` ＞ POST /api/explanations（`requestAiExplanation`） | 請求新增非必填的 `context`（ExplanationContext），由插件的解釋面板帶入、網站單字庫不帶；`sentence` 由「原句或例句」改為「顯示句或例句」；說明由「依原句、送出四項內容」改為「依原句並參考上下文、送出請求的內容」；上下文不保存，`x-inner-needs` 仍為空，服務 UI-03「請 AI 解釋」 | FR-011、FR-012、NFR-003 |
| ADD | `contracts/components/schemas/ExplanationContext.yaml` | 整份 schema，1 個結構：必填的 `subtitleSentence`（顯示句所屬的字幕句）與非必填的 `previousSentence`、`nextSentence`（前、後各一個字幕句），由插件送出、不保存 | FR-012、NFR-003 |
| MOD | `contracts/openapi.yaml` | `components.schemas` 新增 `ExplanationContext` 的 `$ref` | 技術：新增的 schema 必須掛進入口檔 |
| MOD | `contracts/paths/單字庫/api_vocabulary.yaml` ＞ POST /api/vocabulary（`addVocabularyEntry`） | 說明由「也用於再次加入」改為「內容已在單字庫時不新增也不更改，回傳既有的項目」；200 由「回傳更新後的項目」改為「未更改，回傳既有的項目」；`x-inner-needs` 的 `example_sentences` 由 delete 改為 write（只在新增時存一句）；請求的例句為顯示句；呼叫方以 201（新加入）與 200（原本就在）分辨，兩者都帶實際的狀態；服務 UI-03「加入單字庫」 | FR-009、FR-010、FR-011、AC-17 |
| MOD | `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml` ＞ PUT /api/vocabulary/{entryId}/status（`setVocabularyStatus`） | 請求新增非必填的 `example`（NewExampleSentence，這次的顯示句）與 `autoTranslated`（布林，帶 `example` 時必填），只有插件的解釋面板帶入、網站不帶，由服務決定是否存為例句；`x-inner-needs` 新增 `example_sentences` 的 delete（存例句、去重與超過 3 句刪最舊，保存在資料庫）；服務 UI-03「切換狀態」與 UI-06 沿用的切換狀態 | FR-009、FR-010、FR-011 |
| MOD | `contracts/components/schemas/NewExampleSentence.yaml` | 說明由「加入時附上的例句」改為「加入或在插件的解釋面板切換狀態時附上的例句」，`original` 由「所在的原句」改為「所在的顯示句」；被加入與切換狀態兩個操作引用 | FR-010、FR-011 |
| MOD | `contracts/components/schemas/DictionaryLookup.yaml` | `result` 的 `no_dictionary` 由「沒有可用的母語辭典」改為「沒有可用的母語辭典（包括辭典尚未匯入）」；是否已匯入由資料庫端的辭典資料判定（DB-02）；受影響的操作為查詢辭典（GET /api/dictionary）與查詢單字庫項目的辭典解釋（GET /api/vocabulary/{entryId}/dictionary） | FR-024 |
| MOD | `contracts/components/schemas/StudyTimeSummary.yaml` | 新增必填欄位 `totalDurationMs`（當前學習語言全部紀錄的長度總和，毫秒、未四捨五入，沒有紀錄或尚未選擇學習語言時為 0），由既有的 `study_time_records` 即時加總，不另外保存；只有 GET /api/study-time 引用 | FR-064 |
| MOD | `contracts/paths/學習時間/api_study-time.yaml` ＞ GET /api/study-time（`getStudyTimeSummary`） | 說明與 200 由只有期間的學習時間，改為另含不受起訖日期影響的全部紀錄總和；參數與 `x-inner-needs` 不變；服務 UI-05「查看總學習時數」與「查看學習時間」 | FR-064 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| DEL | `data/data-model.dbml` ＞ 交易邊界「再次加入」 | 刪除再次加入的交易（更新狀態、插入例句、超出上限刪除最舊的例句）；加入已在單字庫的內容改為不新增也不更改 | FR-009、FR-010 |
| MOD | `data/data-model.dbml` ＞ 交易邊界「切換狀態」 | 範圍由只更新 vocabulary_entries（status），改為另外插入 example_sentences、超出句數上限時刪除該項目最舊的 example_sentences；失敗處理由「整筆回滾」改為狀態與例句都維持原內容，並由 uk_example_sentences_entry_original 擋下重複的例句 | FR-010 |
| MOD | `data/查詢解釋.dbml` ＞ Table `dictionary_entries` | 索引 `ix_dictionary_entries_lookup` 的 note 由「供查詢一個詞的解釋並依辭典的順序排列」改為另外「也供判定一種語言的辭典是否已匯入」；不新增欄位或資料表 | FR-024 |
| MOD | `data/學習時間.dbml` ＞ Table `study_time_records` | 索引 `ix_study_time_records_language_date` 的 note 由「供依語言與期間加總」改為另外「也供加總一種語言的全部紀錄」；欄位與索引結構不變，總和不另外保存 | FR-064 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 平台 | 新增服務與資料保存以一個指令啟動與停止、不必另裝執行環境與資料庫、辭典手動匯入一次 | FR-022、FR-023、FR-024 |
| MOD | `ui/PRODUCT.md` ＞ 與同類產品的差別 | AI 解釋由依原句產生，改為依選取所在的句子與前後的句子產生 | FR-012 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 主要功能區改為插件的控制列開關與設定按鈕，網站的首頁統計、單字庫與設定 | FR-013、FR-016、FR-017、FR-028 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 新增不提供每日目標與連續達標天數 | FR-017 |
| MOD | `ui/DESIGN.md` ＞ 整體方向 | 字幕一次一條顯示句、可只顯示原文；設定面板跟著淺色或深色設定；控制列上的開關與設定按鈕不分主題；計數器改在首頁 | FR-001、FR-014、FR-017、FR-028 |
| MOD | `ui/DESIGN.md` ＞ 色彩「`--color-counter-bg`」 | 用途由統計頁改為首頁學習時間卡片，值不變 | FR-017 |
| MOD | `ui/DESIGN.md` ＞ 字體 | 頁面標題、標籤、統計數字、面板標籤四個文字角色的用途改為首頁、側邊選單、分頁標籤與設定面板，值不變 | FR-013、FR-016、FR-017、FR-019 |
| ADD | `ui/DESIGN.md` ＞ 間距與版面「`--sidebar-width`」 | 新增 `220px` 的左側選單寬度；`--page-max` 改為在選單右側的空間置中 | FR-016 |
| MOD | `ui/DESIGN.md` ＞ 間距與版面「斷點」 | `720px` 以下時選單排到內容上方；單字庫列表改為上下排的寬度由 `720px` 改為 `960px`，兩張統計卡片也在 `960px` 以下改為上下排，因為左側選單佔去 `220px`（使用者同意） | FR-016、FR-017、FR-019、NFR-005 |
| MOD | `ui/DESIGN.md` ＞ 元件「標籤條紋」 | 使用位置的統計區塊改為首頁的統計卡片 | FR-017、FR-021 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件開關」 | 位置改為控制列右側、YouTube 按鈕左邊，右邊緊接設定按鈕，高 `34px` | FR-028 |
| ADD | `ui/DESIGN.md` ＞ 元件「插件設定按鈕」 | 控制列上 `34px` 見方的 `sliders-horizontal` 圖示按鈕與它的狀態 | FR-013 |
| ADD | `ui/DESIGN.md` ＞ 元件「插件設定面板」 | 貼在控制列上方、寬 `280px`、太窄時往內移到距播放器邊緣 `8px` 內的面板與「顯示字幕翻譯」切換開關及其狀態 | FR-013、FR-014 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件字幕」 | 狀態改為一條顯示句與整句翻譯的維持時間，新增只顯示原文；選取中改為拖曳時即時顯示、放開後保留，底色透明度由 `0.40` 改為 `0.20`，讓標色字對比達 4.5:1（使用者同意） | FR-001、FR-002、FR-003、FR-005、FR-014 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件解釋面板」 | 滑鼠停在詞上 0.3 秒也會開啟或換成該詞；位置由播放器右上角改為整個字幕框上方、左右對齊選取內容並夾在播放器內；內容過長時詞條與操作列固定，只捲動中間；操作列只有「記憶中」「已熟練」兩個按鈕，目前狀態的按鈕停用；滑鼠離開 0.3 秒直接關閉 | FR-006、FR-009、FR-027、FR-063 |
| MOD | `ui/PRODUCT.md` ＞ 目的 | 查單字由點一下改為把滑鼠停在字上 | FR-063 |
| MOD | `ui/DESIGN.md` ＞ 元件「分段按鈕」 | 使用位置由統計頁改為首頁學習時間卡片 | FR-017 |
| MOD | `ui/DESIGN.md` ＞ 元件「網站導覽」 | 由頁面上方一列改為左側固定選單（首頁、單字庫、設定），目前頁以按鍵黑底標示，`720px` 以下改為內容上方一列 | FR-016、NFR-004、NFR-005 |
| MOD | `ui/DESIGN.md` ＞ 元件「單字庫列表項目」 | 四欄與上下排的切換寬度由 `720px` 改為 `960px`（使用者同意） | FR-016、FR-019 |
| ADD | `ui/DESIGN.md` ＞ 元件「頁首」 | 頁面標題、副標與「學習語言：…」標籤，尚未選擇學習語言的狀態 | FR-018 |
| MOD | `ui/DESIGN.md` ＞ 元件「計數器」 | 使用位置由統計頁改為首頁學習時間卡片 | FR-017 |
| ADD | `ui/DESIGN.md` ＞ 元件「統計卡片」 | 首頁學習時間（含總學習時數）與詞彙量兩張卡片的版面、內容與載入、尚未選擇學習語言、錯誤狀態 | FR-017、FR-018、FR-064 |
| ADD | `ui/DESIGN.md` ＞ 元件「分頁標籤」 | 單字庫的「單字」「片語」分頁標籤、筆數與選取中的底線 | FR-019、FR-020 |
| ADD | `ui/tokens.css` ＞ `--sidebar-width` | 由 DESIGN.md 轉出，共 51 個 CSS 自訂屬性 | FR-016 |
| MOD | `ui/tokens.json` | 新增 `sidebar-width`；四個文字角色、`color-counter-bg` 與 `page-max` 的說明跟著 DESIGN.md 更新 | FR-016 |
| MOD | `ui/PRODUCT.md` | 只改引用：plan 編號由三位數改為時間戳記，內容不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `ui/DESIGN.md` | 只改引用：`220px` 用途中的 plan 編號由三位數改為時間戳記，設計值不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `ui/tokens.json` | 只改引用：`sidebar-width` 說明中的 plan 編號由三位數改為時間戳記，跟著 DESIGN.md 更新，設計值不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：「字幕」「查詢解釋」「單字庫」「學習時間」「詞彙量」的範圍改為 20261218-234241 的行為，「服務」加上辭典的手動匯入；新增模組「網站導覽」 | FR-001、FR-003、FR-009、FR-013、FR-016、FR-017、FR-019、FR-024、FR-063、FR-064、NFR-009 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：新增 7 列（選取中、目前的狀態、目前頁、辭典匯入指令、總學習時數、AI 解釋的前後句、自動翻譯字幕的切換） | FR-004、FR-009、FR-010、FR-012、FR-016、FR-024、FR-064 |
| MOD | `features/用語表.md` ＞ 參數合法值 `{分頁}` | 只改說明：參數 `{區塊}` 改名為 `{分頁}`，「單字」「片語」兩個值不變 | FR-019 |
| MOD | `features/用語表.md` ＞ 共用句子 | 只改說明：「單字庫的 {區塊} 區塊…」2 句改為「單字庫的 {分頁} 分頁…」；新增 `以 {狀態} 另外加入 {數量} 個 {語言} 單字`、`辭典尚未匯入`、`執行辭典匯入指令`、`以更新過的辭典檔執行辭典匯入指令`、`查看前一個期間` | FR-019、FR-024、FR-064、AC-16 |
| MOD | `features/用語表.md` ＞ 同名 Rule | 只改說明：刪除「再次加入時必須多存一句例句」；2 條由區塊改名為分頁；新增 10 條（已熟練切回記憶中存例句、記憶中切換為已熟練不存、AI 解釋參考前後句、分頁筆數、執行辭典匯入指令後可查到、匯入前加入的單字匯入後可查到、再次匯入整批取代，以及總學習時數的 3 條） | FR-010、FR-012、FR-019、FR-020、FR-024、FR-064、AC-16 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「加入已在單字庫的內容時，狀態與例句都不能改變」 | 改名：原為「再次加入已存在的單字時，必須更新為選擇的狀態」；加入已在單字庫的 apple 由更新為選擇的狀態，改為狀態與例句維持原本內容 | FR-010 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」 | 由再次加入改為從第二句切換為已熟練、再從第三句切換回記憶中，例句由加入與再次加入的兩句改為加入與切換回記憶中的兩句 | FR-010 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「已熟練切回記憶中時，必須多存一句這次的例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「記憶中切換為已熟練時，不能多存例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「自動翻譯的字幕上切換狀態時，不能多存例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「在網站切換狀態時，不能多存例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「加入時，不論選擇的狀態都必須存下這次的例句」 | 新增一條 Rule，1 個 Example | FR-009 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「加入的單字必須以將存的翻譯存進單字庫」 | 由再次加入改為從第二句切換為已熟練、再從第三句切換回記憶中，例句由加入與再次加入的兩句改為加入與切換回記憶中的兩句 | FR-010 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「切換狀態時，單字的翻譯必須維持原本的內容」 | 改名：原為「再次加入時，單字的翻譯必須維持原本的內容」；動作由再次加入改為在解釋面板切換狀態 | FR-010 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「原文完全相同的例句不能重複儲存」 | 由從同一句再次加入，改為以已熟練加入後在解釋面板從同一句切換為記憶中 | FR-010 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「例句達到上限後再存新例句，必須刪除最舊的一句」 | 例句由再次加入累積，改為從已熟練切換回記憶中累積 | FR-010 |
| MOD | `features/backend/加入單字庫.feature` ＞ Rule「地區不同的同一語言必須歸入同一種語言」 | 以另一個地區的英文加入已在單字庫的 apple 後，由狀態改為已熟練且多一句例句，改為維持記憶中與原本的一句例句 | FR-010 |
| DEL | `features/backend/加入單字庫.feature` ＞ Rule「再次加入時必須多存一句例句」 | 刪除整條 Rule，1 個 Example；改由已熟練切回記憶中時存例句 | FR-010 |
| ADD | `features/backend/匯入辭典.feature` | 整份 feature，4 條 Rule、5 個 Example | FR-024、AC-16 |
| MOD | `features/backend/學習時間.feature` ＞ Background | 只改說明：插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」 | FR-013 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「總學習時數必須加總當前學習語言的所有學習紀錄」 | 新增一條 Rule，1 個 Example | FR-064 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「總學習時數不能隨查看的期間改變」 | 新增一條 Rule，1 個 Example | FR-064 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「總學習時數必須只計入當前學習語言」 | 新增一條 Rule，1 個 Example | FR-064 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「總學習時數必須回覆沒有進位的加總時間」 | 新增一條 Rule，1 個 Example | FR-064 |
| MOD | `features/backend/整體品質要求.feature` ＞ Background | 只改說明：插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」 | FR-013 |
| ADD | `features/backend/查詢解釋.feature` ＞ Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」 | 新增一條 Rule，1 個 Example | FR-012 |
| MOD | `features/backend/管理單字庫.feature` ＞ Rule「以狀態篩選時，必須只列出符合的項目」 | 斷言由區塊改為分頁 | FR-019 |
| MOD | `features/backend/管理單字庫.feature` ＞ Rule「單字庫必須分頁列出」 | 斷言與 Example 標題由區塊改為分頁 | FR-019 |
| MOD | `features/backend/管理單字庫.feature` ＞ Rule「單字庫必須以單字與片語兩個分頁分開列出」 | 改名：原為「單字庫必須把單字與片語分成兩個區塊列出」；斷言由區塊改為分頁 | FR-019 |
| ADD | `features/backend/管理單字庫.feature` ＞ Rule「每個分頁的筆數必須是符合目前條件的筆數」 | 新增一條 Rule，3 個 Example | FR-020 |
| MOD | `features/backend/管理單字庫.feature` ＞ Rule「取不到讀音的日文單字必須排在所在分頁的最後」 | 改名：原為「取不到讀音的日文單字必須排在所在區塊的最後」；斷言改為只比對單字分頁 | FR-019 |
| ADD | `features/backend/網站導覽.feature` | 整份 feature，1 條 Rule、3 個 Example | FR-018 |
| MOD | `features/backend/設定.feature` | 只改說明：起點句的預設值註解中，插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」，2 處 | FR-013 |
| MOD | `features/backend/雙語字幕.feature` ＞ Background | 只改說明：插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」 | FR-013 |
| MOD | `features/frontend/加入單字庫.feature` ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」 | 由再次加入改為從第二句切換為已熟練、再從第三句切換回記憶中，例句由加入與再次加入的兩句改為加入與切換回記憶中的兩句 | FR-009、FR-010 |
| MOD | `features/frontend/加入單字庫.feature` ＞ Rule「加入的單字必須以將存的翻譯存進單字庫」 | 由再次加入改為從第二句切換為已熟練、再從第三句切換回記憶中，例句由加入與再次加入的兩句改為加入與切換回記憶中的兩句 | FR-009、FR-010 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「解釋面板的加入區只能有記憶中與已熟練兩個按鈕」 | 新增一條 Rule，1 個 Example | FR-009 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「選取的內容已在單字庫時，目前狀態的按鈕必須標示為目前的狀態且不能按」 | 新增一條 Rule，1 個 Example | FR-009 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「已熟練切回記憶中時，必須多存一句這次的例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「記憶中切換為已熟練時，不能多存例句」 | 新增一條 Rule，1 個 Example | FR-010 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「存進單字庫的例句必須是單字所在的顯示句」 | 新增一條 Rule，1 個 Example | FR-011 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「加入時才發現內容已在單字庫，必須維持並顯示它實際的狀態」 | 新增一條 Rule，1 個 Example | AC-17 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色」 | 新增一條 Rule，2 個 Example | FR-007 |
| DEL | `features/frontend/加入單字庫.feature` ＞ Rule「再次加入後，插件字幕必須改為再次加入時選擇的狀態」 | 刪除整條 Rule，1 個 Example；加入區不再提供再次加入 | FR-009 |
| DEL | `features/frontend/加入單字庫.feature` ＞ Rule「再次加入時必須多存一句例句」 | 刪除整條 Rule，1 個 Example；改由已熟練切回記憶中時存例句 | FR-010 |
| ADD | `features/frontend/匯入辭典.feature` | 整份 feature，4 條 Rule、4 個 Example | FR-024、AC-16 |
| MOD | `features/frontend/學習時間.feature` ＞ Background | 只改說明：插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」 | FR-013 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「符合計時條件的播放時間必須依字幕語言計入」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「切換回原本的學習語言後，必須顯示該語言保留的學習時間」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「切換統計期間時，必須顯示該期間的學習時間」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「不符合計時條件的播放不能計入學習時間」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「沒有學習紀錄的期間，首頁必須說明沒有紀錄」 | 改名：原為「沒有學習紀錄的期間，統計頁必須說明沒有紀錄」；動作與斷言由統計頁改為首頁 | FR-017 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「服務恢復連線後，重新打開插件開關必須就能使用」 | 新增一條 Rule，1 個 Example | FR-022 |
| MOD | `features/frontend/學習時間.feature` ＞ Rule「服務無法連線時的學習時間必須在恢復後補記」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「總學習時數必須加總當前學習語言的所有學習紀錄」 | 新增一條 Rule，1 個 Example | FR-064 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「總學習時數不能隨查看的期間改變」 | 新增一條 Rule，2 個 Example | FR-064 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「總學習時數必須只計入當前學習語言」 | 新增一條 Rule，1 個 Example | FR-064 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「總學習時數必須以小時與分鐘顯示」 | 新增一條 Rule，2 個 Example | FR-064 |
| ADD | `features/frontend/學習時間.feature` ＞ Rule「總學習時數必須先加總再四捨五入到分鐘」 | 新增一條 Rule，1 個 Example | FR-064 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板不能自動顯示 AI 解釋」 | 加一個 Example：滑鼠停在 apple 上開啟面板時也不自動請 AI 解釋 | FR-063 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板開啟時，影片必須維持暫停」 | 由滑鼠移到字幕與面板以外，改為滑鼠移進解釋面板並停留 0.3 秒 | FR-006 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」 | 關閉面板前滑鼠的位置由字幕與面板以外，改為解釋面板上 | FR-006 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「拖曳選取時，插件字幕必須即時標示目前選到的詞」 | 新增一條 Rule，1 個 Example | FR-004 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「拖曳選取放開滑鼠前，解釋面板不能開啟」 | 新增一條 Rule，2 個 Example | FR-004 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「拖曳選取放開後，解釋面板必須以選到的片語開啟」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板必須出現在插件字幕框的上方，並左右對齊選取的內容」 | 新增一條 Rule，3 個 Example | FR-027 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「在字幕上拖曳選取不能選到字幕以外的頁面文字」 | 新增一條 Rule，1 個 Example | FR-005 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「在字幕上拖曳選取不能改變影片的播放狀態」 | 新增一條 Rule，1 個 Example | FR-005 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉」 | 新增一條 Rule，2 個 Example | FR-006 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板自動關閉且滑鼠不在字幕上時，影片必須繼續播放」 | 新增一條 Rule，1 個 Example | FR-008 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠從選取的內容移進解釋面板時，面板必須維持開啟」 | 新增一條 Rule，1 個 Example | FR-006 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠在自動關閉之前回到解釋面板時，面板不能關閉」 | 新增一條 Rule，1 個 Example | FR-006 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板自動關閉時，必須捨棄等待中的 AI 解釋」 | 新增一條 Rule，1 個 Example | FR-007 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板的原句必須是選取內容所在的顯示句」 | 新增一條 Rule，2 個 Example | FR-011 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」 | 新增一條 Rule，1 個 Example | FR-012 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「請 AI 解釋時，送出的上下文只能有所屬的字幕句與前後各一句」 | 新增一條 Rule，1 個 Example | NFR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯」 | 新增一條 Rule，1 個 Example | FR-014 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「由右往左拖曳時，必須選出兩個詞之間相連的片語」 | 新增一條 Rule，1 個 Example | FR-003 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「拖到字幕框外放開時，必須以拖曳中最後經過的詞為終點」 | 新增一條 Rule，1 個 Example | FR-004 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「選取內容靠近播放器邊緣時，解釋面板必須往內移到播放器內」 | 新增一條 Rule，1 個 Example | FR-027 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板自動關閉時滑鼠仍在字幕上，影片必須維持暫停」 | 新增一條 Rule，1 個 Example | FR-008 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「拖曳經過的詞必須在時限內標示為選取中」 | 新增一條 Rule，1 個 Example | NFR-002 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠停在單字上不到開啟的時限時，解釋面板不能開啟」 | 新增一條 Rule，2 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠停在單字上達到開啟的時限時，解釋面板必須以該單字開啟」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板開啟時滑鼠停在另一個單字上，面板必須改以該單字為對象」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板改以另一個單字為對象時，必須捨棄等待中的 AI 解釋」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠停在選取片語中的單字上時，選取的內容不能改變」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「字幕換句而滑鼠沒有移動時，解釋面板不能開啟」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠移進解釋面板途中短暫經過別的單字時，面板必須維持原本的內容」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠停在單字上時，解釋面板必須在時限內開啟」 | 新增一條 Rule，1 個 Example | FR-063 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板的內容放不下時，必須能在面板內捲動看到全部內容」 | 新增一條 Rule，1 個 Example | FR-027 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板的內容放不下時，加入單字庫的按鈕必須不必捲動就能按到」 | 新增一條 Rule，1 個 Example | FR-027 |
| DEL | `features/frontend/查詢解釋.feature` ＞ Rule「滑鼠移開時，解釋面板不能關閉」 | 刪除整條 Rule，1 個 Example；改為滑鼠離開後自動關閉 | FR-006 |
| MOD | `features/frontend/管理單字庫.feature` ＞ Rule「以狀態篩選時，必須只列出符合的項目」 | 斷言由區塊改為分頁 | FR-019 |
| MOD | `features/frontend/管理單字庫.feature` ＞ Rule「單字庫必須以單字與片語兩個分頁分開列出」 | 改名：原為「單字庫必須把單字與片語分成兩個區塊列出」；由同時看兩個區塊改為一次一個分頁，新增切換到片語分頁的 Example | FR-019 |
| MOD | `features/frontend/管理單字庫.feature` ＞ Rule「每個分頁必須各自顯示總筆數與目前頁次」 | 改名：原為「兩個區塊必須各自顯示總筆數與目前頁次」；斷言由區塊改為分頁 | FR-019 |
| MOD | `features/frontend/管理單字庫.feature` ＞ Rule「取不到讀音的日文單字必須排在所在分頁的最後」 | 改名：原為「取不到讀音的日文單字必須排在所在區塊的最後」；其餘不變 | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「打開單字庫時必須顯示單字分頁」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「每個分頁的筆數必須是符合目前條件的筆數」 | 新增一條 Rule，3 個 Example | FR-020 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「切換分頁時，篩選與搜尋條件必須保留」 | 新增一條 Rule，1 個 Example | FR-020 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「目前的分頁沒有符合條件的內容時，必須提示沒有符合並提供清除條件的操作」 | 新增一條 Rule，2 個 Example | FR-020 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「分頁沒有內容時，必須顯示該分頁的空狀態說明」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「切換分頁時，每個分頁必須保留各自的頁次」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「篩選或搜尋條件改變時，兩個分頁都必須回到第 1 頁」 | 新增一條 Rule，2 個 Example | FR-020 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「某頁的最後一筆刪除後，該分頁必須顯示前一頁」 | 新增一條 Rule，1 個 Example | FR-019 |
| MOD | `features/frontend/管理單字庫.feature` | 只改說明：起點句的預設值註解中，插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」，1 處 | FR-013 |
| ADD | `features/frontend/網站導覽.feature` | 整份 feature，12 條 Rule、21 個 Example | FR-016、FR-017、FR-018、FR-021、NFR-004、NFR-005、NFR-006、NFR-007 |
| MOD | `features/frontend/設定.feature` ＞ Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」 | 改名：原為「尚未選擇學習語言時，統計頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」；動作與斷言由統計頁改為首頁，新增從不存在的網址到首頁後前往設定的 Example | FR-017、FR-018 |
| MOD | `features/frontend/設定.feature` ＞ Rule「學習語言不能與母語相同」 | 起點的動作由開啟統計頁改為打開首頁 | FR-017 |
| MOD | `features/frontend/設定.feature` ＞ Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/設定.feature` ＞ Rule「尚未選擇學習語言時，播放不能計入學習時間」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/設定.feature` | 只改說明：起點句的預設值註解中，插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」，1 處 | FR-013 |
| MOD | `features/frontend/詞彙量.feature` ＞ Rule「詞彙量必須列出當前學習語言的總數、已熟練數與記憶中數」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/詞彙量.feature` ＞ Rule「詞彙量必須反映單字庫目前的內容」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/詞彙量.feature` ＞ Rule「詞彙量必須只顯示當前學習語言」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| MOD | `features/frontend/詞彙量.feature` ＞ Rule「切換回原本的學習語言後，詞彙量必須計入該語言保留的單字」 | 動作與斷言由統計頁改為首頁，期間的學習時間由表格改為行內時間、詞彙量拿掉語言欄 | FR-017 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」 | 新增一條 Rule，3 個 Example | FR-001、FR-026 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子必須切成多條依序顯示」 | 新增一條 Rule，3 個 Example | FR-001 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」 | 新增一條 Rule，2 個 Example | FR-002 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「沒有標點的自動產生字幕必須依說話的停頓切句」 | 新增一條 Rule，2 個 Example | FR-001 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「縮寫與小數點不能視為句末」 | 新增一條 Rule，1 個 Example | FR-001 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「插件開關與設定按鈕必須依序顯示在播放器控制列右側」 | 新增一條 Rule，1 個 Example | FR-028、FR-013 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「使用者從未操作過時，顯示字幕翻譯必須為開啟」 | 新增一條 Rule，1 個 Example | FR-013 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」 | 新增一條 Rule，1 個 Example | FR-014 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」 | 新增一條 Rule，1 個 Example | FR-015 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」 | 新增一條 Rule，1 個 Example | FR-014 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「按 Esc 或點設定面板以外的地方時，設定面板必須關閉且設定不變」 | 新增一條 Rule，2 個 Example | FR-013 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」 | 新增一條 Rule，1 個 Example | FR-014 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」 | 新增一條 Rule，2 個 Example | AC-15 |
| MOD | `features/frontend/雙語字幕.feature` | 只改說明：起點句的預設值註解中，插件從未操作過的說明由「插件開關從未操作過」改為「插件開關與插件設定的「顯示字幕翻譯」都從未操作過」，13 處 | FR-013 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 只改說明：區塊改為分頁、寫出插件設定不由本端點建立，並註明 Example 另外收錄的詞條不在起點的測試辭典中；測試辭典的詞條、動作與寫入的順序不變 | FR-011、FR-013、FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「{語言} 辭典另外收錄下列詞條：」 | 新增 Given 句型，Step 檔 `modules/查詢解釋/辭典.java` | FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「辭典尚未匯入」 | 新增 Given 句型，Step 檔 `modules/服務/辭典匯入.java` | FR-024 |
| ADD | `features/backend/dsl.md` ＞ 句型「執行辭典匯入指令」 | 新增 Given 句型，Step 檔 `modules/服務/辭典匯入.java` | FR-024 |
| ADD | `features/backend/dsl.md` ＞ 句型「以更新過的辭典檔執行辭典匯入指令」 | 新增 Given 句型，Step 檔 `modules/服務/辭典匯入.java` | AC-16 |
| MOD | `features/backend/dsl.md` ＞ 句型「插件送出下列學習時間紀錄：」 | 改測試寫法：日期加上昨天、時間加上秒，`startedAt` 改為該列日期的時間 | FR-064 |
| ADD | `features/backend/dsl.md` ＞ 句型「請 AI 解釋，附上前一句 {句子} 與後一句 {句子}」 | 新增 When 句型，Step 檔 `modules/查詢解釋/AI解釋.java` | FR-012 |
| MOD | `features/backend/dsl.md` ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」 | 只改說明：內容已在單字庫時由再次加入，改為服務回應 200 與既有的項目、不新增也不更改，呼叫不變 | FR-009、FR-010 |
| ADD | `features/backend/dsl.md` ＞ 句型「在解釋面板把 {文字} 切換為 {狀態}，例句 {句子}」 | 新增 When 句型，Step 檔 `modules/單字庫/狀態.java` | FR-010 |
| ADD | `features/backend/dsl.md` ＞ 句型「在自動翻譯字幕的解釋面板把 {文字} 切換為 {狀態}，例句 {句子}」 | 新增 When 句型，Step 檔 `modules/單字庫/狀態.java` | FR-010 |
| MOD | `features/backend/dsl.md` ＞ 句型「查看單字庫」 | 只改說明：兩個區塊改稱兩個分頁，呼叫不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「篩選狀態 {狀態}」 | 只改說明：兩個區塊改稱兩個分頁，呼叫不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「搜尋 {文字}」 | 只改說明：兩個區塊改稱兩個分頁，呼叫不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「查看單字庫 {分頁} 分頁第 {頁次} 頁」 | 改測試寫法：原句型為「查看單字庫 {區塊} 區塊第 {頁次} 頁」；只有固定文字與參數名稱由區塊改為分頁，呼叫不變 | FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「查看設定」 | 新增 When 句型，Step 檔 `modules/設定/學習語言.java` | FR-018 |
| MOD | `features/backend/dsl.md` ＞ 句型「查看 {統計期間} 的學習時間」 | 只改說明：保存的起訖日期也給「查看前一個期間」使用，呼叫不變 | FR-064 |
| ADD | `features/backend/dsl.md` ＞ 句型「查看前一個期間」 | 新增 When 句型，Step 檔 `modules/學習時間/統計.java` | FR-064 |
| ADD | `features/backend/dsl.md` ＞ 句型「回傳 AI 依原句與前後句寫的 {語言} 解釋」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/AI解釋.java` | FR-012 |
| ADD | `features/backend/dsl.md` ＞ 句型「設定的當前學習語言為 {語言}」 | 新增 Then 句型，Step 檔 `modules/設定/學習語言.java` | FR-018 |
| ADD | `features/backend/dsl.md` ＞ 句型「設定的當前學習語言尚未選擇」 | 新增 Then 句型，Step 檔 `modules/設定/學習語言.java` | FR-018 |
| MOD | `features/backend/dsl.md` ＞ 句型「單字庫列出下列項目：」 | 只改說明：兩個區塊改稱兩個分頁，斷言不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁列出下列項目：」 | 改測試寫法：原句型為「單字庫的 {區塊} 區塊列出下列項目：」；只有固定文字與參數名稱由區塊改為分頁，斷言不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「單字庫回覆尚未選擇學習語言」 | 只改說明：兩個區塊改稱兩個分頁，斷言不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁共有 {數量} 筆，第 {頁次} 頁列出 {數量} 筆」 | 改測試寫法：原句型為「單字庫的 {區塊} 區塊共有 {數量} 筆，第 {頁次} 頁列出 {數量} 筆」；只有固定文字與參數名稱由區塊改為分頁，斷言不變 | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁顯示共 {筆數} 筆、第 {頁次} 頁」 | 改測試寫法：原句型為「單字庫的 {區塊} 區塊顯示共 {筆數} 筆、第 {頁次} 頁」；只有固定文字與參數名稱由區塊改為分頁，斷言不變 | FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「單字庫兩個分頁的筆數如下：」 | 新增 Then 句型，Step 檔 `modules/單字庫/列表.java` | FR-020 |
| MOD | `features/backend/dsl.md` ＞ 句型「學習時間回覆尚未選擇學習語言」 | 改測試寫法：新增 `totalDurationMs` 為 0 的斷言 | FR-064 |
| ADD | `features/backend/dsl.md` ＞ 句型「總學習時數為 {時間}」 | 新增 Then 句型，Step 檔 `modules/學習時間/統計.java` | FR-064 |
| MOD | `features/backend/dsl.md` ＞ Step 檔對照 | 只改說明：句型「系統拒絕這次操作，因為 {原因}」的 Step 檔由 `shared/操作結果.java` 改為實際的檔案 `shared/拒絕.java` | 技術：dsl.md 登記的 Step 檔與實際的測試程式不一致 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 改測試寫法：網站的路由由 `/vocabulary`、`/stats`、`/settings` 改為 `/`、`/vocabulary`、`/settings` | FR-017 |
| MOD | `features/frontend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 只改說明：寫出設定完成時也不寫入「顯示字幕翻譯」，既有 step 以全新的使用者資料夾啟動、本來就不寫入；動作、等待與保存不變 | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「AI 解釋要 {秒數} 秒才回來」 | 新增 Given 句型，Step 檔 `modules/查詢解釋/AI解釋.ts` | FR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「LinguaFlow 服務要 {秒數} 秒才回覆」 | 新增 Given 句型，Step 檔 `shared/服務連線.ts` | FR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「播放器寬 {寬度} 像素」 | 新增 Given 句型，Step 檔 `shared/影片.ts` | FR-027 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦沒有安裝字型 {字型}」 | 新增 Given 句型，Step 檔 `modules/網站導覽/外觀.ts` | NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦沒有連上網路」 | 新增 Given 句型，Step 檔 `modules/網站導覽/外觀.ts` | NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」 | 新增 Given 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 片語」 | 新增 Given 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在另一個瀏覽器以 {狀態} 把 {文字} 加入單字庫」 | 新增 Given 句型，Step 檔 `modules/單字庫/加入.ts` | AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「已有下列學習時間紀錄：」 | 新增 Given 句型，Step 檔 `modules/學習時間/統計.ts` | FR-064 |
| ADD | `features/frontend/dsl.md` ＞ 句型「網站的視窗寬 {寬度} 像素」 | 新增 Given 句型，Step 檔 `modules/網站導覽/外觀.ts` | NFR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「辭典尚未匯入」 | 新增 Given 句型，Step 檔 `modules/服務/辭典匯入.ts` | FR-024 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}」 | 只改說明：範例加上影片 "Store Story"、"Daily English" 與 "Funny Animals" | FR-001、AC-15 |
| ADD | `features/frontend/dsl.md` ＞ 句型「開啟插件的設定」 | 新增 When 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「關閉插件設定的 {設定項目}」 | 新增 When 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「打開插件設定的 {設定項目}」 | 新增 When 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按 Esc」 | 新增 When 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點設定面板以外的地方」 | 新增 When 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放到句子 {句子}」 | 改測試寫法：由移到該句第一段的開始時間，改為移到該顯示句第一個字的開始時間 | FR-001、FR-026 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放到說出單字 {單字} 的時候」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-026 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到播放器上」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-028 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放 {分鐘} 分鐘」 | 只改說明：範例加上 70 分鐘，並寫出播放的期間都落在插件時鐘的同一天；推進時鐘與影片位置的做法和等待不變 | FR-064 |
| MOD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到插件字幕上」 | 改測試寫法：由移到字幕框的中央，改為移到字幕框內沒有詞的位置，避免因停留開啟解釋面板 | FR-063 |
| MOD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到插件字幕與解釋面板以外」 | 改測試寫法：由固定移到播放器中央偏上，改為依字幕與面板目前的位置選一個都不涵蓋的點 | FR-027 |
| MOD | `features/frontend/dsl.md` ＞ 句型「滑鼠停在插件字幕上 {分鐘} 分鐘」 | 改測試寫法：由停在字幕框的中央，改為停在字幕框內沒有詞的位置，避免因停留開啟解釋面板 | FR-063 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到單字 {文字} 上」 | 新增 When 句型，Step 檔 `modules/字幕/滑鼠暫停.ts` | FR-063 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到插件字幕沒有單字的地方」 | 新增 When 句型，Step 檔 `modules/字幕/滑鼠暫停.ts` | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠從 {文字} 往上移進解釋面板」 | 新增 When 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠移進解釋面板」 | 新增 When 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-006 |
| MOD | `features/frontend/dsl.md` ＞ 句型「點選單字 {文字}」 | 只改說明：範例加上 store、cheap、practice、So | FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按住滑鼠左鍵從 {文字} 拖曳到 {文字}」 | 新增 When 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「繼續拖曳到 {文字}」 | 新增 When 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「繼續拖曳到字幕框外」 | 新增 When 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「放開滑鼠左鍵」 | 新增 When 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「請 AI 解釋，不等解釋回來」 | 新增 When 句型，Step 檔 `modules/查詢解釋/AI解釋.ts` | FR-007 |
| MOD | `features/frontend/dsl.md` ＞ 句型「切換狀態為 {狀態}」 | 改測試寫法：由點 `ext-panel-toggle-status`，改為點切換後狀態的按鈕（`ext-panel-add-memorizing` 或 `ext-panel-add-mastered`）並等 `aria-pressed` 為 true | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在解釋面板按下 {狀態}」 | 新增 When 句型，Step 檔 `modules/單字庫/加入.ts` | FR-007、AC-17 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟網站的單字庫」 | 改測試寫法：由等待兩個區塊都出現，改為等待分頁標籤列與選取中的分頁面板 | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「打開網站」 | 新增 When 句型，Step 檔 `modules/網站導覽/首頁.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「打開網站中不存在的網址」 | 新增 When 句型，Step 檔 `modules/網站導覽/首頁.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點選側邊選單的 {頁面}」 | 新增 When 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「依序點選側邊選單的下列頁面：」 | 新增 When 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「只用鍵盤選擇側邊選單的 {頁面}」 | 新增 When 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「切換到單字庫的 {分頁} 分頁」 | 新增 When 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「切換到單字庫的第 {頁次} 頁」 | 新增 When 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「清除單字庫的搜尋條件」 | 新增 When 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「篩選狀態 {狀態}」 | 改測試寫法：由等待兩個區塊，改為等待選取中的分頁面板與兩個分頁標籤的筆數 | FR-019、FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「搜尋 {文字}」 | 改測試寫法：由等待兩個區塊，改為等待選取中的分頁面板與兩個分頁標籤的筆數 | FR-019、FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「刪除單字庫項目 {文字}」 | 只改說明：範例加上 call it a day | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「從 {提示} 的提示前往設定」 | 只改說明：統計頁改稱首頁、區改稱卡片，讀取與點選的元素不變 | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「查看前一個期間」 | 新增 When 句型，Step 檔 `modules/學習時間/統計.ts` | FR-064 |
| ADD | `features/frontend/dsl.md` ＞ 句型「等待 {秒數} 秒」 | 新增 When 句型，Step 檔 `shared/時鐘.ts` | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「執行辭典匯入指令」 | 新增 When 句型，Step 檔 `modules/服務/辭典匯入.ts` | FR-024 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以更新過的辭典檔執行辭典匯入指令」 | 新增 When 句型，Step 檔 `modules/服務/辭典匯入.ts` | AC-16 |
| ADD | `features/frontend/dsl.md` ＞ 句型「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關與設定按鈕」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-028、FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定的 {設定項目} 為 {開關狀態}」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件的設定面板已關閉」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件字幕顯示下列內容：」 | 只改說明：欄位說明由目前句改為目前顯示句，翻譯改為所屬字幕句的整句翻譯 | FR-001、FR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕只顯示原文 {句子}」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕沒有翻譯相關的提示」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕以選取中的底色標示 {文字}」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕在滑鼠經過 {文字} 後 {毫秒} 毫秒內標示它」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「頁面上字幕以外的文字沒有被選取」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/拖曳選取.ts` | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「解釋面板顯示下列內容：」 | 只改說明：類型的說明加上滑鼠停留開啟的也是單字，斷言不變 | FR-063 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板顯示 AI 依原句與前後句寫的 {語言} 解釋」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/AI解釋.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「AI 收到的上下文只有下列字幕句：」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/AI解釋.ts` | NFR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板尚未開啟」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板出現在插件字幕框的上方，左右對齊 {文字}」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-027 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板完全在播放器內，並在插件字幕框的上方」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-027 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板在滑鼠停在 {文字} 上後 {毫秒} 毫秒內開啟」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-063 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板的內容放不下，在面板內捲動後可以看到全部內容」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-027 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板的內容放不下，不必捲動就能按到 {按鈕}」 | 新增 Then 句型，Step 檔 `modules/查詢解釋/解釋面板.ts` | FR-027 |
| MOD | `features/frontend/dsl.md` ＞ 句型「解釋面板已關閉」 | 只改說明：刪除「換到新影片後」的限定，斷言不變 | FR-006 |
| MOD | `features/frontend/dsl.md` ＞ 句型「解釋面板顯示單字庫中的狀態 {狀態}」 | 改測試寫法：由切換狀態鈕可見，改為目前狀態的按鈕 `aria-pressed` 為 true 並停用 | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「解釋面板不能加入單字庫，並說明 {原因}」 | 改測試寫法：刪除對已移除的 `ext-panel-readd-memorizing`、`ext-panel-readd-mastered` 的斷言 | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板的加入區只有 {按鈕} 兩個按鈕」 | 新增 Then 句型，Step 檔 `modules/單字庫/加入.ts` | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板的 {狀態} 標示為目前的狀態且不能按」 | 新增 Then 句型，Step 檔 `modules/單字庫/加入.ts` | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫列出下列項目：」 | 改測試寫法：由兩個區塊合併比對，改為只比對選取中的分頁 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁列出下列項目：」 | 改測試寫法：原句型為「單字庫的 {區塊} 區塊列出下列項目：」；讀取前先切換到該分頁，改讀該分頁的面板 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁顯示共 {筆數} 筆、第 {頁次} 頁」 | 改測試寫法：原句型為「單字庫的 {區塊} 區塊顯示共 {筆數} 筆、第 {頁次} 頁」；讀取前先切換到該分頁，改讀該分頁的面板 | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫目前的分頁為 {分頁}」 | 新增 Then 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫的分頁標籤顯示下列筆數：」 | 新增 Then 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫項目 {文字} 顯示下列內容：」 | 只改說明：`type` 的說明由所在的區塊改為所在的分頁 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫顯示 {提示}」 | 改測試寫法：「沒有符合的單字」「沒有符合的片語」改讀選取中的分頁面板；新增分頁空狀態的說明 | FR-019、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫顯示 {提示} 與清除條件的操作」 | 新增 Then 句型，Step 檔 `modules/單字庫/分頁.ts` | FR-020 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫顯示 {提示} 與前往設定的操作」 | 改測試寫法：不存在的元素加上分頁標籤列 `web-vocab-tabs` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁的 {統計期間} 顯示今天的學習時間 {時間}」 | 改測試寫法：原句型為「統計頁的 {統計期間} 顯示今天的學習時間：」；由表格改為行內時間，改讀首頁的學習時間卡片，不再比對語言名稱 | FR-017 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁的 {統計期間} 顯示本週的學習時間 {時間}」 | 改測試寫法：原句型為「統計頁的 {統計期間} 顯示本週的學習時間：」；由表格改為行內時間，改讀首頁的學習時間卡片，不再比對語言名稱 | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的總學習時數為 {時間}」 | 新增 Then 句型，Step 檔 `modules/學習時間/統計.ts` | FR-064 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁顯示 {提示}」 | 改測試寫法：原句型為「統計頁顯示 {提示}」；改讀首頁 | FR-017 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間與詞彙量都顯示 {提示} 與前往設定的操作」 | 改測試寫法：原句型為「統計頁的學習時間與詞彙量都顯示 {提示} 與前往設定的操作」；改讀首頁的兩張卡片 | FR-017 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁顯示下列詞彙量：」 | 改測試寫法：原句型為「統計頁顯示下列詞彙量：」；由比對表格的列改為比對詞彙量卡片，拿掉語言欄 | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間與詞彙量卡片沒有重複顯示語言名稱」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間顯示在計數器窗裡」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間與詞彙量卡片頂端都有標籤條紋」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「網站的標題、標籤、按鈕與數字以打字機字顯示，內文以黑體顯示」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | FR-021、NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「網站顯示 {頁面}」 | 新增 Then 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-016、FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單標示目前頁為 {頁面}」 | 新增 Then 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單排在內容上方，內容沒有被遮住」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | NFR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「頁首顯示 {文案}」 | 新增 Then 句型，Step 檔 `modules/網站導覽/首頁.ts` | FR-018 |
| DEL | `features/frontend/dsl.md` ＞ 句型「以 {狀態} 再次加入」 | 刪除句型；加入區不再提供再次加入 | FR-009 |
| DEL | `features/frontend/dsl.md` ＞ 句型「開啟網站的統計頁」 | 刪除句型；由 `打開網站` 取代 | FR-017 |
| MOD | `features/用語表.md` | 只改說明：引用的 plan 編號由三位數改為時間戳記，用語與合法值不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `features/frontend/dsl.md` | 只改說明：引用的 plan 編號由三位數改為時間戳記，句型、參數與測試寫法不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `features/backend/dsl.md` | 只改說明：引用的 plan 編號由三位數改為時間戳記，句型、參數與測試寫法不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `features/database/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 只改說明：引用的 plan 編號由三位數改為時間戳記，參數與測試寫法不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `features/database/dsl.md` ＞ 句型「已寫入 {語言} 單字庫項目 {文字}」 | 只改說明：引用的 plan 編號由三位數改為時間戳記，參數與測試寫法不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
| MOD | `features/database/dsl.md` ＞ 句型「再寫入 {語言} 單字庫項目 {文字}」 | 只改說明：引用的 plan 編號由三位數改為時間戳記，參數與測試寫法不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `DisplaySentence` | 新增顯示句：原文、出現與消失時間、所含的詞與兩詞之間的詞，屬於一個字幕句 | FR-001、FR-011、FR-026 |
| ADD | `domain/ood-linguaflow.puml` ＞ `WordTiming` | 新增每個字說出與說完的時間，顯示句依它出現與消失 | FR-026 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ExplanationContext` | 新增 AI 解釋的上下文：依據的顯示句、所屬字幕句與前後各一個字幕句 | FR-012 |
| ADD | `domain/ood-linguaflow.puml` ＞ `PluginDisplaySettings` | 新增「顯示字幕翻譯」設定：從未操作過時為開啟、記住並由所有分頁共用、只在插件 | FR-013、FR-014、FR-015 |
| ADD | `domain/ood-linguaflow.puml` ＞ `PointerPosition` | 新增查詢滑鼠是否在選取內容或解釋面板上、是否還在某個詞上的抽象，由 `PluginUi` 實作 | FR-006、FR-063 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Script` | 新增文字種類列舉 CHINESE（每行 16 字）、KOREAN（16）、JAPANESE（13）、OTHER（英文與其他所有語言，42） | FR-001 |
| ADD | `domain/ood-linguaflow.puml` ＞ `StudyTimeHistory` | 新增從第一筆到現在計入的全部學習時間紀錄，依語言加總後四捨五入到分鐘，不受查看的期間影響 | FR-064 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleTrack` | `merge()` 改為 `splitIntoSentences()`：由依句末標點合併最多 4 段，改為依句末標點、縮寫與小數點、1 秒間隔與自動字幕 0.5 秒以上的停頓切成字幕句；新增連到每個字的時間 | FR-001、FR-026 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleSentence` | 新增 `splitIntoDisplaySentences()`（超過兩行或 7 秒時切成多條，找不到切點時在最接近上限的兩個詞之間切開）；與字幕段由 1 對 1..4 改為多對多；新增與顯示句的關聯 | FR-001、FR-002 |
| MOD | `domain/ood-linguaflow.puml` ＞ `CaptionSegment` | 新增 `timeAt(charOffset)`，沒有每個字的時間時依字數比例推算時間 | FR-026 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Language` | 新增 `script` 與 `charsPerLine()`，每個語言都對到一種文字，每行字數依文字為 16、16、13、42 | FR-001 |
| MOD | `domain/ood-linguaflow.puml` ＞ `BilingualSubtitle` | `show` 由只收字幕句改為收字幕句與顯示句；新增 `applyDisplaySettings()`、`contextOf()`；附註改為以顯示句為單位出現、翻譯列在同一字幕句期間持續、設定關閉時只顯示原文 | FR-001、FR-002、FR-012、FR-014、FR-026 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleScreen` | `showSubtitle` 由收原文字串改為收顯示句與翻譯 | FR-001、FR-002 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationView` | 新增 `selectPhrase()`、`autoClose()`、`pointerMoved()` 與 `openDwelledWord()`，滑鼠停在詞上 0.3 秒時開啟或改換面板；`askAi` 加上上下文參數；`close` 由「滑鼠移開不關閉」改為保留關閉按鈕 | FR-003、FR-006、FR-007、FR-012、FR-063 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Word` | 新增 `text` 與 `getText()`，讀出滑鼠停留或拖曳選取的詞的文字 | FR-063 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PanelDisplay` | 新增 `closePanel()`，`showPanel` 顯示的原句改為顯示句 | FR-006、FR-011 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Selection` | 由連到所在的字幕句改為連到所在的顯示句；片語限同一條顯示句 | FR-003、FR-011 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationQuery` | `askAi` 加上上下文參數，附註由依原句改為依顯示句與上下文 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `AiService` | `explain` 加上上下文參數 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ClaudeAiService` | `explain` 加上上下文參數並讀出上下文 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Dictionary` | 新增 `import()` 與 `isImported()`；再次匯入時整批取代同一種語言原本的內容；`isAvailable` 附註加上尚未匯入時比照沒有可用的辭典 | FR-024 |
| MOD | `domain/ood-linguaflow.puml` ＞ `EcdictDictionary` | 實作 `import()`（再次匯入時整批取代）與 `isImported()` | FR-024 |
| MOD | `domain/ood-linguaflow.puml` ＞ `WiktionaryDictionary` | 實作 `import()`（再次匯入時整批取代）與 `isImported()` | FR-024 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyCollector` | 附註由提供切換狀態與再次加入，改為只有兩個按鈕、加入時存顯示句例句、只有已熟練切回記憶中才多存例句、加入時內容其實已在單字庫就改為顯示實際的狀態、面板自動關閉後照常完成 | FR-007、FR-009、FR-010 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyBook` | `add` 附註由「已存在時更新狀態並多存例句」改為「已存在時不新增，狀態、例句與翻譯都不變」；`listEntries` 附註加上條件改變時兩個分頁都回第 1 頁 | FR-009、FR-010、FR-020 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyEntry` | `addExample` 附註加上例句是顯示句的原文；`switchStatus` 附註加上翻譯維持原本內容 | FR-010、FR-011 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyMarker` | `highlight` 附註加上片語橫跨兩條顯示句時兩條各自標示 | FR-001 |
| MOD | `domain/ood-linguaflow.puml` ＞ `HoverPause` | `panelClosed` 附註加上面板自動關閉後也依同樣規則繼續或維持暫停 | FR-008 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ServiceStatus` | `isReachable` 附註加上服務啟動中、資料庫還沒準備好時視為無法連線 | FR-022 |
| MOD | `domain/ood-linguaflow.puml` ＞ `MachineTranslator` | `translate` 附註由翻譯合併後的整句改為以字幕句為單位翻譯 | FR-002 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyActionDisplay` | `showEntryStatus` 由提供「切換狀態」與「再次加入」改為目前狀態的按鈕標示為目前狀態且不能按 | FR-009 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationDisplay` | `showAiExplanation` 附註由依原句改為依顯示句與上下文 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginUi` | 新增 `showSettingsButton()`、`showSettingsPanel()`、`closeSettingsPanel()` 與拖曳中標示涵蓋的詞的 `showDragSelection()`，實作 `PointerPosition`，轉達設定改變、滑鼠下的詞與面板自動關閉 | FR-004、FR-006、FR-013、FR-063 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Website` | 新增 `showTab()`、`showTabCounts()`、`showEmptyTab()` 與顯示總學習時數的 `showTotalStudyTime()`；「片語」分頁沒有符合的內容時顯示「沒有符合的片語」；`showEntries` 由兩個區塊改為一次只顯示一個分頁 | FR-019、FR-020、FR-064 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0S` | 加入 `Script` | FR-001 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0T` | 加入 `StudyTimeHistory`，說明加上總學習時數 | FR-064 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0P` | 加入 `PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`，說明改為斷句與顯示句、插件顯示設定 | FR-001、FR-012、FR-013、FR-026 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0E` | 加入 `PointerPosition`，說明加上面板與滑鼠位置的抽象、停留開啟與自動關閉 | FR-006、FR-063 |
| MOD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0Q` | 新增依賴 `L0P`（AI 解釋的上下文），並註明辭典匯入指令是只呼叫 `Dictionary.import` 的進入點 | FR-012、FR-024 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 加入顯示句、每個字的時間、上下文與插件顯示設定，並標出本 plan 新增的類別與成員 | FR-001、FR-012、FR-013、FR-026 |
| MOD | `domain/模組/L0-核心概念/查詢解釋.mmd` | 加入上下文與辭典匯入的操作，並標出本 plan 新增的成員 | FR-012、FR-024 |
| MOD | `domain/模組/L0-核心概念/解釋檢視.mmd` | 加入 `PointerPosition`、顯示句與 `selectPhrase`、`pointerMoved`、`openDwelledWord`、`autoClose`、`closePanel` | FR-003、FR-006、FR-011、FR-063 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 加入 `Script` 與 `charsPerLine` | FR-001 |
| MOD | `domain/模組/L1-插件/AI 解釋插件.mmd` | `explain` 加上上下文 | FR-012 |
| MOD | `domain/模組/L1-插件/辭典插件.mmd` | 兩套辭典加上 `import`、`isImported` | FR-024 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 加入設定按鈕與設定面板的操作、`showDragSelection` 及 `PointerPosition` | FR-004、FR-006、FR-013、FR-063 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 加入單字庫分頁與總學習時數的操作 | FR-019、FR-020、FR-064 |
| MOD | `domain/模組/L0-核心概念/學習時間.mmd` | 加入 `StudyTimeHistory`；拿掉 plan 20261125-220826 的新增標色 | FR-064 |
| MOD | `domain/模組/總覽.mmd` | 新增查詢解釋依賴插件的字幕與學習輔助，解釋檢視的依賴改為顯示句 | FR-011、FR-012 |
| MOD | `domain/模組/`（5 個檔案：單字庫、YouTube 讀取插件、日文斷詞插件、機器翻譯插件、本機服務的模組圖） | 只有標色變動：拿掉 plan 20261125-220826 的新增標色 | 技術：模組圖只標出最近一個 plan 新增的類別與成員 |
| MOD | `domain/模組/`（9 個檔案：學習時間、插件的字幕與學習輔助、查詢解釋、解釋檢視、設定與語言、AI 解釋插件、辭典插件、插件畫面、網站畫面的模組圖） | 只有標色變動：標色與圖例寫出的 plan 編號由三位數改為時間戳記，類別與成員不變 | 技術：plan 編號改為時間戳記（YYYYMMDD-HHMMSS），引用不跟著改就找不到對應的 plan |
