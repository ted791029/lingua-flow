# Truth 異動紀錄：20261225-153802-multilingual-ui

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `techstack.md` ＞ 前端共用「介面文字的格式與套用」 | 新增套件 `intl-messageformat` ^13.0.0 | FR-003 |
| ADD | `techstack.md` ＞ 前端共用「介面文字的補字」 | 新增依序逐段尋找並以實際語言套用的做法 | FR-004 |
| ADD | `techstack.md` ＞ 前端共用「內建翻譯與備用文字」 | 新增前後端共用一份翻譯 JSON 的做法 | FR-002、FR-012、NFR-010 |
| ADD | `techstack.md` ＞ 前端共用「語言名稱」 | 新增以 `Intl.DisplayNames` 產生並修正少數名稱的做法 | FR-003、FR-008 |
| ADD | `techstack.md` ＞ 前端共用「日期與星期的顯示」 | 新增瀏覽器內建的 `Intl.DateTimeFormat` | FR-003 |
| ADD | `techstack.md` ＞ 前端共用「中日韓文字的字型」 | 新增依語言標示選用電腦內建字型的做法 | NFR-007 |
| ADD | `techstack.md` ＞ 前端共用「服務錯誤的說明」 | 新增以錯誤代碼選出介面文字的做法 | FR-003、NFR-006 |
| ADD | `techstack.md` ＞ 插件「介面文字的同步」 | 新增與設定一起取得、整批保存的做法 | FR-010、FR-011、NFR-004 |
| ADD | `techstack.md` ＞ 網站「介面文字的載入與切換」 | 新增取得後才繪製、整批換上的做法 | FR-006、FR-009、NFR-004 |
| ADD | `techstack.md` ＞ 後端「翻譯檔的文字檢查」 | 新增套件 `com.ibm.icu:icu4j` 79.1 | FR-016 |
| ADD | `techstack.md` ＞ 後端「介面翻譯匯入」 | 新增檢查後以一筆交易整份取代的一次性命令 | FR-013、FR-015、NFR-002 |
| ADD | `techstack.md` ＞ 後端「內建翻譯的更新」 | 新增啟動時比對版本識別的做法 | FR-019 |
| ADD | `techstack.md` ＞ 後端「介面文字的取得」 | 新增依母語分層回覆介面文字的做法 | FR-001、FR-004 |
| MOD | `techstack.md` ＞ 部署「後端與網站的 image」 | 執行階段加上寫下版本識別 | FR-019 |
| MOD | `techstack.md` ＞ 套件安裝清單 `apps/backend` 的 compile | 加入 `com.ibm.icu:icu4j@79.1`，其餘套件不變 | FR-016 |
| MOD | `techstack.md` ＞ 套件安裝清單 `packages/core` 的 dependencies | 由沒有套件改為 `intl-messageformat@^13.0.0` | FR-003 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `contracts/paths/介面文字/api_interface-texts.yaml` | 整份檔案，1 個操作：GET /api/interface-texts（getInterfaceTexts），服務 UI-01「取得」、UI-05「第一次載入與重新整理」「換介面語言」與 UI-06「儲存母語」：沒有參數，依保存的母語一次回覆介面語言與全部介面文字；母語取自設定，文字取自資料庫的介面翻譯，每次取得都讀目前的內容。介面翻譯由沒有 HTTP 操作的 API-02（匯入指令與啟動時更新內建翻譯）整份取代，另要在資料庫保存內建翻譯上次匯入的版本識別 | FR-001、FR-004、FR-014、FR-015、FR-019 |
| ADD | `contracts/components/schemas/InterfaceTexts.yaml` | 新增取得的介面文字：`interfaceLanguage`（由母語與有沒有介面翻譯即時決定，不另外保存）與 `layers`（1～3 層，依序為介面語言、補上的英文、補上的繁體中文，沒有文字的層不列出） | FR-001、FR-004 |
| ADD | `contracts/components/schemas/InterfaceTextLayer.yaml` | 新增一層介面文字：`language`（這一層實際的語言）與 `texts`（代號對 ICU 字串，只含前面各層都沒有的代號）；代號、語言與內容保存在資料庫，分層由服務即時計算 | FR-004 |
| MOD | `contracts/openapi.yaml` | `tags` 新增「介面文字」，`paths` 新增 /api/interface-texts，`components.schemas` 新增 InterfaceTextLayer、InterfaceTexts；`info.description` 的範圍由「設定、單字庫、查詢解釋、學習時間、詞彙量與跟讀句數」改為加上介面文字 | 技術：新增的路徑與 schema 必須掛進入口檔 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `data/介面文字.dbml` | 整份檔案，2 張資料表：`interface_texts` 保存每種語言的每段文字，主鍵 (language, code) 讓同一種語言的同一個代號最多一列，也供依語言讀取與整份取代，缺少的文字沒有列，內容不能空白；`builtin_translation_release` 只有一列，保存內建翻譯上次匯入的版本識別，從未匯入時為空 | FR-001、FR-002、FR-004、FR-013、FR-014、FR-015、FR-019、NFR-002 |
| MOD | `data/data-model.dbml` | 交易邊界表新增「匯入一種語言的介面翻譯」（只取代該語言）、「更新內建翻譯」（5 種語言與版本識別同一筆交易）與「取得介面文字」（母語與各層文字讀到同一個時間點的內容）；Project Note 的模組由五個檔改為六個，schema linguaflow 加上介面翻譯；新增 `reuse * from './介面文字'` | FR-001、FR-004、FR-015、FR-019、NFR-002 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 補上以母語看懂介面與自己補上一種介面語言 | FR-001、FR-010、FR-013 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 介面文字由一律繁體中文改為跟著母語、附 5 種語言並可匯入；新增不隨介面語言改變的內容；專有用語註明是繁體中文介面的說法 | FR-001、FR-002、FR-005、FR-013、NFR-006 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 註明能匯入的只有辭典與介面翻譯檔；新增不能分開選介面語言、不能在網站編輯翻譯、不支援由右往左的介面 | FR-013、FR-020 |
| MOD | `ui/DESIGN.md` ＞ 字體 | 新增簡體中文、日文、韓文內容換用的中日韓字型與標示語言的位置；既有 token 的值不變 | NFR-007 |
| MOD | `ui/DESIGN.md` ＞ 間距與版面 | 新增文字放不下時換行、元件長高、不截斷的規則 | NFR-005 |
| MOD | `ui/DESIGN.md` ＞ 元件「插件設定按鈕」 | 無障礙名稱由固定的繁體中文改為依介面文件 | FR-003 |
| MOD | `ui/DESIGN.md` ＞ 元件「網站導覽」 | 無障礙名稱由固定的繁體中文改為依介面文件 | FR-003 |
| MOD | `ui/DESIGN.md` ＞ 要做與不要做 | 新增元件段落的文字是繁體中文介面的例子 | FR-003 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `features/用語表.md` ＞ 端點 | 只改說明：database 的可用起點加上「已有一段介面翻譯」 | FR-013 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：新增模組「介面語言」 | FR-001 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：新增介面文字、匯入、更新產品與資料庫約束的說法，以及希伯來文、馬來文的語言標籤；阿拉伯文的使用端點加上 backend | FR-003、FR-013、FR-019、FR-020 |
| MOD | `features/用語表.md` ＞ 參數合法值 `{語言}` | 只改說明：新增「希伯來文」「馬來文」；日文、法文、阿拉伯文加上介面語言的用途與使用端點 | FR-001、FR-016、FR-020 |
| MOD | `features/用語表.md` ＞ 共用句子 | 只改說明：新增 4 句匯入介面翻譯檔的句子 | FR-013、FR-016、FR-017 |
| MOD | `features/用語表.md` ＞ 同名 Rule | 只改說明：新增 3 條（更改母語被拒絕、匯入失敗、再次匯入） | FR-006、FR-015、NFR-002 |
| ADD | `features/frontend/網站介面語言.feature` | 整份 feature，12 條 Rule、13 個 Example | FR-001、FR-003、FR-005、FR-006、FR-007、FR-008、FR-009、NFR-003、NFR-004 |
| ADD | `features/frontend/網站介面語言.feature` ＞ Rule「重新整理網站後，畫面一出現就必須是目前的介面語言」 | 改名：原為「重新整理網站時，不能先顯示另一種語言」 | NFR-004 |
| ADD | `features/frontend/插件介面語言.feature` | 整份 feature，10 條 Rule、14 個 Example | FR-001、FR-003、FR-005、FR-010、FR-011、FR-012、NFR-001、NFR-003、NFR-005 |
| ADD | `features/frontend/匯入介面翻譯.feature` | 整份 feature，5 條 Rule、6 個 Example | FR-004、FR-014、FR-015、NFR-002 |
| ADD | `features/backend/網站介面語言.feature` | 整份 feature，5 條 Rule、6 個 Example | FR-001、FR-002、FR-006 |
| ADD | `features/backend/匯入介面翻譯.feature` | 整份 feature，13 條 Rule、18 個 Example | FR-004、FR-013、FR-015、FR-016、FR-017、FR-018、FR-019、FR-020、NFR-002 |
| ADD | `features/database/匯入介面翻譯.feature` | 整份 feature，3 條 Rule、4 個 Example | FR-004、FR-015、FR-019 |
| MOD | `features/frontend/查詢解釋.feature` ＞ Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」 | 「翻譯的標示」由固定的「機器翻譯，僅供參考」改為介面語言的文字：韓文「기계 번역(참고용)」、簡體中文「机器翻译，仅供参考」 | FR-003 |
| MOD | `features/backend/整體品質要求.feature` ＞ Rule「其他裝置不能存取 LinguaFlow 服務」 | Outline 加一列「介面文字」 | 技術：新增的介面文字操作也受既有的存取限制 |
| MOD | `features/frontend/dsl.md` ＞ 測試資料的共同說明 | 只改說明：新增每個 Example 建立起點之前先把介面翻譯還原成只有 5 種內建翻譯，與插件保留的介面文字不會留到下一個 Example；既有起點的建立方式不變 | NFR-011 |
| MOD | `features/backend/dsl.md` ＞ 參數對照 `{語言}` | 改測試寫法：新增阿拉伯文 `ar`、希伯來文 `he`、馬來文 `ms` | FR-016、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「只有介面文字無法取得」 | 新增 Given 句型，Step 檔 `modules/介面語言/介面文字取得.ts` | FR-009、NFR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「介面文字要 {秒數} 秒才回覆」 | 新增 Given 句型，Step 檔 `modules/介面語言/介面文字取得.ts` | NFR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件從未取得過介面文字」 | 新增 Given 句型，Step 檔 `modules/介面語言/介面文字取得.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重新整理網站」 | 新增 When 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-014 |
| MOD | `features/frontend/dsl.md` ＞ 句型「重新整理影片頁」 | 改測試寫法：由只重新載入頁面，改為重新整理前影片播放中時，載入後和 YouTube 相同自動從頭播放 | NFR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「點選側邊選單的 {頁面}」 | 改測試寫法：頁面由只有繁體中文的名稱，加上其他介面語言的選單文字，點之前先確認連結文字 | FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在網站把母語改為 {語言}」 | 改測試寫法：由沒有寫明選取方式改為以語言標籤選取，並保存儲存到換好介面的時間；補上日文、法文的範例 | FR-008、NFR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在網站選擇當前學習語言 {語言}」 | 改測試寫法：由沒有寫明選取方式改為以語言標籤選取 | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「匯入 {語言} 的介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/翻譯匯入.ts` | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「匯入缺少選單文字 {選單文字} 的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/翻譯匯入.ts` | FR-004、FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「匯入格式錯誤的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/翻譯匯入.ts` | FR-016、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「匯入 {段落} 少了語言名稱位置的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/翻譯匯入.ts` | FR-016、NFR-002 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件字幕的翻譯語言為 {語言}」 | 只改說明：補上範例值，斷言不變 | FR-005 |
| MOD | `features/frontend/dsl.md` ＞ 句型「畫面提示 {提示}」 | 只改說明：補上日文提示的範例，斷言不變 | FR-011 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫列出下列項目：」 | 改測試寫法：狀態由比對繁體中文文字改為比對 `data-status`，文字等於目前介面語言的翻譯 | FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「網站顯示 {頁面}」 | 改測試寫法：頁面加上其他介面語言的選單文字，分頁標題依目前的介面語言 | FR-003 |
| MOD | `features/frontend/dsl.md` ＞ 句型「設定頁顯示 {提示}」 | 只改說明：補上日文提示的範例 | FR-006 |
| MOD | `features/frontend/dsl.md` ＞ 句型「設定頁不能把當前學習語言改回沒有學習語言」 | 改測試寫法：選中的語言由以文字比對改為以語言標籤比對 | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單依序顯示 {選單文字}」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-001、FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單從第一次出現文字起就依序顯示 {選單文字}」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | NFR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「設定頁說明 {說明}」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-006、FR-007、FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「母語的選單以下列名稱顯示語言：」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-008 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫以下列文字顯示項目：」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-003、FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫的 {分頁} 分頁的筆數顯示為 {筆數文字}」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「首頁的日期顯示為 {日期}」 | 新增 Then 句型，Step 檔 `modules/介面語言/網站介面.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定顯示下列文字：」 | 新增 Then 句型，Step 檔 `modules/介面語言/插件介面.ts` | FR-001、FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件設定的文字以 {語言} 完整顯示」 | 新增 Then 句型，Step 檔 `modules/介面語言/插件介面.ts` | NFR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕在介面文字取得之前就顯示下列內容：」 | 新增 Then 句型，Step 檔 `modules/介面語言/插件介面.ts` | NFR-003 |
| MOD | `features/backend/dsl.md` ＞ 測試資料的共同說明 | 只改說明：新增每個 Example 建立起點之前先刪除內建以外語言的介面翻譯，並還原 5 種內建翻譯與版本紀錄；既有起點的建立方式不變 | NFR-011 |
| MOD | `features/backend/dsl.md` ＞ 句型「在網站把母語改為 {語言}」 | 只改說明：補上日文、法文的範例，動作不變 | FR-001 |
| MOD | `features/backend/dsl.md` ＞ 句型「從其他裝置連線讀取 {資料}」 | 改測試寫法：新增「介面文字」對應的操作 | 技術：新增的介面文字操作也受既有的存取限制 |
| ADD | `features/backend/dsl.md` ＞ 句型「取得介面文字」 | 新增 When 句型，Step 檔 `modules/介面語言/介面文字.java` | FR-001、FR-003 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入 {語言} 的介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-013 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入缺少選單文字 {選單文字} 的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-004、FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入格式錯誤的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-016、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入 {段落} 少了語言名稱位置的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-016、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入多了產品沒有使用的文字 {段落} 的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-018 |
| ADD | `features/backend/dsl.md` ＞ 句型「匯入選單文字 {選單文字} 改為 {文字} 的 {語言} 介面翻譯檔」 | 新增 When 句型，Step 檔 `modules/介面語言/匯入.java` | FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「更新產品」 | 新增 When 句型，Step 檔 `modules/介面語言/更新產品.java` | FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面語言為 {語言}」 | 新增 Then 句型，Step 檔 `modules/介面語言/介面文字.java` | FR-001、FR-003 |
| ADD | `features/backend/dsl.md` ＞ 句型「側邊選單的介面文字依序為 {選單文字}」 | 新增 Then 句型，Step 檔 `modules/介面語言/介面文字.java` | FR-001、FR-003 |
| ADD | `features/backend/dsl.md` ＞ 句型「插件設定的介面文字如下：」 | 新增 Then 句型，Step 檔 `modules/介面語言/介面文字.java` | FR-001、FR-003 |
| ADD | `features/backend/dsl.md` ＞ 句型「全部的介面文字都有 {語言} 的翻譯」 | 新增 Then 句型，Step 檔 `modules/介面語言/介面文字.java` | FR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入成功」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-013 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入成功，並列出缺少選單文字 {選單文字}」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-004、FR-017 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入成功，並列出略過的文字 {段落}」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-018 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入失敗，並說明格式錯誤的位置」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-016、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入失敗，並指出是 {段落} 這一段」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-016、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「介面翻譯匯入失敗，因為 {原因}」 | 新增 Then 句型，Step 檔 `modules/介面語言/匯入.java` | FR-016、FR-020 |
| MOD | `features/database/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：新增起點「已有一段介面翻譯」的建立方式，其他起點不變 | FR-013 |
| ADD | `features/database/dsl.md` ＞ 句型「再寫入 {語言} 的選單文字 {選單文字} 為 {翻譯}」 | 新增 When 句型，Step 檔 `modules/介面語言/介面文字資料表.java` | FR-004、FR-015 |
| ADD | `features/database/dsl.md` ＞ 句型「寫入 {語言} 的選單文字 {選單文字} 為 {翻譯}」 | 新增 When 句型，Step 檔 `modules/介面語言/介面文字資料表.java` | FR-004、FR-015 |
| ADD | `features/database/dsl.md` ＞ 句型「再寫入一筆內建翻譯的版本紀錄」 | 新增 When 句型，Step 檔 `modules/介面語言/內建翻譯版本紀錄資料表.java` | FR-019 |
| MOD | `features/database/dsl.md` ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」 | 改測試寫法：由只判定重複鍵，加上檢查約束與介面文字、版本紀錄的 3 個原因 | FR-004、FR-015、FR-019 |
| ADD | `features/database/dsl.md` ＞ 句型「{語言} 的選單文字 {選單文字} 為 {翻譯}」 | 新增 Then 句型，Step 檔 `modules/介面語言/介面文字資料表.java` | FR-004、FR-015 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceText` | 新增一段介面文字：代號、內容、所屬語言，比對變動內容並依自己的語言顯示 | FR-003、FR-016 |
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceTexts` | 新增一次取得的全部介面文字：介面語言與已補字的每段文字 | FR-001、FR-004 |
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceTextKeeper` | 新增插件與網站保留目前介面文字的規則：取得成功才整批換上，從未取得過用隨產品附上的繁體中文 | FR-006、FR-009、FR-010、FR-011、FR-012 |
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceTextSource` | 新增取得介面文字的抽象，由 `LinguaFlowService` 實作 | FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceTranslation` | 新增一種語言的介面翻譯 | FR-002、FR-004 |
| ADD | `domain/ood-linguaflow.puml` ＞ `InterfaceTranslationBook` | 新增所有語言的介面翻譯：由母語決定介面語言、補字、匯入時整份取代、更新產品時覆蓋內建語言 | FR-001、FR-004、FR-015、FR-019 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranslationFile` | 新增翻譯檔：不能匯入的原因、缺少與沒有使用的代號 | FR-016、FR-017、FR-018、FR-020 |
| ADD | `domain/ood-linguaflow.puml` ＞ `TranslationImportResult` | 新增匯入的結果 | FR-016、FR-017、FR-018 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Language` | 新增 `nameIn()`、`isRightToLeft()`、`isNativeSelectable()` | FR-008、FR-016、FR-020 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Website` | 新增 `showNativeLanguageSaved()`、`showInterfaceNotUpdated()`，使用 `InterfaceTextKeeper` 與 `Language` 的名稱 | FR-006、FR-007、FR-008、FR-009 |
| MOD | `domain/ood-linguaflow.puml` ＞ `PluginUi` | 使用 `InterfaceTextKeeper` 顯示介面文字 | FR-010 |
| MOD | `domain/ood-linguaflow.puml` ＞ `LinguaFlowService` | 實作 `InterfaceTextSource`，附註加上保存介面翻譯 | FR-011 |
| ADD | `domain/ood-linguaflow-architecture.json` ＞ 模組 `L0I` | 新增 Level 0 模組「介面文字」，包含 8 個新類別 | FR-001、FR-013 |
| ADD | `domain/模組/L0-核心概念/介面文字.mmd` | 新增模組圖，8 個類別 | FR-001、FR-013 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 加入 `Language` 的新成員 | FR-008、FR-020 |
| MOD | `domain/模組/L3-應用/插件畫面.mmd` | 加入 `PluginUi` 使用的 `InterfaceTextKeeper` | FR-010 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 加入 `Website` 的新成員與使用的 `InterfaceTextKeeper` | FR-006、FR-009 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | 加入 `LinguaFlowService` 實作的 `InterfaceTextSource` | FR-011 |
| MOD | `domain/模組/總覽.mmd` | 加入「介面文字」模組與它的依賴，附註加上匯入指令 | FR-001、FR-013 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd`、`domain/模組/L0-核心概念/解釋檢視.mmd`、`domain/模組/L1-插件/YouTube 讀取插件.mmd`、`domain/模組/L3-應用/瀏覽器的聲音輸出.mmd` | 內容不變，只更新標出本 plan 新增內容的標色 | 技術：模組圖只標出目前 plan 新增的內容 |
