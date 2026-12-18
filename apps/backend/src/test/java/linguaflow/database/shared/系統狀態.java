package linguaflow.database.shared;

import java.sql.SQLException;

import io.cucumber.java.en.Given;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;
import linguaflow.database.drivers.modules.學習時間.StudyTimeTableDriver;
import linguaflow.database.drivers.shared.DatabaseDriver;

public class 系統狀態 {

    private final DatabaseDriver database;
    private final VocabularyTableDriver vocabulary;
    private final StudyTimeTableDriver studyTime;

    public 系統狀態(DatabaseDriver database, VocabularyTableDriver vocabulary, StudyTimeTableDriver studyTime) {
        this.database = database;
        this.vocabulary = vocabulary;
        this.studyTime = studyTime;
    }

    @Given("系統處於 {string}")
    public void 系統處於(String 前置狀態) throws SQLException {
        switch (前置狀態) {
            // Flyway 遷移已建立空的測試資料庫；單字庫是空的不寫入任何列
            case "單字庫是空的" -> database.clearUserData();
            // 英文單字 apple（記憶中、沒有翻譯），兩句例句（管理單字庫.feature 起點句上方的 `# 預設值：` 註解）
            case "已有一筆附例句的單字" -> {
                database.clearUserData();
                vocabulary.writeEntry("en", "apple");
                vocabulary.writeExample("apple", "I ate an apple.");
                vocabulary.writeExample("apple", "An apple a day keeps the doctor away.");
            }
            // 英文，觀看當天 2026-11-27，計入 10 分鐘的「紀錄一」（學習時間.feature 起點句上方的 `# 預設值：` 註解）
            case "已有一筆學習時間紀錄" -> {
                database.clearUserData();
                studyTime.writeRecord("紀錄一");
            }
            default -> throw new IllegalArgumentException("尚未支援的前置狀態：" + 前置狀態);
        }
    }
}
