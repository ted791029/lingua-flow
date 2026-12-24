-- plan 20261221-205519-shadowing-mode：跟讀模式
-- 遷移步驟 1：在 ${user_schema} 建立 shadowing_records（跟讀紀錄）

CREATE TABLE `${user_schema}`.shadowing_records (
    id BINARY(16) NOT NULL,
    language VARCHAR(3) NOT NULL,
    local_date DATE NOT NULL,
    PRIMARY KEY (id),
    INDEX ix_shadowing_records_language_date (language, local_date)
) ENGINE = InnoDB;
