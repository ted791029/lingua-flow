# Truth 異動紀錄：20261125-220826-youtube-language-learning

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `techstack.md` | 整份檔案：執行環境、前端共用、插件、網站、後端、測試、開發工具與套件安裝清單，採用 R-01～R-21 的技術；插件的設定與單字庫同步只取當前學習語言，後端以辭典的第一項解釋產生單字庫的翻譯；前端共用的 `core` workspace，`extension` 與 `website` 以 `core@*` 連到本機的 workspace（npm 不支援 `workspace:` 協定）；後端在加入單字庫時記下原形與日文讀音，單字庫依排列鍵排序；後端以 ArchUnit、前端以 ESLint 內建規則做架構測試 | 技術：專案第一個 plan，尚無技術堆疊；FR-030、FR-038、FR-039、FR-062、FR-064、AC-38；技術：C-TR-01、C-TR-02；技術：npm 不支援 `workspace:` 協定，`core@workspace:*` 無法安裝 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `contracts/openapi.yaml` | 整份入口檔，掛載 14 個路徑檔、1 個共用參數與 20 個 schema；info 的說明寫出允許的主機與來源：`Host` 的主機為 `127.0.0.1` 或 `localhost`，帶 `Origin` 時須與 `Host` 相同主機與連接埠（網站）或為 `chrome-extension://{插件識別碼}`（插件），其他請求回應 403 | 技術：專案第一個 plan，路徑與 schema 必須掛進入口檔；技術：契約只寫 403 為「請求的主機或來源不在允許清單」，沒有列出允許的主機與來源 |
| ADD | `contracts/paths/設定/api_settings.yaml` | 整份檔案，1 個操作：GET /api/settings，回傳母語與當前學習語言，服務 UI-01「打開開關」「載入影片頁或換影片時取得」、UI-03「重試查詢」、UI-04「判定並累計」、UI-05「查看設定」、UI-06「查看列表」「尚未選擇學習語言」、UI-07「查看學習時間」「尚未選擇學習語言」 | FR-001、FR-027、FR-058、FR-064 |
| ADD | `contracts/paths/設定/api_settings_native-language.yaml` | 整份檔案，1 個操作：PUT /api/settings/native-language，服務 UI-05「更改母語」；與當前學習語言相同時回應 409 | FR-001、FR-027、FR-057 |
| ADD | `contracts/paths/設定/api_settings_learning-language.yaml` | 整份檔案，1 個操作：PUT /api/settings/learning-language，服務 UI-05「選擇當前學習語言」「切換當前學習語言」「重試」；與母語相同時回應 409，沒有改回沒有學習語言的操作，切換不刪除其他語言的單字與學習時間；當前學習語言以主語言子標籤保存在資料庫；依技術項在請求寫明網站送出主語言子標籤，「中文」為 `zh` | FR-027、FR-038、FR-057、FR-064 |
| ADD | `contracts/paths/單字庫/api_vocabulary.yaml` | 整份檔案，2 個操作：GET /api/vocabulary 只列當前學習語言、沒有語言篩選，以必填的 `type` 分別取得「單字」或「片語」的一頁（各自分頁與計數），尚未選擇學習語言時為空的一頁，服務 UI-06「查看列表」「篩選狀態」「搜尋」「清除條件」「切換頁次」「刪除某頁的最後一筆」；POST /api/vocabulary 服務 UI-03「加入單字庫」「再次加入」「重試加入或切換」，請求不帶翻譯，新增時由服務以與查詢辭典相同的函式從辭典取得翻譯（有原形時取原形），並以目前的母語為翻譯的語言，保存在單字庫項目；原形與日文讀音也在新增時由服務決定並保存在資料庫；新增時保存的文字大小寫取這個文字本身的辭典詞條寫法（一般單字小寫、專有名詞保留大寫），辭典查不到時保留請求的寫法；再次加入不改文字、翻譯、原形與讀音；例句只存原文；不是當前學習語言或尚未選擇學習語言時回應 409 | FR-028、FR-029、FR-030、FR-031、FR-032、FR-033、FR-037、FR-038、FR-039、FR-040、FR-057、FR-062、FR-064、NFR-008、AC-33、AC-37、AC-38、AC-40、AC-31 |
| ADD | `contracts/paths/單字庫/api_vocabulary_all.yaml` | 整份檔案，1 個操作：GET /api/vocabulary/all 只回當前學習語言的整份單字庫，尚未選擇學習語言時沒有項目，服務 UI-01「打開開關」「載入影片頁或換影片時取得」、UI-03「重試查詢」，供 UI-02「標色」與 UI-03「顯示單字庫中的狀態」使用 | FR-034、FR-038、FR-058、FR-064 |
| ADD | `contracts/paths/單字庫/api_vocabulary_{entryId}.yaml` | 整份檔案，1 個操作：DELETE /api/vocabulary/{entryId}，服務 UI-06「刪除」；刪除項目（含它的翻譯）與例句，已不存在時回應 204 | FR-042、FR-046 |
| ADD | `contracts/paths/單字庫/api_vocabulary_{entryId}_status.yaml` | 整份檔案，1 個操作：PUT /api/vocabulary/{entryId}/status，服務 UI-03「切換狀態」「重試加入或切換」、UI-06「切換狀態」；項目已不存在時回應 404 | FR-034、FR-037、FR-041、FR-046 |
| ADD | `contracts/paths/單字庫/api_vocabulary_{entryId}_translation.yaml` | 整份檔案，1 個操作：PUT /api/vocabulary/{entryId}/translation，服務 UI-06「修改翻譯」「翻譯不能是空白」「重試」，回傳修改後的項目；翻譯去除前後空白後保存在單字庫項目，空白時回應 400（blank_translation）；修改翻譯不影響排列順序；依技術項寫明翻譯的語言記為修改當時的母語（尚未設定母語時為 null），保存在資料庫；項目已不存在時回應 404 | FR-043、FR-046、AC-21 |
| ADD | `contracts/paths/單字庫/api_vocabulary_{entryId}_dictionary.yaml` | 整份檔案，1 個操作：GET /api/vocabulary/{entryId}/dictionary，服務 UI-06「查看解釋」「重試」；依項目記下的原形（資料庫）查辭典並回傳原形，沒有記原形時只查項目的文字、不另外推算；`translationToSave` 為 null；項目已不存在時回應 404 | FR-044、FR-046、AC-38 |
| ADD | `contracts/paths/查詢解釋/api_dictionary.yaml` | 整份檔案，1 個操作：GET /api/dictionary，服務 UI-03「查詢辭典」「重試查詢」「顯示將存的翻譯」；只讀本機的辭典資料，回應另帶將存的翻譯 | FR-020、FR-021、FR-022、FR-026、FR-030、FR-044、FR-057、NFR-004、NFR-011 |
| ADD | `contracts/paths/查詢解釋/api_explanations.yaml` | 整份檔案，1 個操作：POST /api/explanations，服務 UI-03「請 AI 解釋」「重試 AI 解釋」、UI-06「依例句請 AI 解釋」；不讀寫資料，只送出選取的內容、原句、語言與母語，任何失敗都回應 502 | FR-020、FR-023、FR-024、FR-044、NFR-011、NFR-012、NFR-016 |
| ADD | `contracts/paths/學習時間/api_study-time.yaml` | 整份檔案，1 個操作：GET /api/study-time 只回當前學習語言在期間的長度與有沒有紀錄，沒有總時間，其他語言的紀錄保留但不列出，服務 UI-07「查看學習時間」「切換期間種類」「查看先前的期間」 | FR-038、FR-053、FR-054、NFR-017 |
| ADD | `contracts/paths/學習時間/api_study-time_records.yaml` | 整份檔案，1 個操作：POST /api/study-time/records，服務 UI-04「送出與補送」；逐筆回應是否收下，同一識別碼重送只計一次，不檢查是否為當前學習語言，切換前暫存的紀錄仍依紀錄的語言收下 | FR-038、FR-050、FR-051、FR-057 |
| ADD | `contracts/paths/詞彙量/api_vocabulary-counts.yaml` | 整份檔案，1 個操作：GET /api/vocabulary-counts 只回當前學習語言的詞彙量，服務 UI-07「查看詞彙量」 | FR-038、FR-055、FR-056、FR-064 |
| ADD | `contracts/components/parameters/entryId.yaml` | 路徑參數：單字庫項目的識別，刪除、切換狀態、修改單字的翻譯與查詢項目的辭典解釋共用 | FR-041、FR-042、FR-043、FR-044 |
| ADD | `contracts/components/schemas/Error.yaml` | 共用的錯誤回應：8 種 code 與繁體中文 message；不保存 | FR-027、FR-037、FR-046、AC-21 |
| ADD | `contracts/components/schemas/LanguageTag.yaml` | 請求使用的語言標籤，接受地區與文字不同的標籤 | FR-057 |
| ADD | `contracts/components/schemas/LanguageCode.yaml` | 歸類後的語言，由請求的語言標籤取主語言子標籤後保存在資料庫 | FR-057 |
| ADD | `contracts/components/schemas/VocabularyStatus.yaml` | 狀態的列舉：記憶中、已熟練；保存在資料庫 | FR-028、FR-041 |
| ADD | `contracts/components/schemas/VocabularyType.yaml` | 類型的列舉：單字、片語；保存在資料庫 | FR-028 |
| ADD | `contracts/components/schemas/Settings.yaml` | 設定：母語（可為 null，保存完整標籤）與當前學習語言（可為 null，保存主語言子標籤），都保存在資料庫 | FR-001、FR-027、FR-064 |
| ADD | `contracts/components/schemas/VocabularyEntry.yaml` | 單字庫項目：識別、文字、類型、語言、狀態，都保存在資料庫；文字與類型維持第一次加入時的內容，文字的大小寫取第一次加入時辭典詞條的寫法、辭典查不到時保留畫面上的寫法 | FR-028、FR-031、FR-034、AC-31 |
| ADD | `contracts/components/schemas/VocabularyEntryDetail.yaml` | 單字庫項目加上翻譯與翻譯的語言（都可為 null）、加入時記下的原形 `lemma`（可為 null）與 1～3 句例句（由舊到新），都保存在資料庫；文字的大小寫規則與 `VocabularyEntry` 相同 | FR-030、FR-033、FR-039、FR-043、AC-38、AC-31 |
| ADD | `contracts/components/schemas/ExampleSentence.yaml` | 例句：識別與原文，都保存在資料庫；沒有翻譯 | FR-030、FR-039 |
| ADD | `contracts/components/schemas/NewExampleSentence.yaml` | 加入時附上的例句，只有原文 | FR-030 |
| ADD | `contracts/components/schemas/VocabularyAddRequest.yaml` | 加入的請求：文字、類型、語言、狀態、例句；不含解釋與翻譯 | FR-028、FR-030 |
| ADD | `contracts/components/schemas/VocabularyList.yaml` | 當前學習語言的整份單字庫，由資料庫的單字庫項目取得 | FR-038、FR-058 |
| ADD | `contracts/components/schemas/VocabularyPage.yaml` | 當前學習語言的單字庫中單字或片語的一頁：每頁 50 筆的項目、總筆數、頁次；依文字 A 到 Z（不分大小寫）、日文依讀音排列，沒有讀音的排最後，不依加入或更新時間；日文讀音在加入時決定並保存在資料庫，回應不帶讀音 | FR-039、FR-040、FR-062、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-40 |
| ADD | `contracts/components/schemas/DictionaryLookup.yaml` | 查詢辭典的結果：有收錄、沒有收錄、沒有可用的辭典，與原形、音標、解釋，以及加入單字庫時將存的翻譯（可為 null，查詢單字庫項目時一律為 null）；由辭典資料即時查得與截取，不保存 | FR-020、FR-021、FR-022、FR-030、FR-044 |
| ADD | `contracts/components/schemas/DictionarySense.yaml` | 一項辭典解釋：詞性（可為 null）與解釋，來自辭典資料 | FR-020 |
| ADD | `contracts/components/schemas/Explanation.yaml` | AI 解釋的文字，來自外部 AI 服務，不保存 | FR-020、FR-030 |
| ADD | `contracts/components/schemas/StudyTimeRecord.yaml` | 學習時間紀錄：識別碼、語言、當地日期、開始時間、毫秒數，保存在資料庫 | FR-050、FR-051 |
| ADD | `contracts/components/schemas/StudyTimeReceipts.yaml` | 每一筆紀錄是否已收下，由識別碼是否已保存得出 | FR-051 |
| ADD | `contracts/components/schemas/StudyTimeSummary.yaml` | 期間內當前學習語言（可為 null）的毫秒數與有沒有紀錄，由紀錄即時加總，未四捨五入；沒有總時間與每部影片的資料 | FR-053、FR-054 |
| ADD | `contracts/components/schemas/VocabularyCounts.yaml` | 當前學習語言（可為 null）的總數、已熟練數、記憶中數，由單字庫項目即時計算 | FR-055、FR-056 |

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `data/data-model.dbml` | 整份入口檔：匯入設定、單字庫、學習時間、查詢解釋 4 個模組檔，共 6 張資料表，與 7 項交易邊界（加入單字或片語時連同翻譯與例句一起插入、再次加入、切換狀態、刪除單字庫項目、修改單字的翻譯只更新 `vocabulary_entries` 的翻譯與翻譯的語言、收下一批學習時間紀錄、匯入一種語言的辭典）；入口檔本身是技術上的必要：模組檔必須由入口檔匯入才會納入資料模型 | NFR-008 |
| ADD | `data/設定.dbml` | 整份檔案，1 張資料表：`settings`（唯一一列：母語的完整語言標籤、當前學習語言的主語言子標籤，都可為空）；不保存學習語言的清單 | FR-001、FR-027、FR-038、FR-057、FR-064、NFR-007 |
| ADD | `data/單字庫.dbml` | 整份檔案，2 張資料表、2 個 Enum、1 個 Ref：`vocabulary_entries`（文字、翻譯與翻譯的完整語言標籤（都可為空，沒有翻譯時語言必須為空）、類型、語言、狀態、比對鍵、加入時記下的原形（文字的大小寫取第一次加入時辭典詞條的寫法，辭典查不到時為當時畫面上的寫法）、列表的排列鍵（日文為平假名讀音，可為空），不記加入與更新時間；以語言與比對鍵的雜湊保證同一筆不重複，以語言＋類型＋排列鍵（前綴）的索引供單字與片語各自分頁、語言＋狀態的索引供詞彙量）、`example_sentences`（只有原文與加入時間，同一項目的原文不重複，隨項目刪除） | FR-028、FR-030、FR-031、FR-032、FR-033、FR-034、FR-038、FR-039、FR-040、FR-041、FR-042、FR-043、FR-044、FR-055、FR-056、FR-057、FR-062、NFR-007、NFR-008、AC-31、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-38、AC-40 |
| ADD | `data/學習時間.dbml` | 整份檔案，1 張資料表：`study_time_records`（以插件產生的 UUID 為主鍵去重，語言、當地日期、開始時間、毫秒數；以語言＋當地日期的索引供當前學習語言依期間加總） | FR-038、FR-050、FR-051、FR-053、FR-054、FR-057、NFR-007 |
| ADD | `data/查詢解釋.dbml` | 整份檔案，2 張資料表，位於 schema `linguaflow_dict`：`dictionary_entries`（英文、日文辭典，一項解釋一列：詞條原本的寫法（大小寫照辭典，供單字庫決定保存的大小寫）、音標、日文詞條的平假名讀音（可為空，供單字庫的排列）、詞性、解釋）、`dictionary_inflections`（詞形變化對應的原形） | FR-020、FR-021、FR-022、FR-031、FR-039、FR-044、NFR-004、NFR-011、AC-31 |

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `ui/PRODUCT.md` | 整份產品背景：平台、使用者、使用者要完成的任務、產品用途、與同類產品的差別、使用情境、功能與限制、產品沒有的功能、品牌個性（安靜、專注，像書桌上的一本筆記）、必須保留的品牌元素（產品名稱）、設計禁區（不要像背單字 App 那樣花俏、催你打卡）、手上有的素材、無障礙需求（WCAG 2.2 AA）；功能與限制寫明一次只學一種當前學習語言、其他語言的資料保留，機器翻譯不存進單字庫 | FR-027、FR-030、FR-038、FR-064、NFR-009、NFR-010、NFR-013、NFR-014、NFR-015、NFR-016 |
| ADD | `ui/DESIGN.md` | 整份設計系統：「英文課的錄音帶」方向，20 個色彩 token（含淺色與暗色值、字幕疊層色、標籤條紋與計數器色）、10 個文字角色（Courier Prime 用於標題、標籤與數字，Source Sans 3 用於內文與字幕，搭配系統中文字型）、11 個間距與版面 token（含條紋高度）、4 個圓角、1 個陰影、4 個動態 token、素材節（Lucide 圖示、不用插圖與照片）與 17 個元件（含標籤條紋與計數器；單字庫列表項目在寬畫面排成原文、翻譯、狀態、例句四欄，例句每句一行；解釋面板寫出將存的翻譯；計數器顯示當前學習語言的時間；修改翻譯時仍顯示目前的翻譯、下方出現輸入框），供 UI-01～UI-03、UI-05～UI-07 的畫面使用 | FR-030、FR-035、FR-036、FR-039、FR-053、AC-21、NFR-013、NFR-014、NFR-015 |
| ADD | `ui/tokens.css` | 由 DESIGN.md 轉出的 50 個 CSS 自訂屬性，暗色值放在 `prefers-color-scheme: dark` | 技術：網站以 CSS 自訂屬性、插件在 Shadow DOM 中取用 token，必須由 DESIGN.md 轉出 |
| ADD | `ui/tokens.json` | 由 DESIGN.md 轉出的 50 個 DTCG token | 技術：同 `ui/tokens.css`，供程式與測試讀取 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `features/用語表.md` | 整份用語表：3 個端點（frontend 與 backend 的可用起點含「尚未選擇學習語言」「尚未設定母語」）、7 個模組、技術說法對照（含 `learningLanguage` 為 null、`nativeLanguage` 為 null、`translationToSave`、改回沒有學習語言的 `invalid_request`）、`{狀態}`、`{語言}`（含簡體中文）、`{區塊}`、`{統計期間}` 的合法值、15 個共用句子、26 條同名 Rule | 技術：專案第一個 plan，各端點的起點、模組、共用句子與同名 Rule 必須有共同的依據 |
| ADD | `features/frontend/雙語字幕.feature` | 整份 feature，11 條 Rule、14 個 Example；起點的預設值為當前學習語言是英文 | FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-008、FR-016 |
| ADD | `features/frontend/滑鼠暫停.feature` | 整份 feature，8 條 Rule、8 個 Example | FR-013、FR-014、FR-015、FR-016 |
| ADD | `features/frontend/查詢解釋.feature` | 整份 feature，15 條 Rule、18 個 Example：含母語沒有可用辭典時的機器翻譯與無法翻譯的提示 | FR-018、FR-019、FR-020、FR-021、FR-022、FR-023、FR-024、FR-025、FR-061、AC-22、AC-27、AC-28、AC-29 |
| ADD | `features/frontend/加入單字庫.feature` | 整份 feature，16 條 Rule、16 個 Example：含加入前顯示將存的翻譯、不能修改將存的翻譯、以將存的翻譯存進單字庫，單字庫以原文、翻譯、狀態、例句四欄驗證；含辭典詞條大小寫與等長重疊片語 | FR-021、FR-026、FR-028、FR-029、FR-030、FR-031、FR-032、FR-034、FR-035、FR-036、AC-31、AC-41 |
| ADD | `features/frontend/管理單字庫.feature` | 整份 feature，22 條 Rule、22 個 Example：單字與片語分兩個區塊、依文字與日文讀音排列、以狀態篩選與搜尋、切換狀態、刪除、修改翻譯、查看解釋（使用記下的原形、同時只顯示一筆） | FR-035、FR-039、FR-040、FR-041、FR-042、FR-043、FR-044、FR-045、FR-058、AC-21、FR-062、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-38、AC-39、AC-40 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「以狀態篩選時，必須只列出符合的項目」 | 改名：原為「以語言與狀態篩選時，必須只列出符合的項目」 | FR-039、FR-040 |
| ADD | `features/frontend/學習時間.feature` | 整份 feature，7 條 Rule、7 個 Example：只顯示當前學習語言的時間，切換回原本的學習語言後顯示保留的時間 | FR-038、FR-047、FR-048、FR-050、FR-051、FR-053、FR-060、NFR-017 |
| ADD | `features/frontend/詞彙量.feature` | 整份 feature，4 條 Rule、4 個 Example：只顯示當前學習語言，切換回原本的學習語言後計入保留的單字 | FR-038、FR-055、FR-056 |
| ADD | `features/frontend/詞彙量.feature` ＞ Rule「詞彙量必須列出當前學習語言的總數、已熟練數與記憶中數」 | 改名：原為「詞彙量必須列出每種語言的總數、已熟練數與記憶中數」 | FR-055 |
| ADD | `features/frontend/設定.feature` | 整份 feature，14 條 Rule、15 個 Example：學習語言不能與母語相同、選定後不能改回沒有學習語言、尚未選擇學習語言時的解釋面板、單字庫、統計頁與計時、選擇與切換當前學習語言後的加入、列表與標色；含尚未設定母語時的解釋面板（提示設定母語、不查詢解釋、不能請 AI 解釋） | FR-026、FR-027、FR-029、FR-038、FR-039、FR-058、FR-064、AC-30 |
| ADD | `features/frontend/dsl.md` | 整份 DSL，87 個句型 | 技術：frontend 的 feature 步驟必須有對應的句型與測試撰寫語意 |
| ADD | `features/backend/雙語字幕.feature` | 整份 feature，1 條 Rule、1 個 Example | FR-001、FR-058 |
| ADD | `features/backend/查詢解釋.feature` | 整份 feature，7 條 Rule、10 個 Example | FR-020、FR-021、FR-022、FR-023、FR-044、AC-27、AC-28 |
| ADD | `features/backend/加入單字庫.feature` | 整份 feature，15 條 Rule、19 個 Example：加入只帶例句原文，查詢辭典回傳將存的翻譯，翻譯存進單字庫、沒有收錄時留空、再次加入時不變 | FR-028、FR-030、FR-031、FR-032、FR-033、FR-034、FR-057、FR-058、AC-31 |
| ADD | `features/backend/管理單字庫.feature` | 整份 feature，14 條 Rule、15 個 Example：單字與片語分開列出與分頁、依文字與日文讀音排列、以狀態篩選與搜尋、刪除、修改翻譯、以記下的原形查詢解釋 | FR-039、FR-040、FR-042、FR-043、FR-062、AC-21、AC-32、AC-33、AC-34、AC-35、AC-36、AC-37、AC-38、AC-40 |
| ADD | `features/backend/管理單字庫.feature` ＞ Rule「以狀態篩選時，必須只列出符合的項目」 | 改名：原為「以語言與狀態篩選時，必須只列出符合的項目」 | FR-039、FR-040 |
| ADD | `features/backend/學習時間.feature` | 整份 feature，5 條 Rule、6 個 Example：只加總當前學習語言的時間，切換回原本的學習語言後顯示保留的時間 | FR-038、FR-050、FR-051、FR-053 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「學習時間必須只加總當前學習語言的時間」 | 改名：原為「學習時間必須依期間加總總時間與每種語言的時間」 | FR-038、FR-053 |
| ADD | `features/backend/學習時間.feature` ＞ Rule「沒有紀錄的期間，必須回覆時間為零且沒有紀錄」 | 改名：原為「沒有紀錄的期間，必須回覆總時間為零且沒有紀錄」 | FR-053 |
| ADD | `features/backend/詞彙量.feature` | 整份 feature，4 條 Rule、4 個 Example：只回覆當前學習語言，切換回原本的學習語言後計入保留的單字 | FR-038、FR-055、FR-056 |
| ADD | `features/backend/詞彙量.feature` ＞ Rule「詞彙量必須列出當前學習語言的總數、已熟練數與記憶中數」 | 改名：原為「詞彙量必須列出每種語言的總數、已熟練數與記憶中數」 | FR-055 |
| ADD | `features/backend/設定.feature` | 整份 feature，11 條 Rule、12 個 Example：學習語言不能與母語相同、選定後不能改回沒有學習語言、尚未選擇學習語言時的查詢、單字庫、學習時間與詞彙量、選擇與切換當前學習語言後的加入與單字庫、尚未設定母語時插件取得的設定沒有母語 | FR-027、FR-029、FR-038、FR-039、FR-058、FR-064、AC-30 |
| ADD | `features/backend/整體品質要求.feature` | 整份 feature，1 條 Rule、1 個 Scenario Outline | NFR-010 |
| ADD | `features/backend/dsl.md` | 整份 DSL，52 個句型；允許的主機與來源、中文的語言標籤依契約；起點可不設定母語，測試辭典寫入詞條的寫法與日文讀音 | 技術：backend 的 feature 步驟必須有對應的句型與測試撰寫語意 |
| ADD | `features/database/加入單字庫.feature` | 整份 feature，2 條 Rule、2 個 Example | FR-031、FR-032 |
| ADD | `features/database/管理單字庫.feature` | 整份 feature，1 條 Rule、1 個 Example | FR-042 |
| ADD | `features/database/學習時間.feature` | 整份 feature，1 條 Rule、1 個 Example | FR-051 |
| ADD | `features/database/dsl.md` | 整份 DSL，9 個句型；例句只寫入原文 | 技術：database 的 feature 步驟必須有對應的句型與測試撰寫語意 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` | 整份主圖：35 個類別、16 個介面、4 個列舉，辭典、AI 解釋、機器翻譯、日文斷詞套 Strategy | 技術：專案第一個 plan，尚無領域設計；依 spec.md 的功能需求與憲法 C-DREQ-01 建立 |
| ADD | `domain/ood-linguaflow-architecture.json` | 整份架構設定檔：6 個 Level 0 模組、5 個 Level 1 插件模組、3 個 Level 3 應用模組與它們的依賴 | 技術：專案第一個 plan，尚無領域設計；依憲法 C-DOM-01 分模組 |
| ADD | `domain/模組/`（15 個檔案） | 整份模組圖：總覽與 14 張模組圖 | 技術：專案第一個 plan，尚無領域設計；依憲法 C-DOM-01 分模組 |
