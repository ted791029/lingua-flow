# Truth 異動紀錄：20261221-205519-shadowing-mode

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `techstack.md` ＞ 插件「跟讀的逐句停下」 | 新增以狀態機記住目前跟讀句、比對影片位置後暫停的做法 | FR-003、FR-036、NFR-001 |
| ADD | `techstack.md` ＞ 插件「跟讀的按鍵」 | 新增在捕獲階段攔截按鍵並擋下 YouTube 原本功能的做法 | FR-010、FR-011 |
| ADD | `techstack.md` ＞ 插件「麥克風收音」 | 新增瀏覽器內建的 `getUserMedia()` | FR-016、FR-017 |
| ADD | `techstack.md` ＞ 插件「語音辨識」 | 新增瀏覽器內建的 Web Speech API | FR-019、FR-023、NFR-003 |
| ADD | `techstack.md` ＞ 插件「錄音的續接與停止」 | 新增辨識器因沒有聲音而結束時再次開始並接續文字的做法 | FR-022 |
| ADD | `techstack.md` ＞ 插件「辨識服務支援的語言」 | 新增學習語言與辨識語言標籤的對照表 | FR-023 |
| ADD | `techstack.md` ＞ 插件「辨識內容的比對」 | 新增列出可接受寫法並以動態規劃對應的做法 | FR-019、FR-020 |
| ADD | `techstack.md` ＞ 插件「數字的文字寫法」 | 新增套件 `to-words` ^7.7.4 | FR-020 |
| ADD | `techstack.md` ＞ 插件「幣別與時間單位的名稱」 | 新增瀏覽器內建的 `Intl.NumberFormat` | FR-020 |
| ADD | `techstack.md` ＞ 插件「跟讀句數的暫存與補送」 | 新增由背景服務暫存、定時與瀏覽器啟動時送出的做法 | FR-031、NFR-007 |
| ADD | `techstack.md` ＞ 後端「跟讀句數去重」 | 新增以紀錄識別碼為主鍵略過重送的做法 | FR-031 |
| MOD | `techstack.md` ＞ 測試「假 YouTube 頁面」 | 切換播放的操作由只有點擊改為點擊與按空白鍵 | NFR-011 |
| MOD | `techstack.md` ＞ 測試「插件測試版」 | 替換的假模組由翻譯器、時鐘、服務網址，改為另加麥克風與語音辨識 | NFR-011 |
| MOD | `techstack.md` ＞ 套件安裝清單 `apps/extension` 的 dependencies | 加入 `to-words@^7.7.4`，其餘套件不變 | FR-020 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `contracts/paths/跟讀句數/api_shadowing_records.yaml` | 整份檔案，1 個操作：POST /api/shadowing/records（submitShadowingRecords），服務 UI-04「暫存與補送」：收下一批（最多 100 筆）跟讀紀錄，以識別碼略過重送，回覆每一筆是否已收下；紀錄要保存在資料庫 | FR-030、FR-031、NFR-007 |
| ADD | `contracts/paths/跟讀句數/api_shadowing.yaml` | 整份檔案，1 個操作：GET /api/shadowing（getShadowingSummary），服務 UI-06「查看跟讀句數」「查看總跟讀句數」，網站以與 GET /api/study-time 相同的 from、to 一起取得作為同一次載入；回應的句數由跟讀紀錄即時計數，學習語言取自設定 | FR-032、FR-037 |
| ADD | `contracts/components/schemas/ShadowingRecord.yaml` | 新增一筆跟讀紀錄：`id`（UUID）、`language`（主語言子標籤）、`localDate`（當地日期），三者都要保存在資料庫 | FR-030、FR-031 |
| ADD | `contracts/components/schemas/ShadowingReceipts.yaml` | 新增一批跟讀紀錄的收件結果：每一筆的 `id` 與 `accepted`，由這次寫入與已保存的識別碼得出，不另外保存 | FR-031 |
| ADD | `contracts/components/schemas/ShadowingSummary.yaml` | 新增期間的跟讀句數：`from`、`to`、`language`（取自設定的當前學習語言）、`count`、`totalCount`（皆由跟讀紀錄即時計數，不另外保存） | FR-032、FR-037 |
| MOD | `contracts/openapi.yaml` | `tags` 新增「跟讀句數」，`paths` 新增 /api/shadowing、/api/shadowing/records，`components.schemas` 新增 ShadowingReceipts、ShadowingRecord、ShadowingSummary；`info.description` 的範圍由「設定、單字庫、查詢解釋、學習時間與詞彙量」改為加上跟讀句數 | 技術：新增的路徑與 schema 必須掛進入口檔 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `data/跟讀句數.dbml` | 整份檔案，1 張資料表 `shadowing_records`：`id`（UUID，binary(16) 主鍵，重送時以主鍵擋下）、`language`（主語言子標籤）、`local_date`（當地日期），1 個索引 `ix_shadowing_records_language_date` (language, local_date) 供依語言與期間計數與依語言計數全部紀錄；與學習時間的資料表分開 | FR-030、FR-031、FR-032、FR-037、NFR-007 |
| MOD | `data/data-model.dbml` | 交易邊界表新增「收下一批跟讀紀錄」（插入多筆 shadowing_records，整批回滾，主鍵擋下已收下的紀錄）；Project Note 的模組由四個檔改為五個、使用者資料加上跟讀句數；新增 `reuse * from './跟讀句數'` | FR-031 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 產品用途 | 補上開啟跟讀時每播完一句就停下、念完才看得到原文與翻譯 | FR-003、FR-019 |
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 補上開啟跟讀逐句念出來、對答案，並在網站看到跟讀句數 | FR-001、FR-007、FR-032 |
| MOD | `ui/PRODUCT.md` ＞ 使用情境 | 新增「跟讀時」以按鍵操作逐句跟讀；「偶爾」加上跟讀句數 | FR-005、FR-011、FR-032 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 插件功能區加上「跟讀」按鈕與停下時的提示與按鈕；新增錄音需要麥克風權限、聲音只在錄音期間傳給瀏覽器的語音辨識服務、不保存，不能錄音時改成自己核對 | FR-001、FR-016、FR-023、NFR-003 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 新增跟讀不做發音評分、不保存或回放錄音、不做跟讀句數以外的統計 | NFR-003 |
| MOD | `ui/DESIGN.md` ＞ 整體方向 | 計數器改為顯示首頁「學習時間與跟讀」卡片的總學習時數與總跟讀句數 | FR-032、FR-037 |
| MOD | `ui/DESIGN.md` ＞ 色彩 | 新增 `--color-caption-record`（對答案底色）與 `--color-caption-danger`（沒辨識到、錄音紅點）；`--color-danger` 的用途補上跟讀畫面改用這兩個字幕色；`--color-counter-bg` 的用途改為總學習時數與總跟讀句數的小窗 | FR-005、FR-018、FR-019、FR-032、FR-037、NFR-004 |
| MOD | `ui/DESIGN.md` ＞ 字體 | `--text-stat` 的用途改為計數器窗中的總學習時數、總跟讀句數與詞彙量總數 | FR-032、FR-037 |
| MOD | `ui/DESIGN.md` ＞ 間距與版面 | 斷點：首頁兩張統計卡片不論寬度都上下排；新增 600px 以下兩個總數上下排、期間區欄名排到上方；播放器 640px 以下跟讀框與錄音指示改用窄版排法 | FR-018、FR-032、FR-038 |
| MOD | `ui/DESIGN.md` ＞ 圓角 | `--radius-pill` 的用途改為插件開關、插件按鈕組、錄音指示與分段按鈕選中的圈線 | FR-032、FR-034 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件開關」 | 右邊由只有插件設定按鈕改為依序是「跟讀」與設定按鈕，三個包在同一組，「跟讀」改見新元件「跟讀開關」；插件開關放在按鈕組內，高度由 34px 改為 28px | FR-001、FR-034 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件設定按鈕」 | 放在按鈕組最右邊，由 34px 見方改為 28px 見方 | FR-034 |
| ADD | `ui/DESIGN.md` ＞ 元件「跟讀開關」 | 新增 28px 圓形圖示鈕，Lucide `speech`（說話的人），不顯示字樣；關閉、開啟、焦點與不能按（虛線邊框、不透明度 0.5）四種狀態 | FR-001、FR-002、FR-034、NFR-002 |
| ADD | `ui/DESIGN.md` ＞ 元件「插件說明文字」 | 新增按鈕組的 tooltip：字幕底、字幕原文色、`--text-panel-label`、最寬 300px，在按鈕上方 8px，控制列備援時改在下方 | FR-034 |
| ADD | `ui/DESIGN.md` ＞ 元件「插件按鈕組」 | 新增包住三個按鈕的外框：高 34px、1px 字幕翻譯色邊框、膠囊圓角，內部按鈕高 28px、外觀不必相同 | FR-034 |
| ADD | `ui/DESIGN.md` ＞ 元件「跟讀的提示與按鈕列」 | 新增停下時取代字幕的提示與帶按鍵標示的按鈕列，「對答案」為字幕錄音紅底的主要按鈕，不能按時虛線邊框；按鈕名稱為「{按鍵} {標籤}」並加 `aria-keyshortcuts`；播放器 640px 以下左右各留 8px、上緣留 40px、框內捲動 | FR-005、FR-024、FR-038、NFR-002 |
| ADD | `ui/DESIGN.md` ＞ 元件「錄音指示」 | 新增影片右下角的字幕紅圓點與已錄時間；播放器 640px 以下改到右上角，距上緣與右緣各 8px | FR-018、NFR-004 |
| ADD | `ui/DESIGN.md` ＞ 元件「跟讀結果」 | 新增對答案後的原文、翻譯、聽到的內容，沒辨識到的字以字幕紅加底線 | FR-007、FR-019、NFR-004 |
| MOD | `ui/DESIGN.md` ＞ 元件「按鈕」 | 危險按鈕的規則補上跟讀的「對答案」是唯一紅底的主要操作 | FR-005 |
| MOD | `ui/DESIGN.md` ＞ 元件「分段按鈕」 | 由相連的次要按鈕改為以「／」分隔的文字按鈕，選中時加石墨色的膠囊圈線，高 `--control-height` | FR-032 |
| MOD | `ui/DESIGN.md` ＞ 元件「圖示按鈕」 | 上一個與下一個期間改為無邊框的 chevron 圖示鈕，滑鼠移入時出現邊框，停用時不透明度 0.35 | FR-032 |
| MOD | `ui/DESIGN.md` ＞ 元件「統計卡片」 | 兩張卡片不論寬度都上下排；學習時間卡片改名「學習時間與跟讀」，上半部左右兩區以計數器顯示總學習時數與總跟讀句數，下半部是「期間／日期／這段期間」三行手寫欄，這段期間列出學習時間與跟讀句數；詞彙量改為一行三項 | FR-032、FR-037 |
| MOD | `ui/DESIGN.md` ＞ 元件「計數器」 | 由這段期間的學習時間改為總學習時數（時、分兩個小窗）與總跟讀句數 | FR-032、FR-037 |
| MOD | `ui/DESIGN.md` ＞ 要做與不要做 | 錄音紅的用途由錯誤與刪除擴大為也用於跟讀的對答案與錄音中，沒辨識到一律加底線；計數器只顯示總數 | FR-005、FR-018、FR-037、NFR-004 |
| MOD | `ui/tokens.css`、`ui/tokens.json` | 新增 `--color-caption-record`、`--color-caption-danger`，`color-danger` 的說明同 DESIGN.md；tokens.json 中 `color-counter-bg`、`text-stat`、`radius-pill` 的說明同 DESIGN.md | FR-005、FR-019、FR-032、FR-037 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `features/用語表.md` ＞ 端點 | 只改說明：frontend 的測試替身加上麥克風與語音辨識；database 的可用起點加上「已有一筆跟讀紀錄」 | FR-019、FR-031 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：新增模組「跟讀」「跟讀句數」；「字幕」的範圍加上按鈕組中的「跟讀」，「學習時間」改為「學習時間與跟讀」卡片的學習時間部分，「設定」加上跟讀依學習語言、字幕與音軌判定 | FR-001、FR-002、FR-032、FR-034、FR-037 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：新增 15 列（跟讀的開關、不能按、沒辨識到、播報與按鈕名稱、播放廣告、服務收到的內容、鍵盤操作、跟讀句數的回應欄位、跟讀當天、跟讀紀錄的主鍵衝突、阿拉伯文） | FR-001、FR-015、FR-019、FR-023、FR-030、FR-031、FR-032、FR-037、NFR-002、NFR-003、NFR-004 |
| MOD | `features/用語表.md` ＞ 參數合法值 `{語言}` | 只改說明：新增「阿拉伯文」 | FR-023 |
| MOD | `features/用語表.md` ＞ 同名 Rule | 只改說明：新增 3 條（期間內的總和、不能隨期間改變、只計入當前學習語言） | FR-032、FR-037 |
| ADD | `features/backend/跟讀句數.feature` | 整份 feature，6 條 Rule、10 個 Example | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/database/跟讀句數.feature` | 整份 feature，1 條 Rule、1 個 Example | FR-031 |
| ADD | `features/frontend/跟讀.feature` | 整份 feature，45 條 Rule、60 個 Example | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-024、FR-036、FR-038、NFR-002、AC-16、AC-17、AC-20 |
| ADD | `features/frontend/合併下一句.feature` | 整份 feature，10 條 Rule、22 個 Example | FR-006、FR-024、FR-025、FR-026、FR-027 |
| ADD | `features/frontend/跟讀錄音.feature` | 整份 feature，33 條 Rule、42 個 Example | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-038、NFR-003、NFR-004、NFR-006、AC-19 |
| ADD | `features/frontend/跟讀句數.feature` | 整份 feature，11 條 Rule、12 個 Example | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/backend/設定.feature` ＞ Rule「尚未選擇學習語言時，跟讀句數必須回覆沒有當前學習語言」 | 新增一條 Rule，1 個 Example | FR-037 |
| ADD | `features/frontend/設定.feature` ＞ Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」 | 新增一條 Rule，3 個 Example | FR-019、FR-036 |
| ADD | `features/frontend/設定.feature` ＞ Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」 | 新增一條 Rule，1 個 Example | FR-019、FR-036 |
| ADD | `features/frontend/設定.feature` ＞ Rule「音軌或字幕不是當前學習語言時，跟讀不能開啟」 | 新增一條 Rule，3 個 Example | FR-002、AC-15 |
| ADD | `features/frontend/設定.feature` ＞ Rule「跟讀不能使用時，必須說明不成立的條件」 | 新增一條 Rule，2 個 Example | FR-002 |
| ADD | `features/frontend/設定.feature` ＞ Rule「音軌與字幕都是當前學習語言時，跟讀必須可以開啟」 | 新增一條 Rule，1 個 Example | FR-002 |
| ADD | `features/frontend/設定.feature` ＞ Rule「同時有好幾個條件不成立時，「跟讀」只能說明條件順序中最前面的一個」 | 新增一條 Rule，1 個 Example | AC-15 |
| MOD | `features/backend/整體品質要求.feature` ＞ Rule「其他裝置不能存取 LinguaFlow 服務」 | Outline 新增一列「跟讀句數」 | 技術：跟讀句數的 API 是新增的入口，也要符合 20261125-220826/NFR-010 只能從這台電腦使用 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「插件開關、跟讀與設定按鈕必須依序顯示在播放器控制列右側的同一組」 | 改名：原為「插件開關與設定按鈕必須依序顯示在播放器控制列右側」；中間加上「跟讀」，三個按鈕必須是同一組 | FR-034 |
| MOD | `features/frontend/網站導覽.feature` ＞ Rule「首頁的總學習時數與總跟讀句數必須顯示在計數器窗裡」 | 改名：原為「首頁的學習時間必須顯示在計數器窗裡」；計數器窗由這段期間的學習時間改為兩個總數 | FR-032、NFR-009 |
| MOD | `features/backend/加入單字庫.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/backend/查詢解釋.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/frontend/加入單字庫.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/frontend/查詢解釋.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/frontend/滑鼠暫停.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/frontend/雙語字幕.feature` ＞ 起點「觀看英文影片」的預設值註解 | 只改說明：加上麥克風、跟讀與影片原音的預設值，步驟與結果不變 | FR-001、FR-002、FR-016 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：清空資料時一併清空 `shadowing_records` | FR-031 |
| MOD | `features/backend/dsl.md` ＞ 句型「查看前一個期間」 | 改測試寫法：學習時間與跟讀句數各自保存起訖，往前移動最近一次查看的那一種並重新呼叫對應的 API；學習時間的行為不變 | FR-032 |
| MOD | `features/backend/dsl.md` ＞ 句型「從其他裝置連線讀取 {資料}」 | 改測試寫法：資料的合法值加上「跟讀句數」，對應 `GET /api/shadowing` | 技術：跟讀句數的 API 是新增的入口，也要符合 20261125-220826/NFR-010 只能從這台電腦使用 |
| ADD | `features/backend/dsl.md` ＞ 句型「插件送出下列跟讀紀錄：」 | 新增 Given 句型，Step 檔 `modules/跟讀句數/紀錄.java` | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/backend/dsl.md` ＞ 句型「查看 {統計期間} 的跟讀句數」 | 新增 When 句型，Step 檔 `modules/跟讀句數/統計.java` | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/backend/dsl.md` ＞ 句型「插件重送跟讀紀錄 {紀錄}」 | 新增 When 句型，Step 檔 `modules/跟讀句數/紀錄.java` | FR-031 |
| ADD | `features/backend/dsl.md` ＞ 句型「{統計期間} 的跟讀句數為 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.java` | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/backend/dsl.md` ＞ 句型「總跟讀句數為 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.java` | FR-028、FR-029、FR-030、FR-032、FR-037、AC-18 |
| ADD | `features/backend/dsl.md` ＞ 句型「跟讀句數回覆尚未選擇學習語言」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.java` | FR-037 |
| ADD | `features/backend/dsl.md` ＞ 句型「系統回覆已收下跟讀紀錄 {紀錄}，且只計入一次」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/紀錄.java` | FR-031 |
| MOD | `features/database/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：前置狀態的合法值加上「已有一筆跟讀紀錄」，清空資料時一併清空 `shadowing_records` | FR-031 |
| MOD | `features/database/dsl.md` ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」 | 改測試寫法：原因的合法值加上「這筆跟讀紀錄已存在」，判定為 `shadowing_records` 的主鍵衝突 | FR-031 |
| ADD | `features/database/dsl.md` ＞ 句型「再寫入跟讀紀錄 {紀錄}」 | 新增 When 句型，Step 檔 `modules/跟讀句數/跟讀紀錄資料表.java` | FR-031 |
| MOD | `features/frontend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：一併清空 `shadowing_records`，重設假麥克風與假語音辨識 | FR-016、FR-019、FR-031 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}」 | 只改說明：影片的合法值加上 Harbor Walk、Music Break、Dog Park、Quiet Morning、Kyoto Walk、Cairo Morning，並寫出句長與間隔 | FR-003、FR-020、FR-023、FR-036 |
| MOD | `features/frontend/dsl.md` ＞ 句型「滑鼠移到單字 {文字} 上」 | 改測試寫法：沒有插件字幕而跟讀結果顯示時，改移到結果中的單字 | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 句型「等待 {秒數} 秒」 | 改測試寫法：正在錄音時只推進插件時鐘，不實際等待 | FR-022 |
| MOD | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間與詞彙量都顯示 {提示} 與前往設定的操作」 | 改測試寫法：不存在的元素加上跟讀句數與總跟讀句數，並再讀 `GET /api/shadowing` 的 `language` 為 null | FR-037 |
| MOD | `features/frontend/dsl.md` ＞ 句型「網站的標題、標籤、按鈕與數字以打字機字顯示，內文以黑體顯示」 | 改測試寫法：計數器的定位由 `web-time-counter` 改為總學習時數與總跟讀句數的計數器窗 | FR-032、NFR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「語音辨識服務連線中斷」 | 新增 Given 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-019、FR-023、FR-028、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「拔掉麥克風」 | 新增 Given 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-019、FR-023、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「下一次念的內容會辨識為 {文字}」 | 新增 Given 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-038、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「只用鍵盤按下控制列的 {功能}」 | 新增 When 句型，Step 檔 `modules/跟讀/開關.ts` | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「只用鍵盤按下跟讀的按鈕 {按鈕}」 | 新增 When 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「打開跟讀」 | 新增 When 句型，Step 檔 `modules/跟讀/開關.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-027、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、NFR-002、NFR-003、NFR-004、NFR-006、AC-16、AC-17、AC-18、AC-19、AC-20 |
| ADD | `features/frontend/dsl.md` ＞ 句型「關閉跟讀」 | 新增 When 句型，Step 檔 `modules/跟讀/開關.ts` | FR-001、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-013、FR-014、FR-017、FR-024、FR-028、FR-030、FR-031、FR-032、FR-037、FR-038 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放到句子 {句子} 的中間」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-012、FR-013、FR-014、FR-015、FR-024、FR-036、FR-038、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播完句子 {句子}」 | 新增 When 句型，Step 檔 `modules/跟讀/逐句停下.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-027、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、NFR-002、NFR-003、NFR-004、NFR-006、AC-16、AC-17、AC-18、AC-19、AC-20 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下按鍵 {按鍵}」 | 新增 When 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-024、FR-025、FR-026、FR-038、NFR-004、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下跟讀的按鈕 {按鈕}」 | 新增 When 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-027、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、NFR-002、NFR-003、NFR-004、NFR-006、AC-16、AC-17、AC-18、AC-19、AC-20 |
| ADD | `features/frontend/dsl.md` ＞ 句型「依序按下跟讀的按鈕 {按鈕列表}」 | 新增 When 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、FR-038、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把進度條拖到句子 {句子} 的開頭」 | 新增 When 句型，Step 檔 `shared/影片.ts` | AC-18 |
| ADD | `features/frontend/dsl.md` ＞ 句型「把影片的音軌切換為 {語言}」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-002、AC-15 |
| ADD | `features/frontend/dsl.md` ＞ 句型「滑鼠移開跟讀結果」 | 新增 When 句型，Step 檔 `modules/跟讀/結果.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-012、FR-013、FR-014、FR-015、FR-024、FR-038 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在 YouTube 的搜尋框輸入 {文字}」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放廣告 {秒數} 秒」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「廣告結束」 | 新增 When 句型，Step 檔 `shared/影片.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在瀏覽器允許使用麥克風」 | 新增 When 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-006、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、NFR-003、NFR-004、NFR-006、AC-18、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在瀏覽器拒絕使用麥克風」 | 新增 When 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-019、FR-023、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「念出 {內容}」 | 新增 When 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-006、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、NFR-003、NFR-004、NFR-006、AC-18、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「語音辨識服務恢復連線」 | 新增 When 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-019、FR-023、NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關、跟讀與設定按鈕，且是同一組」 | 新增 Then 句型，Step 檔 `modules/字幕/插件設定.ts` | FR-034 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的總學習時數與總跟讀句數顯示在計數器窗裡」 | 新增 Then 句型，Step 檔 `modules/網站導覽/外觀.ts` | FR-032、NFR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{功能} 為 {狀態} 且可以按」 | 新增 Then 句型，Step 檔 `modules/跟讀/開關.ts` | FR-002、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{功能} 為 {狀態} 且不能按」 | 新增 Then 句型，Step 檔 `modules/跟讀/開關.ts` | FR-002、AC-15 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{功能} 為 {狀態} 且可以關閉」 | 新增 Then 句型，Step 檔 `modules/跟讀/開關.ts` | FR-001、FR-002、FR-011、FR-012、FR-013、FR-015、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{功能} 說明不能使用的原因是 {原因}」 | 新增 Then 句型，Step 檔 `modules/跟讀/開關.ts` | FR-002、AC-15 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面說明跟讀暫停作用的原因是 {原因}」 | 新增 Then 句型，Step 檔 `modules/跟讀/開關.ts` | FR-002、FR-012、FR-013、FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片從句子 {句子} 的開頭播放」 | 新增 Then 句型，Step 檔 `modules/跟讀/逐句停下.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-012、FR-013、FR-014、FR-015、FR-024、FR-025、FR-026、FR-027、FR-038、NFR-002、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片因跟讀停在句子 {句子}」 | 新增 Then 句型，Step 檔 `modules/跟讀/逐句停下.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-013、FR-014、FR-015、FR-019、FR-024、FR-025、FR-026、FR-027、FR-036、FR-038、AC-16、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「字幕的位置顯示提示 {提示}」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-012、FR-013、FR-014、FR-015、FR-024、FR-038、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀的按鈕由左到右如下：」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-011、FR-014、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-026、FR-036、FR-038、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀的按鈕 {按鈕列表} 以虛線框與半透明表示不能按」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「螢幕閱讀器讀出的跟讀按鈕如下：」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面沒有顯示原文與翻譯」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-024、FR-025、FR-026、FR-038、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面沒有顯示跟讀的提示、按鈕與結果」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-011、FR-012、FR-013、FR-014、FR-015、FR-024、FR-038、AC-17 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀結果顯示下列內容：」 | 新增 Then 句型，Step 檔 `modules/跟讀/結果.ts` | FR-001、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-014、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-023、FR-024、FR-025、FR-026、FR-027、FR-036、FR-038、NFR-002、NFR-004、NFR-006、AC-16、AC-19、AC-20 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀結果只顯示原文 {句子}」 | 新增 Then 句型，Step 檔 `modules/跟讀/結果.ts` | FR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀結果把 {文字} 以底線標為 {標示}」 | 新增 Then 句型，Step 檔 `modules/跟讀/結果.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-024、FR-025、FR-026、FR-036、FR-038、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀結果沒有標示沒辨識到的字」 | 新增 Then 句型，Step 檔 `modules/跟讀/結果.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-023、FR-038、NFR-004、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「跟讀結果顯示它聽到的內容 {內容}」 | 新增 Then 句型，Step 檔 `modules/跟讀/結果.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-036、FR-038、NFR-004、NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「瀏覽器要求麥克風權限」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-038、NFR-002、NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片畫面的右下角顯示紅點與錄音時間 {時間}」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-038、NFR-004、NFR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面沒有顯示紅點與錄音時間」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-038、NFR-004、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「LinguaFlow 服務收到的內容沒有錄音與辨識到的文字，跟讀紀錄只有 {筆數} 筆」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | NFR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面說明改成自己核對的原因是 {原因}」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-016、FR-019、FR-023、NFR-006、AC-19 |
| ADD | `features/frontend/dsl.md` ＞ 句型「畫面顯示 {提示}」 | 新增 Then 句型，Step 檔 `modules/跟讀/錄音.ts` | FR-017、FR-018、FR-019、FR-022、FR-038 |
| ADD | `features/frontend/dsl.md` ＞ 句型「螢幕閱讀器播報 {播報}」 | 新增 Then 句型，Step 檔 `modules/跟讀/提示與按鈕.ts` | NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的 {統計期間} 顯示今天的跟讀句數 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.ts` | FR-028、FR-029、FR-030、FR-031、FR-032、FR-037、AC-18 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的 {統計期間} 顯示本週的跟讀句數 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.ts` | FR-028、FR-030、FR-032、FR-037 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的跟讀句數為 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.ts` | FR-028、FR-030、FR-032、FR-037 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的總跟讀句數為 {句數}」 | 新增 Then 句型，Step 檔 `modules/跟讀句數/統計.ts` | FR-028、FR-030、FR-032、FR-037 |
| DEL | `features/frontend/dsl.md` ＞ 句型「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關與設定按鈕」 | 刪除，由「播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關、跟讀與設定按鈕，且是同一組」取代 | FR-034 |
| DEL | `features/frontend/dsl.md` ＞ 句型「首頁的學習時間顯示在計數器窗裡」 | 刪除，由「首頁的總學習時數與總跟讀句數顯示在計數器窗裡」取代 | FR-032、NFR-009 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 只改說明：插件測試版加上麥克風與語音辨識的替換 | FR-019、NFR-011 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 只改說明：每個 worker 各用一套後端、資料庫、假 Claude API 與服務轉送器 | 技術：前端端點測試改成多個 worker |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `domain/ood-linguaflow.puml` | 新增跟讀與跟讀句數的 23 個類別、介面與列舉（含語音辨識的 Adapter：`SpeechRecognizer`／`WebSpeechRecognizer`／`SpeechRecognition`，與麥克風的 Adapter：`Microphone`／`BrowserMicrophone`／`MediaDevices`），既有的 `BilingualSubtitle`、`Playback`、`SubtitleScreen`、`DisplaySentence`、`StatisticsPeriod`、`PluginUi`、`Website`、`LinguaFlowService` 加上跟讀用的操作；按「下一句」由跳到下一句開頭改為從停下處接著播放、經過沒有對白的字幕不停下；重播、下一句、合併下一句、直接播放與拖動進度條開始播放時藏住跟讀的提示、按鈕與結果 | FR-001、FR-002、FR-003、FR-004、FR-006、FR-007、FR-009、FR-011、FR-012、FR-013、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-022、FR-023、FR-024、FR-025、FR-026、FR-027、FR-028、FR-029、FR-030、FR-031、FR-032、FR-036、FR-037、FR-038、AC-17 |
| MOD | `domain/ood-linguaflow.puml` | 移除 8 條沒有行為需要、或與契約和技術研究不一致的依賴線（`LinguaFlowService` 對 `Settings` 與 `VocabularyBook`、`Website` 對 `VocabularyBook`、`ShadowingHistory` 對 `ShadowingRecord`、`AnswerComparison` 對 `Word` 與 `ShadowingSentence`、`VocabularyMarker` 對 `JapaneseTokenizer`、`DisplaySentence` 對 `CaptionSegment`），`AnswerComparison.unrecognizedWords` 改成收各條原文、回傳位置 | 技術：主圖與契約、技術研究對齊 |
| MOD | `domain/ood-linguaflow.puml` | `AiService`、`MachineTranslator`、`JapaneseTokenizer` 由 Strategy 改為 Adapter，新增被轉接的第三方類別 `AnthropicClient`、`Translator`、`Kuromoji` 與各一條線；`Dictionary` 由 Strategy 改為不套模式，只留介面；既有的類別、操作與線不變 | 技術：外部服務原本標成 Strategy，但換一家後使用者感覺不出不同，應為 Adapter |
| MOD | `domain/ood-linguaflow-architecture.json` | 新增模組 L0R 跟讀、L0C 跟讀句數、P6 語音辨識插件、A4 麥克風；L0S 加入 `ShadowingStatus`、L0P 加入 `TranslationStatus`、A1 加入 `ShadowingButton`；5 個第三方類別各放進轉接它的模組 | FR-001、FR-016、FR-019、FR-031 |
| ADD | `domain/模組/L0-核心概念/跟讀.mmd` | 整張模組圖，13 個類別 | FR-002、FR-003、FR-004、FR-006、FR-007、FR-009、FR-014、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、FR-022、FR-023、FR-024、FR-025、FR-026、FR-027、FR-028、FR-029、FR-038 |
| ADD | `domain/模組/L0-核心概念/跟讀句數.mmd` | 整張模組圖，5 個類別 | FR-029、FR-030、FR-031、FR-032、FR-037 |
| ADD | `domain/模組/L1-插件/語音辨識插件.mmd` | 整張模組圖，2 個類別 `WebSpeechRecognizer`、`SpeechRecognition` | FR-019、FR-023 |
| ADD | `domain/模組/L3-應用/麥克風.mmd` | 整張模組圖，2 個類別 `BrowserMicrophone`、`MediaDevices` | FR-016、FR-017 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 新增介面 `ShadowingStatus` | FR-001 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 新增列舉 `TranslationStatus`，`BilingualSubtitle`、`Playback`、`SubtitleScreen`、`DisplaySentence` 新增跟讀用的操作，加上對 `ShadowingStatus` 的依賴 | FR-003、FR-004、FR-007、FR-009、FR-012、FR-036 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 移除 `VocabularyMarker` 對 `JapaneseTokenizer`、`DisplaySentence` 對 `CaptionSegment` 的依賴 | 技術：主圖與契約、技術研究對齊 |
| MOD | `domain/模組/L0-核心概念/單字庫.mmd` | 新增對 `ShadowingStatus` 的依賴（跟讀開啟時不能加入單字、不依單字庫標色） | FR-013 |
| MOD | `domain/模組/L0-核心概念/解釋檢視.mmd` | 新增對 `ShadowingStatus` 的依賴（跟讀開啟時不能開啟解釋面板） | FR-013 |
| MOD | `domain/模組/L0-核心概念/學習時間.mmd` | `StatisticsPeriod` 新增操作 `contains` | FR-032、FR-037 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 新增類別 `ShadowingButton`，`PluginUi` 新增跟讀的按鍵、按鈕與提示操作 | FR-001、FR-005、FR-011、FR-018、FR-023、FR-024、FR-038 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | `Website` 新增 `showShadowingCount`、`showTotalShadowingCount` | FR-032、FR-037 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 移除對 `VocabularyBook` 的依賴 | 技術：主圖與契約、技術研究對齊 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | `LinguaFlowService` 新增 `saveShadowing` | FR-031 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | 移除對 `Settings`、`VocabularyBook` 的依賴 | 技術：主圖與契約、技術研究對齊 |
| MOD | `domain/模組/L1-插件/AI 解釋插件.mmd` | 新增第三方類別 `AnthropicClient` 與 `ClaudeAiService` 對它的線；移除 20261218-234241-usage-feedback 的新增標色 | 技術：外部服務原本標成 Strategy，但換一家後使用者感覺不出不同，應為 Adapter |
| MOD | `domain/模組/L1-插件/機器翻譯插件.mmd` | 新增第三方類別 `Translator` 與 `ChromeTranslator` 對它的線 | 技術：外部服務原本標成 Strategy，但換一家後使用者感覺不出不同，應為 Adapter |
| MOD | `domain/模組/L1-插件/日文斷詞插件.mmd` | 新增第三方類別 `Kuromoji` 與 `KuromojiTokenizer` 對它的線 | 技術：外部服務原本標成 Strategy，但換一家後使用者感覺不出不同，應為 Adapter |
| MOD | `domain/模組/總覽.mmd` | 新增 4 個模組與它們之間的依賴，加上語音辨識插件使用麥克風的虛線 | FR-001、FR-031 |
| MOD | `domain/模組/L0-核心概念/查詢解釋.mmd`、`domain/模組/L1-插件/辭典插件.mmd` | 移除 20261218-234241-usage-feedback 的新增標色，內容不變 | 技術：發布時模組圖只標本 plan 新增的類別與成員 |
