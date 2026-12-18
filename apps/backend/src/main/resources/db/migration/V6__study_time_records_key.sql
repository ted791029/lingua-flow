-- 同一筆學習時間紀錄只能存一次：以紀錄識別碼為主鍵去重（NFR-007；R-13）。
-- 先清掉重複識別碼的列（只留其中一筆），避免既有資料讓主鍵建立失敗。
DELETE r FROM `${user_schema}`.study_time_records r
    JOIN `${user_schema}`.study_time_records keep
      ON keep.id = r.id AND (keep.started_at, keep.duration_ms) < (r.started_at, r.duration_ms);

ALTER TABLE `${user_schema}`.study_time_records
    ADD PRIMARY KEY (id),
    ADD INDEX ix_study_time_records_language_date (language, local_date, duration_ms),
    ADD CONSTRAINT ck_study_time_records_duration CHECK (duration_ms >= 1);
