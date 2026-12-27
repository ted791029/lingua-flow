# Truth 異動紀錄：20261225-153844-vocabulary-review

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `techstack.md` ＞ 複習的時刻 | 網站每次請求帶上含時差的現在時刻 | FR-008 |
| ADD | `techstack.md` ＞ 單字與片語的發音 | 以瀏覽器的語音發音，先本機、沒有才線上，並自設時限 | FR-015、FR-016、NFR-009 |
| ADD | `techstack.md` ＞ 複習的按鍵 | 按鍵監聽的排除條件，背面翻面後才放進頁面 | FR-003、FR-012 |
| ADD | `techstack.md` ＞ 到期張數的更新 | 側邊選單張數重新取得的時機 | FR-001 |
| ADD | `techstack.md` ＞ 複習的日期與時刻 | 後端以請求的時刻計算，不使用伺服器的時鐘 | FR-008 |
| ADD | `techstack.md` ＞ 複習選擇的去重 | 以識別碼辨認重試、以次數辨認別處已選過 | FR-009、NFR-002 |
| ADD | `techstack.md` ＞ 複習的下一張卡片 | 每次由後端查出第一張，不保存清單 | FR-006、FR-007 |
| ADD | `techstack.md` ＞ 當天加入個數的計算 | 單字庫項目保存加入的當地日期，加入時計算當天的個數 | FR-019 |
| ADD | `techstack.md` ＞ 複習進度的清除 | 刪除項目與改為已熟練時清除進度 | FR-013、FR-014 |
| ADD | `techstack.md` ＞ 假的發音 | 測試以假的語音物件取代瀏覽器的語音 | NFR-008 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `contracts/paths/複習/api_review.yaml` | 整份檔案，1 個操作：GET /api/review（getNextReviewCard），服務 UI-02「進入複習」「取得卡片失敗」「沒有卡片時的說明」、改成已熟練後的重新取得，以及 UI-01「切換到複習」；以 `now` 取得下一張卡片與張數，由單字庫項目、例句、複習進度與設定即時查出，不保存 | FR-001、FR-002、FR-003、FR-006、FR-007、FR-008、FR-010、FR-011、NFR-001 |
| ADD | `contracts/paths/複習/api_review_status.yaml` | 整份檔案，1 個操作：GET /api/review/status（getReviewStatus），服務 UI-01「顯示到期的張數」「更新到期的張數」；以 `now` 只取得張數，由單字庫項目、複習進度與設定即時計算 | FR-001、FR-008 |
| ADD | `contracts/paths/複習/api_review_answers.yaml` | 整份檔案，1 個操作：POST /api/review/answers（submitReviewAnswer），服務 UI-02「選擇「忘記」或「記得」」「保存失敗後重試」「卡片已在別處更改」「學習語言已在別處更改」「詢問改成已熟練」；保存複習進度，同時回傳下一張卡片；沒有計入時回應 200 而 `counted` 為 false | FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-020、NFR-001、NFR-002 |
| ADD | `contracts/components/parameters/now.yaml` | 新增查詢參數 `now`：使用者電腦的現在時刻，帶時區位移；由取得卡片與取得張數兩個操作使用，不保存 | FR-008、NFR-008 |
| ADD | `contracts/components/schemas/ReviewAnswer.yaml` | 新增一次選擇的請求：`id`（保存為最近一次選擇的識別碼）、`entryId`、`remembered`、`answerCount`（與保存的次數比對）、`answeredAt`（用來計算並保存下次複習的日子、按「忘記」的時刻與第一次複習的日子，重試時不變）、`now`（只用來決定下一張與張數，不保存） | FR-005、FR-006、FR-008、FR-009、NFR-002 |
| ADD | `contracts/components/schemas/ReviewOutcome.yaml` | 新增保存選擇的結果：`counted`、`streak`、`worthMastering` 由保存後的複習進度得出，不另外保存；另含 `status` 與 `nextCard` | FR-009、FR-010、FR-020 |
| ADD | `contracts/components/schemas/ReviewNext.yaml` | 新增取得下一張卡片的回應：`status` 與 `nextCard`（沒有時為 null），即時查出 | FR-002、FR-006、FR-007、FR-011 |
| ADD | `contracts/components/schemas/ReviewCard.yaml` | 新增一張卡片：`entry` 引用既有的 VocabularyEntryDetail（含翻譯的語言、原形與例句），`reading` 取自單字庫項目既有的平假名讀音，`answerCount` 取自保存的已選擇次數（沒有複習進度時為 0） | FR-003、FR-009 |
| ADD | `contracts/components/schemas/ReviewStatus.yaml` | 新增張數：`language` 取自設定，`dueCount`、`newCount`、`hasMemorizingEntries` 由單字庫項目與複習進度即時計算，不另外保存 | FR-001、FR-007、FR-010、FR-011 |
| MOD | `contracts/paths/單字庫/api_vocabulary.yaml` ＞ POST /api/vocabulary（addVocabularyEntry） | 201 的回應由 VocabularyEntry 改為 VocabularyAdded（多了當天加入的個數），400 的說明新增時刻的格式不合格，服務 UI-04「以「記憶中」加入」「重試加入」；200（已在單字庫）仍回應 VocabularyEntry，以狀態碼分辨；`x-inner-needs` 不變；GET 不變 | FR-008、FR-019 |
| MOD | `contracts/components/schemas/VocabularyAddRequest.yaml` | 新增必填的 `now`：送出當下使用者電腦的時刻，帶時區位移；只取當地日期，新增時保存為項目加入的日期，已在單字庫時不使用；只有 POST /api/vocabulary 引用 | FR-008、FR-019、NFR-008 |
| ADD | `contracts/components/schemas/VocabularyAdded.yaml` | 新增項目的回應：VocabularyEntry 的全部欄位加上 `addedTodayCount`；個數由單字庫項目的語言、狀態與加入的日期在同一個交易即時計算，不另外保存；以「已熟練」新增時同樣回覆。共用的 VocabularyEntry 不變，取得整份單字庫與切換狀態不受影響 | FR-019 |
| MOD | `contracts/paths/單字庫/api_vocabulary_{entryId}.yaml` | DELETE 的說明由刪除項目與例句改為另含複習進度，`x-inner-needs` 新增 `review_progress` 的 delete，服務 UI-03「刪除」；請求與回應不變 | FR-013 |
| MOD | `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml` | PUT 的說明新增改為 mastered 時一併清除複習進度，`x-inner-needs` 新增 `review_progress` 的 delete，服務 UI-02「詢問改成已熟練」「改成已熟練失敗」；請求與回應不變，插件不必跟著改 | FR-014、FR-021 |
| MOD | `contracts/openapi.yaml` | `tags` 新增「複習」，`paths` 新增 /api/review、/api/review/status、/api/review/answers，`components.parameters` 新增 now，`components.schemas` 新增 ReviewAnswer、ReviewCard、ReviewNext、ReviewOutcome、ReviewStatus、VocabularyAdded；`info.description` 的範圍加上複習 | 技術：新增的路徑、參數與 schema 必須掛進入口檔 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `data/複習.dbml` | 整份檔案，1 張資料表、1 個 Ref：`review_progress`（主鍵 `entry_id`，每個單字庫項目最多一列；`streak`、`due_date`、`forgotten_at`（UTC，已按「記得」時為空）、`first_reviewed_on`、`answer_count`、`last_answer_id`，3 個 CHECK；外鍵 `fk_review_progress_entry_id` 隨單字庫項目刪除；沒有列的就是新卡）；到期與新卡的張數、下一張卡片、最早的下次複習日期即時查出，沒有欄位 | FR-002、FR-005、FR-006、FR-007、FR-008、FR-009、FR-013、FR-014、FR-020、NFR-002、NFR-004 |
| ADD | `data/data-model.dbml` ＞ 交易邊界「保存一次複習的選擇」 | 新增一列：插入或更新 review_progress，整筆回滾；review_progress 的主鍵擋下同一項目的第二份進度 | FR-009、NFR-002 |
| MOD | `data/data-model.dbml` ＞ 交易邊界「加入單字或片語」 | 插入 vocabulary_entries 的欄位新增 `added_on`；範圍由只插入項目與例句，改為另外在同一個交易計算該語言當天加入的個數；失敗處理不變 | FR-019 |
| MOD | `data/data-model.dbml` ＞ 交易邊界「切換狀態」 | 範圍新增改為已熟練時刪除 review_progress 列；失敗處理由狀態與例句維持原內容，改為狀態、例句與複習進度都維持原內容 | FR-014 |
| MOD | `data/data-model.dbml` ＞ 交易邊界「刪除單字庫項目」 | 範圍由刪除項目與例句，改為另外刪除 review_progress；失敗處理由保留項目與例句，改為另外保留複習進度 | FR-013 |
| MOD | `data/data-model.dbml` ＞ Project Note 與模組匯入 | 模組由五個檔改為六個、使用者資料加上複習；新增 `reuse * from './複習'` | 技術：模組檔必須由入口檔匯入才會納入資料模型 |
| MOD | `data/單字庫.dbml` ＞ Table `vocabulary_entries` | 新增可為空的欄位 `added_on`（DATE，加入單字庫的當地日期，取自請求的 `now`；既有的項目為空、不補值）；當天加入的個數依語言、狀態與 `added_on` 即時計算，沒有欄位；索引 `ix_vocabulary_entries_language_status` 的 note 由「供詞彙量依語言與狀態計數」改為另外供複習取出「記憶中」的項目與加入時計算當天加入的個數，索引結構不變 | FR-002、FR-007、FR-008、FR-019 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/PRODUCT.md` ＞ 使用者 | 到網站做的事新增用翻卡複習 | FR-002 |
| MOD | `ui/PRODUCT.md` ＞ 使用者要完成的任務 | 新增用翻卡複習「記憶中」的單字與片語 | FR-002 |
| MOD | `ui/PRODUCT.md` ＞ 產品用途 | 新增依記憶曲線安排複習 | FR-005、FR-006 |
| MOD | `ui/PRODUCT.md` ＞ 使用情境 | 新增複習時的情境 | FR-010、FR-012 |
| MOD | `ui/PRODUCT.md` ＞ 功能與限制 | 網站的功能區新增複習；新增複習的範圍限制與發音的傳送限制 | FR-001、FR-002、FR-007、FR-016、FR-020、FR-022、NFR-004、NFR-009 |
| MOD | `ui/PRODUCT.md` ＞ 產品沒有的功能 | 「沒有測驗與間隔複習」改為只有翻卡複習、沒有測驗與提前複習等 | FR-002、FR-009 |
| MOD | `ui/DESIGN.md` ＞ 字體 | 頁面標題字級的用途新增複習頁標題與複習卡片的單字，值不變 | FR-003 |
| MOD | `ui/DESIGN.md` ＞ 網站導覽 | 連結由三個變四個，新增到期張數的樣式與窄視窗的換行 | FR-001、NFR-007 |
| ADD | `ui/DESIGN.md` ＞ 複習卡片 | 新增卡片、操作列、進度列與各狀態 | FR-003、FR-004、FR-010、FR-016、NFR-005 |
| ADD | `ui/DESIGN.md` ＞ 複習的詢問與結果 | 新增已熟練詢問與結果的樣式 | FR-010、FR-020 |
| MOD | `ui/DESIGN.md` ＞ 插件解釋面板 | 狀態新增「當天加入較多」：操作列上方一行鉛筆色的個數與建議 | FR-019 |
| MOD | `ui/DESIGN.md` ＞ 要做與不要做 | 寫明複習卡片只用在複習頁 | FR-003 |
| MOD | `ui/tokens.json` ＞ `--text-page-title` | 說明文字跟著 DESIGN.md 的用途更新，值不變 | FR-003 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「當天加入的個數還沒超過建議時，解釋面板不能顯示提醒」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「當天加入的個數超過建議時，解釋面板必須提醒一天建議學的個數」 | 新增一條 Rule，2 個 Example | FR-019 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「當天加入的個數超過建議時，仍必須加入成功」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「新的一天，加入的個數必須重新計算」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「以已熟練加入時，解釋面板不能顯示加入個數的提醒」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「切換狀態時，解釋面板不能顯示加入個數的提醒」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/frontend/卡片發音.feature` | 整份 feature，13 條 Rule、17 個 Example（Outline 以 1 個計） | FR-015、FR-016、NFR-003、NFR-009 |
| ADD | `features/frontend/卡片的翻譯與解釋.feature` | 整份 feature，11 條 Rule、12 個 Example（Outline 以 1 個計） | FR-017、FR-018、AC-13、AC-14 |
| ADD | `features/frontend/改成已熟練.feature` | 整份 feature，8 條 Rule、10 個 Example（Outline 以 1 個計） | FR-005、FR-010、FR-014、FR-020、FR-021 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「刪除前的確認必須說明會一併刪除複習進度」 | 新增一條 Rule，1 個 Example | FR-013 |
| MOD | `features/frontend/網站導覽.feature` ＞ Rule「側邊選單必須標示目前所在的頁」 | 新增 1 個「複習」頁的 Example，原有的 Example 不變 | FR-001 |
| MOD | `features/frontend/網站導覽.feature` ＞ Rule「點選側邊選單時必須切換到該頁」 | 新增 1 個「複習」頁的 Example，原有的 Example 不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「網站必須以母語顯示介面文字」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「儲存母語後，網站必須立即換成新的介面語言」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「更改母語被拒絕時，介面語言不能改變」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「母語沒有介面翻譯時，網站必須以英文顯示並說明原因」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「儲存母語後無法取得介面文字時，網站必須維持原本的介面語言並說明」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/網站介面語言.feature` ＞ Rule「重新整理網站後，畫面一出現就必須是目前的介面語言」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/匯入介面翻譯.feature` ＞ Rule「匯入介面翻譯後，重新整理的網站必須以那個語言顯示」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/匯入介面翻譯.feature` ＞ Rule「匯入的翻譯缺少的文字，網站必須以英文顯示」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/匯入介面翻譯.feature` ＞ Rule「再次匯入同一種語言時，必須以新的翻譯整份取代原本的翻譯」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/frontend/匯入介面翻譯.feature` ＞ Rule「匯入失敗後，原本的介面文字不能改變」 | 2 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| ADD | `features/frontend/網站導覽.feature` ＞ Rule「側邊選單必須依序提供首頁、單字庫、複習與設定」 | 新增一條 Rule，1 個 Example | FR-001 |
| ADD | `features/frontend/翻卡複習.feature` | 整份 feature，31 條 Rule、51 個 Example（Outline 以 1 個計） | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-012、FR-018、FR-020、FR-022、AC-15、NFR-001、NFR-002、NFR-007 |
| ADD | `features/frontend/複習間隔.feature` | 整份 feature，5 條 Rule、5 個 Example（Outline 以 1 個計） | FR-005、FR-006、FR-011 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「以記憶中加入後，必須回覆這種語言當天加入的個數」 | 新增一條 Rule，2 個 Example | FR-019 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「新的一天，加入的個數必須重新計算」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「以已熟練加入的內容不能算進當天加入的個數」 | 新增一條 Rule，1 個 Example | FR-019 |
| MOD | `features/backend/網站介面語言.feature` ＞ Rule「母語有介面翻譯時，介面語言必須是母語」 | 2 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/網站介面語言.feature` ＞ Rule「母語沒有介面翻譯時，介面語言必須是英文」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/網站介面語言.feature` ＞ Rule「尚未設定母語時，介面語言必須是繁體中文」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/網站介面語言.feature` ＞ Rule「更改母語被拒絕時，介面語言不能改變」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「匯入介面翻譯後，介面語言必須換成那個語言」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「介面語言缺少的文字必須以英文補上，英文也沒有時必須以繁體中文補上」 | 2 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「再次匯入同一種語言時，必須以新的翻譯整份取代原本的翻譯」 | 2 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「匯入一種語言的翻譯不能改變其他語言的翻譯」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「匯入失敗後，原本的介面文字不能改變」 | 2 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「更新產品後，內建語言必須換成新版附上的翻譯」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| MOD | `features/backend/匯入介面翻譯.feature` ＞ Rule「更新產品後，使用者匯入的其他語言不能改變」 | 1 個 Example 的側邊選單文字加上「複習」一項，其他不變 | FR-001 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「當天加入的個數必須依學習語言分開計算」 | 新增一條 Rule，1 個 Example | FR-019 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「當天加入後又刪除或改成已熟練的內容，不能算進當天加入的個數」 | 新增一條 Rule，2 個 Example | FR-019 |
| ADD | `features/backend/加入單字庫.feature` ＞ Rule「加入的時刻不合格時，不能加入單字庫」 | 新增一條 Rule，1 個 Example | FR-008 |
| ADD | `features/backend/改成已熟練.feature` | 整份 feature，5 條 Rule、6 個 Example（Outline 以 1 個計） | FR-005、FR-010、FR-014、FR-020、FR-021 |
| MOD | `features/backend/整體品質要求.feature` ＞ Rule「其他裝置不能存取 LinguaFlow 服務」 | Outline 新增一列「複習進度」，原有的列不變 | NFR-004 |
| ADD | `features/backend/管理單字庫.feature` ＞ Rule「刪除單字庫項目時，它的複習進度必須一併刪除」 | 新增一條 Rule，2 個 Example | FR-013 |
| ADD | `features/backend/翻卡複習.feature` | 整份 feature，22 條 Rule、36 個 Example（Outline 以 1 個計） | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-020、NFR-002 |
| ADD | `features/backend/複習間隔.feature` | 整份 feature，4 條 Rule、5 個 Example（Outline 以 1 個計） | FR-005、FR-006、FR-011 |
| ADD | `features/database/管理單字庫.feature` ＞ Rule「刪除單字庫項目時，它的複習進度必須一併刪除」 | 新增一條 Rule，1 個 Example | FR-013 |
| ADD | `features/database/翻卡複習.feature` | 整份 feature，2 條 Rule、2 個 Example（Outline 以 1 個計） | FR-006、FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：起點一併清空複習進度，加入單字的請求帶 `now`，時鐘設為測試時刻，並設定假的發音 | FR-007、FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 片語」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在另一個瀏覽器以 {狀態} 把 {文字} 加入單字庫」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「網站的視窗寬 {寬度} 像素」 | 只改說明：補上寬度 390 的範例，動作不變 | NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，今天到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-010、FR-011、FR-014、FR-018、FR-020、FR-021、AC-14 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，{天數} 天前到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.ts` | FR-005 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，{天數} 天後到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.ts` | FR-005、FR-006、FR-008、FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫另有下列項目：」 | 新增 Given 句型，Step 檔 `modules/單字庫/加入.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-010、FR-012、FR-017、AC-13 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦有 {語言} 的本機語音」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-012、FR-015、FR-016、NFR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦有 {語言} 的本機語音與線上語音」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦只有 {語言} 的線上語音」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-016、NFR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「電腦沒有 {語言} 的語音」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「每次發音要 {秒數} 秒才念完」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「線上語音連不上網路」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「線上語音沒有回應」 | 新增 Given 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「網站連不上 LinguaFlow 服務」 | 新增 Given 句型，Step 檔 `shared/服務連線.ts` | FR-009、FR-017、FR-021、AC-15、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在另一個瀏覽器對 {文字} 選擇 {選擇}」 | 新增 Given 句型，Step 檔 `modules/複習/進度.ts` | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在另一個瀏覽器刪除 {文字}」 | 新增 Given 句型，Step 檔 `modules/單字庫/刪除.ts` | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在另一個瀏覽器把 {文字} 改成 {狀態}」 | 新增 Given 句型，Step 檔 `modules/單字庫/加入.ts` | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「點選側邊選單的 {頁面}」 | 改測試寫法：頁面由三頁加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「依序點選側邊選單的下列頁面：」 | 改測試寫法：頁面由三頁加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「只用鍵盤選擇側邊選單的 {頁面}」 | 改測試寫法：頁面由三頁加上「複習」 | FR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「過了 {天數} 天」 | 新增 When 句型，Step 檔 `shared/時鐘.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-010、FR-011、FR-018、FR-019、FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「網站恢復連上 LinguaFlow 服務」 | 新增 When 句型，Step 檔 `shared/服務連線.ts` | FR-009、FR-017、FR-021、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「點一下 {文字} 的卡片，翻到背面」 | 新增 When 句型，Step 檔 `modules/複習/翻卡.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-012、FR-014、FR-015、FR-016、FR-017、FR-018、FR-020、FR-021、AC-13、AC-14、AC-15、NFR-001、NFR-002、NFR-007、NFR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「對 {文字} 選擇 {選擇}」 | 新增 When 句型，Step 檔 `modules/複習/翻卡.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-014、FR-015、FR-016、FR-018、FR-020、FR-021、AC-13、AC-15、NFR-001、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「選擇 {選擇}」 | 新增 When 句型，Step 檔 `modules/複習/翻卡.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-014、FR-018、FR-020、FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試保存複習結果」 | 新增 When 句型，Step 檔 `modules/複習/失敗與重試.ts` | FR-009、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試載入複習」 | 新增 When 句型，Step 檔 `modules/複習/失敗與重試.ts` | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試改成已熟練」 | 新增 When 句型，Step 檔 `modules/複習/改成已熟練.ts` | FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在複習按下 {複習功能} 的按鍵」 | 新增 When 句型，Step 檔 `modules/複習/按鍵.ts` | FR-004、FR-012、AC-14 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在複習按住 {修飾鍵} 再按下 {複習功能} 的按鍵」 | 新增 When 句型，Step 檔 `modules/複習/按鍵.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在卡片背面輸入翻譯 {翻譯} 並儲存」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在卡片背面輸入翻譯 {翻譯} 但不儲存」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-012、AC-13 |
| ADD | `features/frontend/dsl.md` ＞ 句型「重試儲存卡片的翻譯」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在卡片背面查看解釋」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-018、AC-14 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在卡片背面依例句 {例句} 請 AI 解釋」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「關閉解釋」 | 新增 When 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「停在複習 {分鐘} 分鐘」 | 新增 When 句型，Step 檔 `modules/複習/進度.ts` | FR-006、FR-022 |
| ADD | `features/frontend/dsl.md` ＞ 句型「按下卡片的發音」 | 新增 When 句型，Step 檔 `modules/發音/發音.ts` | FR-015、FR-016、NFR-003、NFR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「網站顯示 {頁面}」 | 改測試寫法：頁面由三頁加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「側邊選單標示目前頁為 {頁面}」 | 改測試寫法：頁面由三頁加上「複習」，複習的頁名改讀 `web-nav-review-label` | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「側邊選單排在內容上方，內容沒有被遮住」 | 改測試寫法：頁面元素加上複習頁 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「重新整理網站」 | 改測試寫法：側邊選單的連結由三個改為四個，加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「在網站把母語改為 {語言}」 | 改測試寫法：側邊選單的連結由三個改為四個，加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「側邊選單依序顯示 {選單文字}」 | 改測試寫法：側邊選單的連結由三個改為四個，加上「複習」 | FR-001 |
| MOD | `features/frontend/dsl.md` ＞ 句型「側邊選單從第一次出現文字起就依序顯示 {選單文字}」 | 改測試寫法：側邊選單的連結由三個改為四個，加上「複習」 | FR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單的 {頁面} 旁顯示 {張數}」 | 新增 Then 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單的 {頁面} 旁沒有顯示張數」 | 新增 Then 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「側邊選單由上而下是 {頁面列表}」 | 新增 Then 句型，Step 檔 `modules/網站導覽/側邊選單.ts` | FR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示到期 {到期} 張、新卡 {新卡} 張」 | 新增 Then 句型，Step 檔 `modules/複習/進度.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-014、FR-020、FR-021、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片正面只顯示 {原文}」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-012、FR-014、FR-015、FR-016、FR-020、FR-021、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片仍停在 {原文} 的正面」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-006 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面顯示下列內容：」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-009、FR-010、FR-012、FR-017、FR-018、AC-14、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片下方的操作只有 {操作}」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-004 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{原文} 的背面顯示讀音 {讀音}」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「{原文} 的背面沒有顯示讀音」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | FR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習結果為複習了 {複習} 張、忘記過 {忘記過} 張」 | 新增 Then 句型，Step 檔 `modules/複習/結果.ts` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-012、FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習結果顯示今天還有 {張數} 張」 | 新增 Then 句型，Step 檔 `modules/複習/結果.ts` | FR-009、FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示保存失敗的原因與重試的操作」 | 新增 Then 句型，Step 檔 `modules/複習/失敗與重試.ts` | FR-009、NFR-002 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習的 {選擇} 與 {選擇} 不能按」 | 新增 Then 句型，Step 檔 `modules/複習/失敗與重試.ts` | AC-15 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示 {說明}」 | 新增 Then 句型，Step 檔 `modules/複習/結果.ts` | FR-005、FR-006、FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示 {提示} 與前往設定的操作」 | 新增 Then 句型，Step 檔 `modules/複習/結果.ts` | FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習說明可以從影片字幕加入單字」 | 新增 Then 句型，Step 檔 `modules/複習/結果.ts` | FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示無法載入的原因與重試的操作」 | 新增 Then 句型，Step 檔 `modules/複習/失敗與重試.ts` | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習詢問 {問題}，並提供 {選擇} 與 {選擇}」 | 新增 Then 句型，Step 檔 `modules/複習/改成已熟練.ts` | FR-005、FR-014、FR-020、FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習沒有詢問要不要改成已熟練，直接換到 {原文}」 | 新增 Then 句型，Step 檔 `modules/複習/改成已熟練.ts` | FR-020 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習顯示更新失敗的原因與重試的操作，{文字} 仍是 {狀態}」 | 新增 Then 句型，Step 檔 `modules/複習/改成已熟練.ts` | FR-021 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面顯示 {說明} 與填寫的操作」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面提示 {提示}」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面顯示儲存失敗的原因與重試的操作，並保留輸入的 {翻譯}」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-017 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面仍在填寫翻譯 {翻譯}」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-012 |
| ADD | `features/frontend/dsl.md` ＞ 句型「顯示 {文字} 的辭典解釋 {解釋}」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-018、AC-14 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片背面顯示 AI 依例句寫的 {語言} 解釋」 | 新增 Then 句型，Step 檔 `modules/複習/翻譯與解釋.ts` | FR-018 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片在 {毫秒} 毫秒內翻到背面」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | NFR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片在 {秒數} 秒內換到 {原文}」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | NFR-001 |
| ADD | `features/frontend/dsl.md` ＞ 句型「複習的操作都可以按，而且沒有被遮住」 | 新增 Then 句型，Step 檔 `modules/複習/翻卡.ts` | NFR-007 |
| ADD | `features/frontend/dsl.md` ＞ 句型「刪除的確認說明複習進度會一併刪除，{文字} 還在單字庫中」 | 新增 Then 句型，Step 檔 `modules/單字庫/刪除.ts` | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板提醒 {提醒}」 | 新增 Then 句型，Step 檔 `modules/單字庫/加入.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「解釋面板沒有顯示加入個數的提醒」 | 新增 Then 句型，Step 檔 `modules/單字庫/加入.ts` | FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「沒有念出任何內容」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-012、FR-015、FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「沒有再念出任何內容」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-015、FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以 {語言} 念出 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-012、FR-015、FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「以 {語言} 的本機語音念出 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「停下前一次，從頭念出 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「已停止念 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-015 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片的發音不能按，並說明原因」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「卡片說明無法發音是因為 {原因}，並且可以再按一次」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | FR-016 |
| ADD | `features/frontend/dsl.md` ＞ 句型「在 {秒數} 秒內開始念 {文字}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | NFR-003 |
| ADD | `features/frontend/dsl.md` ＞ 句型「線上語音只收到 {文字} 與語言 {語言}」 | 新增 Then 句型，Step 檔 `modules/發音/發音.ts` | NFR-009 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：建立單字庫的請求帶 `now`，每個 Example 開始時測試時鐘改回沒有設定，複習進度隨外鍵一併刪除 | FR-007、FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「今天是 {日期}，電腦的時間是 {時刻}」 | 新增 Given 句型，Step 檔 `shared/時間.java` | FR-008 |
| ADD | `features/backend/dsl.md` ＞ 句型「電腦的時區是 {時區}」 | 新增 Given 句型，Step 檔 `shared/時間.java` | FR-008 |
| ADD | `features/backend/dsl.md` ＞ 句型「過了 {天數} 天」 | 新增 Given 句型，Step 檔 `shared/時間.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-010、FR-011、FR-014、FR-019、FR-020、FR-021 |
| ADD | `features/backend/dsl.md` ＞ 句型「{分鐘} 分鐘後」 | 新增 Given 句型，Step 檔 `shared/時間.java` | FR-006 |
| ADD | `features/backend/dsl.md` ＞ 句型「之後送出的時刻 {問題}」 | 新增 Given 句型，Step 檔 `shared/時間.java` | FR-008 |
| ADD | `features/backend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，今天到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-010、FR-011、FR-013、FR-014、FR-020、FR-021 |
| ADD | `features/backend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，{天數} 天前到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.java` | FR-005、FR-006、FR-007 |
| ADD | `features/backend/dsl.md` ＞ 句型「{文字} 已連續記得 {次數} 次，{天數} 天後到期」 | 新增 Given 句型，Step 檔 `modules/複習/進度.java` | FR-005、FR-006、FR-008、FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「LinguaFlow 服務無法連線」 | 新增 Given 句型，Step 檔 `modules/複習/選擇.java` | FR-005、FR-008、FR-009、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「LinguaFlow 服務恢復連線」 | 新增 Given 句型，Step 檔 `modules/複習/選擇.java` | FR-005、FR-008、FR-009、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「在另一個分頁對 {文字} 選擇 {選擇}」 | 新增 Given 句型，Step 檔 `modules/複習/選擇.java` | FR-009 |
| MOD | `features/backend/dsl.md` ＞ 句型「以 {狀態} 加入 {語言} 單字 {文字}，例句 {句子}」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「以 {狀態} 加入 {語言} 片語 {文字}，例句 {句子}」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「以 {狀態} 另外加入 {數量} 個 {語言} 單字」 | 改測試寫法：加入單字庫的請求帶 `now` | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「從其他裝置連線讀取 {資料}」 | 改測試寫法：資料加上「複習進度」，對應 `GET /api/review` | NFR-004 |
| MOD | `features/backend/dsl.md` ＞ 句型「側邊選單的介面文字依序為 {選單文字}」 | 改測試寫法：選單文字由三段改為四段，加上代號 `website.nav.review` | FR-001 |
| ADD | `features/backend/dsl.md` ＞ 句型「進入複習」 | 新增 When 句型，Step 檔 `modules/複習/卡片.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-013、FR-014、FR-020、FR-021、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「對 {文字} 選擇 {選擇}」 | 新增 When 句型，Step 檔 `modules/複習/選擇.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、FR-014、FR-020、FR-021、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「重試保存複習結果」 | 新增 When 句型，Step 檔 `modules/複習/選擇.java` | FR-005、FR-008、FR-009、NFR-002 |
| MOD | `features/backend/dsl.md` ＞ 句型「辭典回覆將存的翻譯為 {翻譯}」 | 改測試寫法：查證時加入單字的請求帶 `now` | FR-019 |
| MOD | `features/backend/dsl.md` ＞ 句型「系統拒絕這次操作，因為 {原因}」 | 改測試寫法：原因加上「時刻不正確」，原有原因的斷言不變 | FR-008 |
| ADD | `features/backend/dsl.md` ＞ 句型「當天加入的個數為 {個數}」 | 新增 Then 句型，Step 檔 `modules/單字庫/加入.java` | FR-019 |
| ADD | `features/backend/dsl.md` ＞ 句型「複習顯示到期 {到期} 張、新卡 {新卡} 張」 | 新增 Then 句型，Step 檔 `modules/複習/進度.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-010、FR-011、FR-013、FR-014、FR-020、FR-021 |
| ADD | `features/backend/dsl.md` ＞ 句型「下一張卡片是 {原文}」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-010、FR-011、FR-014、FR-020、FR-021、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「沒有下一張卡片」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-002、FR-005、FR-006、FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「下一張卡片附上下列內容：」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-010 |
| ADD | `features/backend/dsl.md` ＞ 句型「下一張卡片的讀音是 {讀音}」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-003 |
| ADD | `features/backend/dsl.md` ＞ 句型「{文字} 在 {天數} 天後再出現」 | 新增 Then 句型，Step 檔 `modules/複習/進度.java` | FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-011、NFR-002 |
| ADD | `features/backend/dsl.md` ＞ 句型「這次選擇沒有計入」 | 新增 Then 句型，Step 檔 `modules/複習/選擇.java` | FR-009 |
| ADD | `features/backend/dsl.md` ＞ 句型「系統建議把 {原文} 改成已熟練」 | 新增 Then 句型，Step 檔 `modules/複習/選擇.java` | FR-005、FR-014、FR-020、FR-021 |
| ADD | `features/backend/dsl.md` ＞ 句型「系統沒有建議把 {原文} 改成已熟練」 | 新增 Then 句型，Step 檔 `modules/複習/選擇.java` | FR-020 |
| ADD | `features/backend/dsl.md` ＞ 句型「複習回覆尚未選擇學習語言」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「複習回覆沒有可複習的內容」 | 新增 Then 句型，Step 檔 `modules/複習/卡片.java` | FR-011 |
| ADD | `features/backend/dsl.md` ＞ 句型「{文字} 的複習進度已一併刪除」 | 新增 Then 句型，Step 檔 `modules/複習/進度.java` | FR-013 |
| MOD | `features/database/dsl.md` ＞ 句型「系統處於 {前置狀態}」 | 改測試寫法：新增起點「已有一筆複習進度」，既有起點不變 | FR-007、FR-019 |
| ADD | `features/database/dsl.md` ＞ 句型「已寫入單字庫項目 {文字} 的複習進度」 | 新增 Given 句型，Step 檔 `modules/複習/複習進度資料表.java` | FR-013 |
| ADD | `features/database/dsl.md` ＞ 句型「再寫入單字庫項目 {文字} 的複習進度」 | 新增 When 句型，Step 檔 `modules/複習/複習進度資料表.java` | FR-009 |
| ADD | `features/database/dsl.md` ＞ 句型「把單字庫項目 {文字} 連續記得的次數改為 {次數}，不記下忘記的時刻」 | 新增 When 句型，Step 檔 `modules/複習/複習進度資料表.java` | FR-006 |
| MOD | `features/database/dsl.md` ＞ 句型「資料庫拒絕這次寫入，因為 {原因}」 | 改測試寫法：由所有原因都檢查同一種錯誤，改為依原因判定，並加上複習進度的兩種原因 | FR-006、FR-009 |
| ADD | `features/database/dsl.md` ＞ 句型「單字庫項目 {文字} 的複習進度已一併刪除」 | 新增 Then 句型，Step 檔 `modules/複習/複習進度資料表.java` | FR-013 |
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 只改說明：網站路由與 testid 的來源加上複習頁；新增「測試時刻」「假的發音」「網站連不上服務」三個共用定義 | FR-008、FR-009、FR-016、NFR-008 |
| MOD | `features/用語表.md` ＞ 端點 | 只改說明：資料庫的可用起點加上「已有一筆複習進度」 | FR-009 |
| MOD | `features/用語表.md` ＞ 模組 | 只改說明：新增模組「複習」「發音」；單字庫與網站導覽的範圍加上當天加入的個數、側邊選單的四項 | FR-001、FR-015、FR-019 |
| MOD | `features/用語表.md` ＞ 技術說法對照 | 只改說明：新增 24 列複習、發音與加入個數的說法 | FR-005、FR-016、FR-019 |
| MOD | `features/用語表.md` ＞ 參數合法值 | 只改說明：新增 `{選擇}` 的 5 個值 | FR-005、FR-006、FR-010、FR-020 |
| MOD | `features/用語表.md` ＞ 共用句子 | 只改說明：新增 6 句 frontend 與 backend 共用的句子 | FR-005、FR-007、FR-008 |
| MOD | `features/用語表.md` ＞ 同名 Rule | 只改說明：新增 frontend、backend、database 之間同名的 Rule | FR-005、FR-006、FR-007、FR-013、FR-020 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewDeck` | 決定下一張卡片、保存一次選擇、計算到期與新卡張數與下次複習日 | FR-006、FR-007、FR-009、FR-010 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewCard` | 複習卡片：單字庫項目加上已選擇次數與是不是新卡 | FR-002、FR-007 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewAnswer` | 使用者的一次選擇：識別碼、單字庫項目的編號、記得或忘記、取得卡片時的次數、按下的時刻 | FR-008、FR-009 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewProgress` | 複習進度：連續次數、下次複習日、忘記的時刻與間隔規則 | FR-005、FR-006、FR-020 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewOutcome` | 保存選擇後的結果：有沒有計入、要不要詢問已熟練 | FR-009、FR-020 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewStatus` | 到期與新卡張數、有沒有「記憶中」的項目 | FR-001、FR-010、FR-011 |
| ADD | `domain/ood-linguaflow.puml` ＞ `ReviewSession` | 這次進入複習後的張數與忘記過的張數 | FR-010 |
| ADD | `domain/ood-linguaflow.puml` ＞ `MemorizingProgress` | 單字庫清除複習進度時用的抽象，由 `ReviewDeck` 實作 | FR-013、FR-014 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Pronunciation` | 選擇語音（先本機、沒有才線上）與發音、停止 | FR-015、FR-016 |
| ADD | `domain/ood-linguaflow.puml` ＞ `Voice` | 一個語音：語言、本機或線上、是不是電腦預設 | FR-016 |
| ADD | `domain/ood-linguaflow.puml` ＞ `SpeechSynthesizer` | 語音服務的抽象，只收要念的文字與語音 | FR-016、NFR-009 |
| ADD | `domain/ood-linguaflow.puml` ＞ `BrowserSpeechSynthesizer` | 把瀏覽器的語音轉接成 `SpeechSynthesizer` | FR-016 |
| ADD | `domain/ood-linguaflow.puml` ＞ `SpeechSynthesis` | 被轉接的瀏覽器語音 | FR-016 |
| ADD | `domain/ood-linguaflow.puml` ＞ `PronunciationResult` | 發音的結果：念完、被停止、沒有語音、沒有網路、失敗 | FR-016 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyBook` | 新增 `switchStatus`（改成已熟練時清除複習進度）與 `memorizingEntries`；`remove` 一併清除複習進度；`add` 收下使用者的時刻並記下加入的日期，新增 `countAddedToday` | FR-002、FR-013、FR-014、FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyEntry` | 新增加入的日期 `addedOn` | FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyCollector` | 以「記憶中」新增後，當天個數超過 10 時請畫面提醒 | FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `VocabularyActionDisplay` | 新增 `suggestDailyPace`：顯示當天加入的個數與建議 | FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Website` | 新增複習卡片、詢問、結果、發音與到期張數的呈現；刪除確認說明會一併刪除複習進度 | FR-001、FR-003、FR-010、FR-013、FR-016 |
| MOD | `domain/ood-linguaflow.puml` ＞ `LinguaFlowService` | 新增保存 `ReviewProgress` 的關係 | FR-009 |
| MOD | `domain/ood-linguaflow-architecture.json` | 新增「複習」「發音」「發音插件」3 個模組，`MemorizingProgress` 歸入單字庫 | FR-002、FR-015 |
| ADD | `domain/模組/L0-核心概念/複習.mmd` | 新模組「複習」的模組圖，7 個類別 | FR-002 |
| ADD | `domain/模組/L0-核心概念/發音.mmd` | 新模組「發音」的模組圖，4 個類別 | FR-015 |
| ADD | `domain/模組/L1-插件/發音插件.mmd` | 新模組「發音插件」的模組圖，2 個類別 | FR-016 |
| MOD | `domain/模組/L0-核心概念/單字庫.mmd` | 新增 `MemorizingProgress`、`VocabularyBook` 的三個操作、`VocabularyEntry` 的加入日期與 `VocabularyActionDisplay` 的提醒 | FR-013、FR-014、FR-019 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 新增 `Website` 的複習操作與對複習、發音的依賴 | FR-001 |
| MOD | `domain/模組/L3-應用/本機服務.mmd` | 新增對 `ReviewProgress` 的依賴 | FR-009 |
| MOD | `domain/模組/總覽.mmd` | 新增 3 個模組與它們的依賴 | FR-002、FR-015 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd`、`domain/模組/L3-應用/插件畫面.mmd`、`domain/模組/L3-應用/瀏覽器的聲音輸出.mmd` | 移除前一個 plan 的新增標色，內容不變 | 技術：模組圖只標出這次 plan 的新增 |
