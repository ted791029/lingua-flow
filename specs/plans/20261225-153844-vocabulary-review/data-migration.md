# 資料庫遷移：20261225-153844-vocabulary-review

## 遷移步驟

1. 在使用者資料的 schema linguaflow 建立 review_progress（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 entry_id（BIGINT NOT NULL）、streak（INT NOT NULL）、due_date（DATE NOT NULL）、forgotten_at（DATETIME(6) NULL）、first_reviewed_on（DATE NOT NULL）、answer_count（INT NOT NULL）、last_answer_id（BINARY(16) NOT NULL），主鍵 (entry_id)，外鍵 fk_review_progress_entry_id 參照 vocabulary_entries.id（ON DELETE CASCADE），檢查約束 ck_review_progress_streak（streak >= 0）、ck_review_progress_answer_count（answer_count >= 1）、ck_review_progress_forgotten（(streak = 0) = (forgotten_at IS NOT NULL)）。
2. 在同一個 schema 的 vocabulary_entries 最後新增欄位 added_on（DATE NULL，沒有預設值），以 ALGORITHM=INSTANT 執行；不新增也不修改索引。

兩個步驟各用一個遷移檔，互不依賴，先後都可以：MySQL 的結構異動會立即生效、不能回滾，分開後其中一步失敗時不必重做另一步，清除 flyway_schema_history 中失敗的紀錄後重跑那一步即可。第 2 步指定 ALGORITHM=INSTANT，只改資料表的定義、不重寫既有的列；資料庫不能這樣執行時會直接失敗，不會改成重建整張資料表。

## 既有資料的處理

- review_progress 是新的資料表，沒有既有資料；不為既有的「記憶中」項目建立列，沒有列就是新卡，不需要轉換或回填。
- vocabulary_entries 既有的列 added_on 為空，不補值，也不計入當天加入的個數；其他欄位的內容不變。
- 既有的 settings、example_sentences、study_time_records、shadowing_records 與辭典的資料表都不改結構與內容；索引 ix_vocabulary_entries_language_status 只改說明，不需要遷移。
- 遷移後仍可執行舊版的後端：舊版不讀寫 added_on，它新增的列 added_on 為空，同樣不計入；它切換狀態時不會清除 review_progress，刪除項目時由外鍵一併刪除。
- 要還原時先停止新版的後端，再刪除 review_progress 資料表與 vocabulary_entries 的 added_on 欄位；單字庫的其他內容不受影響，但已保存的複習進度與加入日期會一併遺失，重新套用後也不會恢復。之後要重新套用時，另外刪除 flyway_schema_history 中這兩個遷移的紀錄。
