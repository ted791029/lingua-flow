-- plan 20261230-233556-panel-pronunciation：發音與標音
-- 遷移步驟 3：在 ${dict_schema} 建立 transcription_releases（每種語言目前寫入的是哪一份標音資料）

CREATE TABLE `${dict_schema}`.transcription_releases (
    language VARCHAR(3) NOT NULL,
    imported_release VARCHAR(255) NOT NULL,
    PRIMARY KEY (language)
) ENGINE = InnoDB;
