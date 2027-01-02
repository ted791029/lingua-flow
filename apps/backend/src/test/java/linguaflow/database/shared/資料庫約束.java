package linguaflow.database.shared;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;

import io.cucumber.java.en.Then;
import linguaflow.database.drivers.shared.DatabaseDriver;
import linguaflow.database.drivers.shared.DatabaseDriver.Rejection;

public class 資料庫約束 {

    private final DatabaseDriver database;

    public 資料庫約束(DatabaseDriver database) {
        this.database = database;
    }

    @Then("資料庫拒絕這次寫入，因為 {string}")
    public void 資料庫拒絕這次寫入(String 原因) throws SQLException {
        Rejection rejection = database.rejection();
        Violation expected = violation(原因);
        // 回應斷言：被拒絕的錯誤是重複鍵或檢查約束，違反的鍵或約束依原因而定
        assertThat(rejection.error()).as("資料庫應該拒絕這次寫入").isInstanceOf(expected.errorType());
        SQLException error = (SQLException) rejection.error();
        assertThat(error.getErrorCode()).isEqualTo(expected.errorCode());
        assertThat(error.getMessage()).contains(expected.name());
        // 查證斷言：開新的連線讀權威狀態，列數與那一列的內容都與寫入前相同
        assertThat(rejection.recount().read()).isEqualTo(rejection.rowsBefore());
        assertThat(rejection.reread().read()).isEqualTo(rejection.contentBefore());
    }

    /** 預期違反的鍵或檢查約束與它的錯誤。 */
    private record Violation(String name, int errorCode, Class<? extends SQLException> errorType) {

        static Violation duplicateKey(String key) {
            return new Violation(key, 1062, SQLIntegrityConstraintViolationException.class);
        }

        static Violation check(String constraint) {
            return new Violation(constraint, 3819, SQLException.class);
        }
    }

    private static Violation violation(String 原因) {
        return switch (原因) {
            case "同一語言已有這個單字" -> Violation.duplicateKey("uk_vocabulary_entries_language_key");
            case "這句例句已存在" -> Violation.duplicateKey("uk_example_sentences_entry_original");
            case "這筆學習時間紀錄已存在", "這筆跟讀紀錄已存在", "這種語言的這段文字已有翻譯", "這個單字庫項目已有複習進度",
                    "這種語言已有選擇的語音" -> Violation.duplicateKey("PRIMARY");
            case "沒有記下忘記的時刻" -> Violation.check("ck_review_progress_forgotten");
            case "介面文字不能是空白" -> Violation.check("ck_interface_texts_content");
            case "內建翻譯的版本紀錄只能有一筆" -> Violation.check("ck_builtin_translation_release_single_row");
            default -> throw new IllegalArgumentException("尚未支援的原因：" + 原因);
        };
    }
}
