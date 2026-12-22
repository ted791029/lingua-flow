package linguaflow.shadowing.domain;

import java.time.LocalDate;
import java.util.UUID;

import linguaflow.shared.domain.Language;

/** 一筆跟讀紀錄（計入跟讀句數的一句）：以識別碼區分，同一識別碼只會被存一次；計入按「對答案」當天（date）。 */
public record ShadowingRecord(UUID id, Language language, LocalDate date) {

    /** @throws IllegalArgumentException 欄位缺漏 */
    public ShadowingRecord {
        if (id == null || language == null || date == null) {
            throw new IllegalArgumentException("跟讀紀錄的欄位不能缺漏");
        }
    }

    public UUID getId() {
        return id;
    }

    public LocalDate getDate() {
        return date;
    }

    public Language getLanguage() {
        return language;
    }
}
