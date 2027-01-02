package linguaflow.database.shared;

import java.sql.SQLException;

import io.cucumber.java.en.Given;
import linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver;
import linguaflow.database.drivers.modules.介面語言.InterfaceTextTableDriver.TextKey;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;
import linguaflow.database.drivers.modules.發音.VoiceChoiceTableDriver;
import linguaflow.database.drivers.modules.學習時間.StudyTimeTableDriver;
import linguaflow.database.drivers.modules.跟讀句數.ShadowingTableDriver;
import linguaflow.database.drivers.modules.複習.ReviewTableDriver;
import linguaflow.database.drivers.shared.DatabaseDriver;

public class 系統狀態 {

    private final DatabaseDriver database;
    private final VocabularyTableDriver vocabulary;
    private final StudyTimeTableDriver studyTime;

    private final ShadowingTableDriver shadowing;
    private final InterfaceTextTableDriver interfaceTexts;
    private final ReviewTableDriver review;
    private final VoiceChoiceTableDriver voiceChoices;

    public 系統狀態(DatabaseDriver database, VocabularyTableDriver vocabulary, StudyTimeTableDriver studyTime,
            ShadowingTableDriver shadowing, InterfaceTextTableDriver interfaceTexts, ReviewTableDriver review,
            VoiceChoiceTableDriver voiceChoices) {
        this.voiceChoices = voiceChoices;
        this.review = review;
        this.interfaceTexts = interfaceTexts;
        this.shadowing = shadowing;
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
            // 英文，跟讀當天 2026-12-21 的「紀錄一」（跟讀句數.feature 起點句上方的 `# 預設值：` 註解）
            case "已有一筆跟讀紀錄" -> {
                database.clearUserData();
                shadowing.writeRecord("紀錄一");
            }
            // 只有法文的選單文字「首頁」是 Accueil（匯入介面翻譯.feature 起點句上方的 `# 預設值：` 註解）
            case "已有一段介面翻譯" -> {
                interfaceTexts.restoreToMigrated();
                interfaceTexts.writeText(new TextKey("fr", "website.nav.home"), "Accueil");
            }
            // 英文單字 apple（記憶中、沒有翻譯與例句），2026-12-24 複習過一次並記得（翻卡複習.feature 的 `# 預設值：` 註解）
            case "已有一筆複習進度" -> {
                database.clearUserData();
                vocabulary.writeEntry("en", "apple");
                review.writeProgress("apple");
            }
            // 英文已選擇語音 "Hazel"（database/選擇語音.feature 起點句上方的 `# 預設值：` 註解）
            case "已有一筆語音選擇" -> {
                database.clearUserData();
                voiceChoices.writeChoice("en", "Hazel");
            }
            default -> throw new IllegalArgumentException("尚未支援的前置狀態：" + 前置狀態);
        }
    }
}
