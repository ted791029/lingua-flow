package linguaflow.database.drivers.shared;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;

/**
 * 以 JDBC 直接讀寫測試資料庫（不經任何 API、服務層與 repository）：每次動作用新的連線並立刻提交，
 * 讓讀到的是資料庫的權威狀態。也保存這個 Example 被資料庫拒絕的寫入，供 Then 句型判定。
 */
@TestComponent
@ScenarioScope
public class DatabaseDriver {

    /** 一次被資料庫拒絕的寫入：攔截到的錯誤，以及寫入前後用來查證沒有寫入的列數與內容。 */
    public record Rejection(Throwable error, long rowsBefore, RowCount recount, String contentBefore,
            Content reread) {
    }

    /** 以新的連線讀取這次要寫的那一列目前的內容；沒有這一列時為 null。 */
    @FunctionalInterface
    public interface Content {
        String read() throws SQLException;
    }

    /** 以新的連線讀取某個條件下的列數。 */
    @FunctionalInterface
    public interface RowCount {
        long read() throws SQLException;
    }

    /** 對資料庫的一次寫入；錯誤交給呼叫者處理。 */
    @FunctionalInterface
    public interface Write {
        void run(Connection connection) throws SQLException;
    }

    private final DataSource dataSource;
    private final String userSchema;
    private Rejection rejection;

    public DatabaseDriver(DataSource dataSource, @Value("${spring.flyway.placeholders.user_schema}") String userSchema) {
        this.dataSource = dataSource;
        this.userSchema = userSchema;
    }

    public String userSchema() {
        return userSchema;
    }

    /** 清空使用者資料（Flyway 遷移已建立空的測試資料庫），設定的唯一一列維持遷移建立時的空值。 */
    public void clearUserData() throws SQLException {
        execute("DELETE FROM " + userSchema + ".example_sentences");
        execute("DELETE FROM " + userSchema + ".vocabulary_entries");
        execute("DELETE FROM " + userSchema + ".study_time_records");
        execute("DELETE FROM " + userSchema + ".shadowing_records");
        execute("DELETE FROM " + userSchema + ".voice_choices");
        execute("UPDATE " + userSchema + ".settings SET native_language = NULL, learning_language = NULL WHERE id = 1");
    }

    public void execute(String sql) throws SQLException {
        try (Connection connection = dataSource.getConnection(); Statement statement = connection.createStatement()) {
            statement.execute(sql);
        }
    }

    /** 以新的連線執行寫入並提交。 */
    public void write(Write write) throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            connection.setAutoCommit(false);
            try {
                write.run(connection);
                connection.commit();
            } catch (SQLException | RuntimeException e) {
                connection.rollback();
                throw e;
            }
        }
    }

    /** 以新的連線讀取單一數字（例如列數）。 */
    public long queryLong(String sql, Object... parameters) throws SQLException {
        try (Connection connection = dataSource.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < parameters.length; i++) {
                statement.setObject(i + 1, parameters[i]);
            }
            try (ResultSet rows = statement.executeQuery()) {
                rows.next();
                return rows.getLong(1);
            }
        }
    }

    /** 寫入前記下列數並寫入；預期被資料庫拒絕，攔截錯誤保存起來。 */
    public void attemptRejectedWrite(RowCount recount, Write write) throws SQLException {
        attemptRejectedWrite(recount, () -> null, write);
    }

    /** 寫入前記下列數與那一列的內容並寫入；預期被資料庫拒絕，攔截錯誤保存起來。 */
    public void attemptRejectedWrite(RowCount recount, Content reread, Write write) throws SQLException {
        long before = recount.read();
        String contentBefore = reread.read();
        Throwable error = null;
        try {
            write(write);
        } catch (SQLException | RuntimeException e) {
            error = e;
        }
        rejection = new Rejection(error, before, recount, contentBefore, reread);
    }

    /** 這個 Example 最近一次被拒絕的寫入。 */
    public Rejection rejection() {
        if (rejection == null) {
            throw new IllegalStateException("這個 Example 還沒有嘗試過預期被拒絕的寫入");
        }
        return rejection;
    }
}
