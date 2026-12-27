-- 單字庫項目的加入日期，用來計算當天加入的個數；既有的列為空、不補值（20261225-153844/R-04；data-migration.md 步驟 2）。
ALTER TABLE `${user_schema}`.vocabulary_entries
    ADD COLUMN added_on DATE NULL,
    ALGORITHM = INSTANT;
