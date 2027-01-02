-- plan 20261230-233556-panel-pronunciation：發音與標音
-- 遷移步驟 1：在 ${user_schema} 建立 voice_choices（每種學習語言選的語音，沒有列就是「自動」）

CREATE TABLE `${user_schema}`.voice_choices (
    language VARCHAR(3) NOT NULL,
    voice_id VARCHAR(512) NOT NULL,
    voice_name VARCHAR(512) NOT NULL,
    PRIMARY KEY (language),
    CONSTRAINT ck_voice_choices_voice_id CHECK (voice_id <> ''),
    CONSTRAINT ck_voice_choices_voice_name CHECK (voice_name <> '')
) ENGINE = InnoDB;
