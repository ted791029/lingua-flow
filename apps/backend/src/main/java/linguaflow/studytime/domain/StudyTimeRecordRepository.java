package linguaflow.studytime.domain;

/** 學習時間紀錄的儲存。 */
public interface StudyTimeRecordRepository {

    /** 識別碼還沒有紀錄時存入；已有同一識別碼的紀錄時維持原樣。 */
    void saveIfAbsent(StudyTimeRecord record);
}
