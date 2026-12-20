# 資料庫遷移：20261125-220826-youtube-language-learning

## 遷移步驟

1. 建立使用者資料的 schema linguaflow 與辭典的 schema linguaflow_dict，兩者都是 CHARACTER SET utf8mb4 COLLATE utf8mb4_bin；步驟 2 到 5 的資料表建立在 linguaflow，步驟 6 到 7 的資料表建立在 linguaflow_dict，引擎都是 InnoDB，沿用 schema 的字元集與定序。
2. 建立 settings：欄位 id（TINYINT NOT NULL）、native_language（VARCHAR(255) NULL）、learning_language（VARCHAR(3) NULL），主鍵 (id)，檢查約束 ck_settings_single_row（id = 1）；建立後插入唯一一列 (id = 1, native_language = NULL, learning_language = NULL)。
3. 建立 vocabulary_entries：欄位 id（BIGINT NOT NULL AUTO_INCREMENT）、language（VARCHAR(3) NOT NULL）、text（MEDIUMTEXT NOT NULL）、translation（MEDIUMTEXT NULL）、translation_language（VARCHAR(255) NULL）、type（ENUM('word', 'phrase') NOT NULL）、status（ENUM('memorizing', 'mastered') NOT NULL）、match_key（MEDIUMTEXT NOT NULL）、match_key_hash（BINARY(32) GENERATED ALWAYS AS (UNHEX(SHA2(match_key, 256))) STORED NOT NULL）、lemma（VARCHAR(512) NULL）、sort_key（MEDIUMTEXT NULL），主鍵 (id)，唯一鍵 uk_vocabulary_entries_language_key (language, match_key_hash)，索引 ix_vocabulary_entries_language_type_sort (language, type, sort_key(191)) 與 ix_vocabulary_entries_language_status (language, status)，檢查約束 ck_vocabulary_entries_no_translation（translation IS NOT NULL OR translation_language IS NULL）。
4. 建立 example_sentences：欄位 id（BIGINT NOT NULL AUTO_INCREMENT）、entry_id（BIGINT NOT NULL）、original（MEDIUMTEXT NOT NULL）、original_hash（BINARY(32) GENERATED ALWAYS AS (UNHEX(SHA2(original, 256))) STORED NOT NULL）、created_at（DATETIME(6) NOT NULL），主鍵 (id)，唯一鍵 uk_example_sentences_entry_original (entry_id, original_hash)，外鍵 fk_example_sentences_entry_id 參照 vocabulary_entries.id（ON DELETE CASCADE）。
5. 建立 study_time_records：欄位 id（BINARY(16) NOT NULL）、language（VARCHAR(3) NOT NULL）、local_date（DATE NOT NULL）、started_at（DATETIME(6) NOT NULL）、duration_ms（BIGINT NOT NULL），主鍵 (id)，索引 ix_study_time_records_language_date (language, local_date, duration_ms)，檢查約束 ck_study_time_records_duration（duration_ms >= 1）。
6. 建立 dictionary_entries：欄位 id（BIGINT NOT NULL AUTO_INCREMENT）、language（VARCHAR(3) NOT NULL）、match_key（VARCHAR(512) NOT NULL）、headword（VARCHAR(512) NOT NULL）、phonetic（VARCHAR(512) NULL）、reading（VARCHAR(512) NULL）、part_of_speech（VARCHAR(255) NULL）、definition（TEXT NOT NULL），主鍵 (id)，索引 ix_dictionary_entries_lookup (language, match_key, id)。
7. 建立 dictionary_inflections：欄位 language（VARCHAR(3) NOT NULL）、match_key（VARCHAR(512) NOT NULL）、lemma（VARCHAR(512) NOT NULL），主鍵 (language, match_key)。

## 既有資料的處理

- 這是第一個 plan，資料庫原本沒有任何資料表，沒有既有資料受影響。
- settings 的唯一一列由步驟 2 插入，母語與當前學習語言為空表示尚未設定與尚未選擇。
- 辭典的內容不由遷移寫入，由後端的一次性匯入命令寫入步驟 6、7 的資料表。
