# 資料庫端 DSL

## Given 句型

差異句：起點句（Background 或 Example 的第一句 Given）只建立起點，之後的 Given 用 When 句型把狀態推進到需要的樣子。step definition 要讓這些句型在 Given 與 When 都能使用；寫在 Given 時只執行動作，不算進「這次操作」，也不更新操作前的快照；失敗時不攔截錯誤，讓測試直接失敗。

| Given 句型 | 範例 | 句型參數 | Data Table 參數 | 測試撰寫語意 |
|---|---|---|---|---|
| `系統處於 {前置狀態}` | 系統處於 {"單字庫是空的"}<br>系統處於 {"已有一筆附例句的單字"}<br>系統處於 {"已有一筆學習時間紀錄"}<br>系統處於 {"已有一筆跟讀紀錄"} | ・**前置狀態** `{前置狀態}`（字串）：起點名稱，只限 單字庫是空的、已有一筆附例句的單字、已有一筆學習時間紀錄、已有一筆跟讀紀錄 | 不支援 | 動作：只寫在 Background 或 Example 的第一句 Given。以 Flyway 遷移建立空的測試資料庫（schema `linguaflow`，`settings` 的唯一一列由遷移建立），再依該 feature 起點句上方的 `# 預設值：` 註解以 JDBC（mysql-connector-j）直接寫入資料表並提交；不呼叫任何 API、不經服務層與 repository。「單字庫是空的」不寫入任何列；「已有一筆附例句的單字」寫入一筆 `vocabulary_entries`（`language` 依用語表的語言標籤、`text` 為註解的文字、`type` 為 `word`、`status` 依註解的狀態寫入 `vocabulary_status` 的值（記憶中為 `memorizing`、已熟練為 `mastered`）、`match_key` 依 20261125-220826/R-04 由文字算出、註解寫明沒有翻譯時 `translation` 與 `translation_language` 為 NULL、`lemma` 為 NULL、`sort_key` 日文為註解文字的平假名讀音（註解沒有寫讀音時為 NULL）、其他語言同 `match_key`），再依註解的順序為它寫入每句 `example_sentences`（`original` 為例句原文、`created_at` 為目前的 UTC 時間）；「已有一筆學習時間紀錄」寫入一筆 `study_time_records`（`id` 為該紀錄名稱對應的固定 UUID 的 16 位元組、`language` 依用語表的語言標籤、`local_date` 為觀看當天、`started_at` 為觀看當天的任一 UTC 時間、`duration_ms` 為計入的分鐘數換成毫秒）；「已有一筆跟讀紀錄」寫入一筆 `shadowing_records`（`id` 為該紀錄名稱對應的固定 UUID 的 16 位元組、`language` 依用語表的語言標籤、`local_date` 為跟讀當天）。`match_key_hash` 與 `original_hash` 是資料庫產生的欄位，不得寫入；其他狀態由 Example 的差異句推進<br>保存：資料庫連線設定、單字庫項目文字對應的 `vocabulary_entries.id`、紀錄名稱對應的 UUID → 給之後所有步驟使用 |
| `已寫入 {語言} 單字庫項目 {文字}` | 已寫入 {"英文"} 單字庫項目 {"apple"} | ・**語言** `{語言}`（字串）：單字歸入的學習語言<br>・**文字** `{文字}`（字串）：單字第一次加入時的文字 | 不支援 | 動作：以 JDBC 直接新增一筆 `vocabulary_entries` 並提交：`language` 為該語言在用語表的語言標籤、`text` 為文字、`type` 為 `word`、`status` 為 `memorizing`、`match_key` 依 20261125-220826/R-04 由文字算出（NFC 正規化、`Locale.ROOT` 轉小寫、連續空白合併）、`lemma` 為 NULL、`sort_key` 日文為 NULL、其他語言同 `match_key`；不寫入 `match_key_hash`；不攔截錯誤<br>保存：文字對應的 `vocabulary_entries.id` → 給之後寫入例句的步驟使用 |
| `已寫入單字庫項目 {文字} 的例句 {例句}` | 已寫入單字庫項目 {"apple"} 的例句 {"I ate an apple."} | ・**文字** `{文字}`（字串）：例句所屬的單字庫項目，必須已在這個 Example 寫入<br>・**例句** `{例句}`（字串）：例句原文 | 不支援 | 動作：以 JDBC 直接新增一筆 `example_sentences` 並提交：`entry_id` 為該文字保存的 `vocabulary_entries.id`、`original` 為例句、`created_at` 為目前的 UTC 時間；不寫入 `original_hash`；不攔截錯誤 |

## When 句型

| When 句型 | 範例 | 句型參數 | Data Table 參數 | 測試撰寫語意 |
|---|---|---|---|---|
| `再寫入 {語言} 單字庫項目 {文字}` | 再寫入 {"英文"} 單字庫項目 {"Apple"} | ・**語言** `{語言}`（字串）：單字歸入的學習語言<br>・**文字** `{文字}`（字串）：這次要寫入的文字，比對文字與既有的一筆相同 | 不支援 | 動作：先以新的資料庫連線讀取 `vocabulary_entries` 中該語言標籤的列數，再以 JDBC 直接新增一筆 `vocabulary_entries` 並提交：`language` 為該語言在用語表的語言標籤、`text` 為文字（保留原本的大小寫）、`match_key` 依 20261125-220826/R-04 由文字算出、其他欄位取合法值，不寫入 `match_key_hash`；預期被資料庫拒絕，攔截錯誤<br>保存：攔截到的錯誤、寫入前該語言的列數 → 給「資料庫拒絕這次寫入，因為 {原因}」 |
| `再寫入單字庫項目 {文字} 的例句 {例句}` | 再寫入單字庫項目 {"apple"} 的例句 {"I ate an apple."} | ・**文字** `{文字}`（字串）：例句所屬的單字庫項目<br>・**例句** `{例句}`（字串）：與該項目既有的例句原文完全相同的原文 | 不支援 | 動作：先以新的資料庫連線讀取 `example_sentences` 中 `entry_id` 為該項目的列數，再以 JDBC 直接新增一筆 `example_sentences` 並提交：`entry_id` 為該文字保存的 `vocabulary_entries.id`、`original` 為例句、其他欄位取合法值，不寫入 `original_hash`；預期被資料庫拒絕，攔截錯誤<br>保存：攔截到的錯誤、寫入前該項目的例句列數 → 給「資料庫拒絕這次寫入，因為 {原因}」 |
| `直接刪除單字庫項目 {文字}` | 直接刪除單字庫項目 {"apple"} | ・**文字** `{文字}`（字串）：要刪除的單字庫項目 | 不支援 | 動作：先以新的資料庫連線讀取 `example_sentences` 中 `entry_id` 為該項目的列數，並確認大於 0；再以 JDBC 只刪除 `vocabulary_entries` 中 `id` 為該項目的那一列並提交，不得自行刪除 `example_sentences`（例句由 `fk_example_sentences_entry_id` 的 ON DELETE CASCADE 連帶刪除）；不攔截錯誤<br>保存：該項目的 `vocabulary_entries.id`、刪除前的例句列數 → 給「單字庫項目 {文字} 的例句已一併刪除」 |
| `再寫入學習時間紀錄 {紀錄}` | 再寫入學習時間紀錄 {"紀錄一"} | ・**紀錄** `{紀錄}`（字串）：已存在的學習時間紀錄名稱 | 不支援 | 動作：先以新的資料庫連線讀取 `study_time_records` 的列數與 `duration_ms` 的總和，再以 JDBC 直接新增一筆 `study_time_records` 並提交：`id` 為該紀錄名稱保存的 UUID、其他欄位與既有的那一筆相同（模擬同一筆紀錄重送）；預期被資料庫拒絕，攔截錯誤<br>保存：攔截到的錯誤、寫入前的列數與 `duration_ms` 總和 → 給「資料庫拒絕這次寫入，因為 {原因}」 |
| `再寫入跟讀紀錄 {紀錄}` | 再寫入跟讀紀錄 {"紀錄一"} | ・**紀錄** `{紀錄}`（字串）：已存在的跟讀紀錄名稱 | 不支援 | 動作：先以新的資料庫連線讀取 `shadowing_records` 的列數，再以 JDBC 直接新增一筆 `shadowing_records` 並提交：`id` 為該紀錄名稱保存的 UUID、其他欄位與既有的那一筆相同（模擬同一筆紀錄重送）；預期被資料庫拒絕，攔截錯誤<br>保存：攔截到的錯誤、寫入前的列數 → 給「資料庫拒絕這次寫入，因為 {原因}」 |

## Then 句型

| Then 句型 | 範例 | 句型參數 | Data Table 參數 | 測試撰寫語意 |
|---|---|---|---|---|
| `資料庫拒絕這次寫入，因為 {原因}` | 資料庫拒絕這次寫入，因為 {"同一語言已有這個單字"}<br>資料庫拒絕這次寫入，因為 {"這句例句已存在"}<br>資料庫拒絕這次寫入，因為 {"這筆學習時間紀錄已存在"}<br>資料庫拒絕這次寫入，因為 {"這筆跟讀紀錄已存在"} | ・**原因** `{原因}`（字串）：被拒絕的業務原因，只限 同一語言已有這個單字、這句例句已存在、這筆學習時間紀錄已存在、這筆跟讀紀錄已存在 | 不支援 | 回應斷言：攔截到的錯誤是 `SQLIntegrityConstraintViolationException`、錯誤碼 1062（重複鍵），並依原因判定違反的鍵：同一語言已有這個單字為 `uk_vocabulary_entries_language_key`；這句例句已存在為 `uk_example_sentences_entry_original`；這筆學習時間紀錄已存在為 `study_time_records` 的主鍵（錯誤訊息的鍵名為 `PRIMARY`）；這筆跟讀紀錄已存在為 `shadowing_records` 的主鍵（錯誤訊息的鍵名為 `PRIMARY`）；沒有錯誤或其他錯誤都算失敗<br>查證斷言：<br>・權威狀態：開新的資料庫連線，同一語言已有這個單字時查 `vocabulary_entries` 該語言標籤的列數等於寫入前的列數；這句例句已存在時查 `example_sentences` 該項目的列數等於寫入前的列數；這筆學習時間紀錄已存在時查 `study_time_records` 的列數與 `duration_ms` 總和都等於寫入前的值；這筆跟讀紀錄已存在時查 `shadowing_records` 的列數等於寫入前的列數 |
| `單字庫項目 {文字} 的例句已一併刪除` | 單字庫項目 {"apple"} 的例句已一併刪除 | ・**文字** `{文字}`（字串）：被刪除的單字庫項目 | 不支援 | 回應斷言：無，因為只刪除項目那一列的動作沒有回傳與例句相關的值（JDBC 回報的影響列數不含外鍵連帶刪除的例句）<br>查證斷言：<br>・權威狀態：開新的資料庫連線，查 `vocabulary_entries` 沒有 `id` 為保存的項目 id 的列，且 `example_sentences` 中 `entry_id` 為該 id 的列數為 0（刪除前的例句列數大於 0） |

## Step 檔對照

每個句型歸屬一個模組與能力。Step 檔路徑相對於專案測試設定中本端點載入的 step 目錄；`shared` 只收不屬於任何模組領域的句型。

| 模組 | 能力 | Step 檔 | 句型 |
|---|---|---|---|
| shared | 系統狀態 | `shared/系統狀態.java` | `系統處於 {前置狀態}` |
| shared | 資料庫約束 | `shared/資料庫約束.java` | `資料庫拒絕這次寫入，因為 {原因}` |
| 單字庫 | 單字庫項目資料表 | `modules/單字庫/單字庫項目資料表.java` | `已寫入 {語言} 單字庫項目 {文字}`<br>`再寫入 {語言} 單字庫項目 {文字}`<br>`直接刪除單字庫項目 {文字}` |
| 單字庫 | 例句資料表 | `modules/單字庫/例句資料表.java` | `已寫入單字庫項目 {文字} 的例句 {例句}`<br>`再寫入單字庫項目 {文字} 的例句 {例句}`<br>`單字庫項目 {文字} 的例句已一併刪除` |
| 學習時間 | 學習時間紀錄資料表 | `modules/學習時間/學習時間紀錄資料表.java` | `再寫入學習時間紀錄 {紀錄}` |
| 跟讀句數 | 跟讀紀錄資料表 | `modules/跟讀句數/跟讀紀錄資料表.java` | `再寫入跟讀紀錄 {紀錄}` |
