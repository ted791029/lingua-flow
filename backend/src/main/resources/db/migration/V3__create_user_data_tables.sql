-- 欄位先建立；唯一鍵、外鍵、索引、檢查約束與 study_time_records 的主鍵由資料庫端點的 Phase 加入（data-migration.md 步驟 3 至 5）。
CREATE TABLE `${user_schema}`.vocabulary_entries (
    id BIGINT NOT NULL AUTO_INCREMENT,
    language VARCHAR(3) NOT NULL,
    text MEDIUMTEXT NOT NULL,
    translation MEDIUMTEXT NULL,
    translation_language VARCHAR(255) NULL,
    type ENUM('word', 'phrase') NOT NULL,
    status ENUM('memorizing', 'mastered') NOT NULL,
    match_key MEDIUMTEXT NOT NULL,
    match_key_hash BINARY(32) GENERATED ALWAYS AS (UNHEX(SHA2(match_key, 256))) STORED NOT NULL,
    lemma VARCHAR(512) NULL,
    sort_key MEDIUMTEXT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB;

CREATE TABLE `${user_schema}`.example_sentences (
    id BIGINT NOT NULL AUTO_INCREMENT,
    entry_id BIGINT NOT NULL,
    original MEDIUMTEXT NOT NULL,
    original_hash BINARY(32) GENERATED ALWAYS AS (UNHEX(SHA2(original, 256))) STORED NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB;

CREATE TABLE `${user_schema}`.study_time_records (
    id BINARY(16) NOT NULL,
    language VARCHAR(3) NOT NULL,
    local_date DATE NOT NULL,
    started_at DATETIME(6) NOT NULL,
    duration_ms BIGINT NOT NULL
) ENGINE = InnoDB;
