-- plan 20261225-153802-multilingual-ui：多語系介面
-- 遷移步驟 1：在 ${user_schema} 建立 interface_texts（每種語言的介面翻譯，一種語言的一段文字一列）

CREATE TABLE `${user_schema}`.interface_texts (
    language VARCHAR(255) NOT NULL,
    code VARCHAR(255) NOT NULL,
    content MEDIUMTEXT NOT NULL,
    PRIMARY KEY (language, code),
    CONSTRAINT ck_interface_texts_content CHECK (content <> '')
) ENGINE = InnoDB;

-- 遷移步驟 2：在 ${user_schema} 建立 builtin_translation_release（內建翻譯上次匯入的版本），只有一列

CREATE TABLE `${user_schema}`.builtin_translation_release (
    id TINYINT NOT NULL,
    imported_release VARCHAR(255) NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_builtin_translation_release_single_row CHECK (id = 1)
) ENGINE = InnoDB;

INSERT INTO `${user_schema}`.builtin_translation_release (id, imported_release) VALUES (1, NULL);
