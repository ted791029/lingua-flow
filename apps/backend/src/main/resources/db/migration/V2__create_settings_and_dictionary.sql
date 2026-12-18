CREATE TABLE `${user_schema}`.settings (
    id TINYINT NOT NULL,
    native_language VARCHAR(255) NULL,
    learning_language VARCHAR(3) NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_settings_single_row CHECK (id = 1)
) ENGINE = InnoDB;

INSERT INTO `${user_schema}`.settings (id, native_language, learning_language) VALUES (1, NULL, NULL);

CREATE TABLE `${dict_schema}`.dictionary_entries (
    id BIGINT NOT NULL AUTO_INCREMENT,
    language VARCHAR(3) NOT NULL,
    match_key VARCHAR(512) NOT NULL,
    headword VARCHAR(512) NOT NULL,
    phonetic VARCHAR(512) NULL,
    reading VARCHAR(512) NULL,
    part_of_speech VARCHAR(255) NULL,
    definition TEXT NOT NULL,
    PRIMARY KEY (id),
    INDEX ix_dictionary_entries_lookup (language, match_key, id)
) ENGINE = InnoDB;

CREATE TABLE `${dict_schema}`.dictionary_inflections (
    language VARCHAR(3) NOT NULL,
    match_key VARCHAR(512) NOT NULL,
    lemma VARCHAR(512) NOT NULL,
    PRIMARY KEY (language, match_key)
) ENGINE = InnoDB;
