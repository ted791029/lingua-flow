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
        // 回應斷言：被拒絕的錯誤是重複鍵（錯誤碼 1062），違反的鍵依原因而定
        assertThat(rejection.error()).as("資料庫應該拒絕這次寫入").isInstanceOf(SQLIntegrityConstraintViolationException.class);
        SQLException error = (SQLException) rejection.error();
        assertThat(error.getErrorCode()).isEqualTo(1062);
        assertThat(error.getMessage()).contains(violatedKey(原因));
        // 查證斷言：開新的連線讀權威狀態，列數與寫入前相同
        assertThat(rejection.recount().read()).isEqualTo(rejection.rowsBefore());
    }

    private static String violatedKey(String 原因) {
        return switch (原因) {
            case "同一語言已有這個單字" -> "uk_vocabulary_entries_language_key";
            case "這句例句已存在" -> "uk_example_sentences_entry_original";
            case "這筆學習時間紀錄已存在" -> "PRIMARY";
            case "這筆跟讀紀錄已存在" -> "PRIMARY";
            default -> throw new IllegalArgumentException("尚未支援的原因：" + 原因);
        };
    }
}
