-- 刪除單字庫項目時，它的例句由資料庫一併刪除（NFR-007；data-migration.md 步驟 4）。
-- 加外鍵前先清掉沒有項目的例句：外鍵建立之前刪除項目不會連帶刪除例句，已經存在的這種例句沒有任何畫面或 API 看得到。
DELETE FROM `${user_schema}`.example_sentences
WHERE entry_id NOT IN (SELECT id FROM `${user_schema}`.vocabulary_entries);

ALTER TABLE `${user_schema}`.example_sentences
    ADD CONSTRAINT fk_example_sentences_entry_id FOREIGN KEY (entry_id)
        REFERENCES `${user_schema}`.vocabulary_entries (id) ON DELETE CASCADE;
