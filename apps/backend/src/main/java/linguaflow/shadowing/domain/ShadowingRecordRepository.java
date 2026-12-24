package linguaflow.shadowing.domain;

/** 跟讀紀錄的儲存。 */
public interface ShadowingRecordRepository {

    /** 識別碼還沒有紀錄時存入；已有同一識別碼的紀錄時維持原樣。 */
    void saveIfAbsent(ShadowingRecord record);
}
