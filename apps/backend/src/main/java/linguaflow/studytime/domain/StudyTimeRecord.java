package linguaflow.studytime.domain;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import linguaflow.shared.domain.Language;

/** 一筆學習時間紀錄：以識別碼區分，同一識別碼只會被存一次；時間計入觀看當天（localDate）。 */
public record StudyTimeRecord(UUID id, Language language, LocalDate localDate, Instant startedAt, long durationMs) {

    /** @throws IllegalArgumentException 欄位缺漏或長度不是正數 */
    public StudyTimeRecord {
        if (id == null || language == null || localDate == null || startedAt == null) {
            throw new IllegalArgumentException("學習時間紀錄的欄位不能缺漏");
        }
        if (durationMs < 1) {
            throw new IllegalArgumentException("學習時間紀錄的長度必須大於 0");
        }
    }

    public LocalDate getDate() {
        return localDate;
    }

    /** 這筆紀錄的長度（毫秒）。 */
    public long getDuration() {
        return durationMs;
    }

    public Language getLanguage() {
        return language;
    }
}
