package linguaflow.database.drivers.modules.介面語言;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.shared.DatabaseDriver;

/** 介面翻譯的兩張資料表（{@code interface_texts}、{@code builtin_translation_release}）的寫入與查證。 */
@TestComponent
@ScenarioScope
public class InterfaceTextTableDriver {

    /** 資料表的主鍵：語言標籤與代號。 */
    public record TextKey(String language, String code) implements Comparable<TextKey> {
        @Override
        public int compareTo(TextKey other) {
            int byLanguage = language.compareTo(other.language);
            return byLanguage != 0 ? byLanguage : code.compareTo(other.code);
        }
    }

    /** 一次成功的寫入：影響的列數與寫入前的所有列。 */
    public record Written(int affectedRows, Map<TextKey, String> rowsBefore) {
    }

    private final DatabaseDriver database;
    private final String texts;
    private final String release;
    private Written written;

    public InterfaceTextTableDriver(DatabaseDriver database) {
        this.database = database;
        this.texts = database.userSchema() + ".interface_texts";
        this.release = database.userSchema() + ".builtin_translation_release";
    }

    /** 還原成遷移剛建立的內容；載入應用程式時可能已寫入內建翻譯，不假設資料表是空的。 */
    public void restoreToMigrated() throws SQLException {
        database.execute("DELETE FROM " + texts);
        database.execute("DELETE FROM " + release + " WHERE id <> 1");
        database.execute("UPDATE " + release + " SET imported_release = NULL WHERE id = 1");
    }

    /** 起點句：寫入一段介面翻譯。 */
    public void writeText(TextKey key, String content) throws SQLException {
        database.write(connection -> insert(connection, key, content));
    }

    /** 新增一段介面翻譯，保存影響的列數與寫入前的所有列。 */
    public void write(TextKey key, String content) throws SQLException {
        Map<TextKey, String> before = allRows();
        int[] affected = new int[1];
        database.write(connection -> affected[0] = insert(connection, key, content));
        written = new Written(affected[0], before);
    }

    public Written written() {
        if (written == null) {
            throw new IllegalStateException("這個 Example 還沒有寫入選單文字");
        }
        return written;
    }

    /** 新增一段介面翻譯，預期被資料庫拒絕。 */
    public void attemptText(TextKey key, String content) throws SQLException {
        database.attemptRejectedWrite(
                () -> database.queryLong("SELECT COUNT(*) FROM " + texts),
                () -> allRows().get(key),
                connection -> insert(connection, key, content));
    }

    /** 新增第二筆內建翻譯的版本紀錄，預期被資料庫拒絕；識別不用 1，否則先違反的是主鍵。 */
    public void attemptSecondRelease() throws SQLException {
        database.attemptRejectedWrite(
                () -> database.queryLong("SELECT COUNT(*) FROM " + release),
                connection -> {
                    try (PreparedStatement statement = connection.prepareStatement(
                            "INSERT INTO " + release + " (id, imported_release) VALUES (2, NULL)")) {
                        statement.executeUpdate();
                    }
                });
    }

    /** 以新的連線讀 {@code interface_texts} 的所有列。 */
    public Map<TextKey, String> allRows() throws SQLException {
        Map<TextKey, String> rows = new TreeMap<>();
        database.write(connection -> {
            try (PreparedStatement statement = connection.prepareStatement(
                    "SELECT language, code, content FROM " + texts);
                    ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    rows.put(new TextKey(result.getString(1), result.getString(2)), result.getString(3));
                }
            }
        });
        return rows;
    }

    private int insert(Connection connection, TextKey key, String content) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(
                "INSERT INTO " + texts + " (language, code, content) VALUES (?, ?, ?)")) {
            statement.setString(1, key.language());
            statement.setString(2, key.code());
            statement.setString(3, content);
            return statement.executeUpdate();
        }
    }
}
