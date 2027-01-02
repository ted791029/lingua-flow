-- plan 20261230-233556-panel-pronunciation：發音與標音
-- 遷移步驟 2：在 ${dict_schema} 建立 transcriptions（查表取得的標音，一段文字的一種念法一列）

CREATE TABLE `${dict_schema}`.transcriptions (
    language VARCHAR(3) NOT NULL,
    match_key VARCHAR(512) NOT NULL,
    position SMALLINT NOT NULL,
    reading VARCHAR(512) NOT NULL,
    label VARCHAR(16) NULL,
    PRIMARY KEY (language, match_key, position),
    CONSTRAINT ck_transcriptions_position CHECK (position >= 1),
    CONSTRAINT ck_transcriptions_reading CHECK (reading <> ''),
    CONSTRAINT ck_transcriptions_label
        CHECK (label IS NULL OR label IN ('present', 'past', 'noun', 'verb', 'adjective', 'adverb'))
) ENGINE = InnoDB;
