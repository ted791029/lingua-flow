# 資料庫遷移：20261225-153802-multilingual-ui

## 遷移步驟

1. 在 schema linguaflow 建立 interface_texts（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 language（VARCHAR(255) NOT NULL）、code（VARCHAR(255) NOT NULL）、content（MEDIUMTEXT NOT NULL），主鍵 (language, code)，檢查約束 ck_interface_texts_content（content <> ''）。
2. 在 schema linguaflow 建立 builtin_translation_release（InnoDB，沿用 schema 的 utf8mb4 與 utf8mb4_bin）：欄位 id（TINYINT NOT NULL）、imported_release（VARCHAR(255) NULL），主鍵 (id)，檢查約束 ck_builtin_translation_release_single_row（id = 1）；建立後插入唯一一列 (id = 1, imported_release = NULL)。

## 既有資料的處理

- 兩張都是新的資料表，沒有既有資料；既有的 settings、vocabulary_entries、example_sentences、study_time_records、shadowing_records 與辭典的資料表沒有異動，資料不受影響。
- 內建翻譯不由遷移寫入。新的與既有的資料庫在遷移後 imported_release 都為空，和產品的版本識別不同，由「更新內建翻譯」的交易寫入 5 種語言的翻譯與版本識別；那筆交易失敗時兩張資料表維持遷移後的內容，下次啟動再試。
