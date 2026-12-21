-- 同一學習語言中比對鍵相同的單字只能有一筆（NFR-007、NFR-008；R-04）。
-- 比對鍵是 MEDIUMTEXT，不能直接建唯一鍵，所以用資料庫產生的雜湊欄位 match_key_hash。
ALTER TABLE `${user_schema}`.vocabulary_entries
    ADD CONSTRAINT uk_vocabulary_entries_language_key UNIQUE (language, match_key_hash);

-- 同一個單字庫項目原文完全相同的例句不能重複儲存。
ALTER TABLE `${user_schema}`.example_sentences
    ADD CONSTRAINT uk_example_sentences_entry_original UNIQUE (entry_id, original_hash);
