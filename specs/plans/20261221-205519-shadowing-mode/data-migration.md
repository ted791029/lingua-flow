# 資料庫遷移：20261221-205519-shadowing-mode

## 遷移步驟

1. 在使用者資料的 schema linguaflow 建立 shadowing_records（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 id（BINARY(16) NOT NULL）、language（VARCHAR(3) NOT NULL）、local_date（DATE NOT NULL），主鍵 (id)，索引 ix_shadowing_records_language_date (language, local_date)。

## 既有資料的處理

- shadowing_records 是新的資料表，沒有既有資料；既有的 settings、vocabulary_entries、example_sentences、study_time_records 與辭典的資料表沒有異動，資料不受影響。
