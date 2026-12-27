-- 單字庫項目的複習進度；沒有列的「記憶中」項目就是新卡（20261225-153844/R-02、R-05；data-migration.md 步驟 1）。
CREATE TABLE `${user_schema}`.review_progress (
    entry_id BIGINT NOT NULL,
    streak INT NOT NULL,
    due_date DATE NOT NULL,
    forgotten_at DATETIME(6) NULL,
    first_reviewed_on DATE NOT NULL,
    answer_count INT NOT NULL,
    last_answer_id BINARY(16) NOT NULL,
    PRIMARY KEY (entry_id),
    CONSTRAINT fk_review_progress_entry_id FOREIGN KEY (entry_id)
        REFERENCES `${user_schema}`.vocabulary_entries (id) ON DELETE CASCADE,
    CONSTRAINT ck_review_progress_streak CHECK (streak >= 0),
    CONSTRAINT ck_review_progress_answer_count CHECK (answer_count >= 1),
    CONSTRAINT ck_review_progress_forgotten CHECK ((streak = 0) = (forgotten_at IS NOT NULL))
) ENGINE = InnoDB;
