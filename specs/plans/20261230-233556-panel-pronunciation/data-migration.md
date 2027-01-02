# 資料庫遷移：20261230-233556-panel-pronunciation

## 遷移步驟

1. 在使用者資料的 schema linguaflow 建立 voice_choices（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 language（VARCHAR(3) NOT NULL）、voice_id（VARCHAR(512) NOT NULL）、voice_name（VARCHAR(512) NOT NULL），主鍵 (language)，檢查約束 ck_voice_choices_voice_id（voice_id <> ''）、ck_voice_choices_voice_name（voice_name <> ''）。檔名 `V20270101015500__create_voice_choices.sql`。
2. 在辭典的 schema linguaflow_dict 建立 transcriptions（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 language（VARCHAR(3) NOT NULL）、match_key（VARCHAR(512) NOT NULL）、position（SMALLINT NOT NULL）、reading（VARCHAR(512) NOT NULL）、label（VARCHAR(16) NULL），主鍵 (language, match_key, position)，檢查約束 ck_transcriptions_position（position >= 1）、ck_transcriptions_reading（reading <> ''）、ck_transcriptions_label（label IS NULL OR label IN ('present', 'past', 'noun', 'verb', 'adjective', 'adverb')）。檔名 `V20270101015600__create_transcriptions.sql`。
3. 在同一個 schema linguaflow_dict 建立 transcription_releases（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 language（VARCHAR(3) NOT NULL）、imported_release（VARCHAR(255) NOT NULL），主鍵 (language)。檔名 `V20270101015700__create_transcription_releases.sql`。

三個步驟各用一個遷移檔，互不依賴。MySQL 建立資料表後會立即生效、不能回滾，分開後其中一步失敗時不必重做其他步驟，清除 flyway_schema_history 中失敗的紀錄後重跑那一步即可。

schema 名稱沿用既有遷移檔的 `${user_schema}` 與 `${dict_schema}`。既有的遷移檔一律不改名、不編輯；這三個檔套用到使用者的資料庫之後也一樣，要再調整就新增遷移檔。併入 main 時若別的分支用了相同的版本，還沒套用到使用者的資料庫之前可以改用新的時間戳。

dictionary_entries 的 phonetic 只改說明，欄位與內容都保留，沒有遷移步驟。先前版本的後端查詢辭典時會讀這個欄位，刪掉後退回先前版本，查詢辭典就會失敗；保留只多占空間，畫面也不會出現原本的音標，因為後端不再讀取與回覆它。

## 既有資料的處理

- 遷移前先備份：遷移在新版後端啟動時自動執行，因此要在換成新版之前停止後端，匯出 schema linguaflow 的全部資料表（含 flyway_schema_history），並確認備份檔完整、可以匯入另一個暫用的資料庫。linguaflow_dict 的內容都能重新匯入或由產品重新寫入，不必備份。
- 三張都是新的資料表，遷移只建立資料表，不讀寫既有的列；settings、vocabulary_entries、example_sentences、review_progress、study_time_records、shadowing_records、interface_texts、builtin_translation_release 與 dictionary_inflections 的結構和內容都不變。
- voice_choices 不為既有的學習語言建立列，沒有列就是「自動」，不需要回填。
- transcriptions 與 transcription_releases 的內容不由遷移寫入。遷移後英文在 transcription_releases 沒有列，和產品附上的資料識別（由來源檔、標示檔、更正清單與轉換規則的版本決定）不同，由「啟動時更新標音」的交易寫入約 13.5 萬列與識別。交易失敗時標音與識別都維持原本的內容（第一次就是沒有標音），服務照常啟動，下次啟動再試。
- 標音在查詢時才查出，單字庫既有的項目不必補資料。
- dictionary_entries 既有的列保留 phonetic 的內容，不清空；已匯入的辭典不必重新匯入。之後重新匯入的英文辭典 phonetic 為空，其他欄位不受影響。
- 退回先前版本時只換回先前的後端，不必還原資料庫：先前的版本不讀寫這三張資料表，辭典的 phonetic 也還在。退回前若用新版重新匯入過英文辭典，先前的版本會沒有音標可顯示，用它再匯入一次即可恢復。換回新版後，語音的選擇與標音仍在。
- 要完全移除時先停止新版的後端，再刪除三張資料表與 flyway_schema_history 中這三個版本的紀錄；使用者只會失去語音的選擇，標音可以由產品重新寫入。只有既有的使用者資料損壞時才用備份還原，備份之後新增的單字與紀錄會遺失。
