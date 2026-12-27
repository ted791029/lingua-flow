package linguaflow.database.drivers.modules.單字庫;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.shared.DatabaseDriver;
import linguaflow.shared.domain.MatchKey;

/** 單字庫項目與例句資料表的寫入與查證；`match_key_hash` 與 `original_hash` 是資料庫產生的欄位，不寫入。 */
@TestComponent
@ScenarioScope
public class VocabularyTableDriver {

    private final DatabaseDriver database;
    /** 這個 Example 寫入的單字庫項目文字對應的 vocabulary_entries.id。 */
    private final Map<String, Long> entryIds = new HashMap<>();
    /** 直接刪除項目前，該項目的例句列數。 */
    private final Map<String, Long> examplesBeforeDelete = new HashMap<>();

    public VocabularyTableDriver(DatabaseDriver database) {
        this.database = database;
    }

    /** 新增一筆單字（記憶中），回傳新列的 id；比對鍵依 20261125-220826/R-04 由文字算出。 */
    public long insertEntry(Connection connection, String language, String text) throws SQLException {
        String key = MatchKey.of(text).value();
        String sql = "INSERT INTO " + database.userSchema() + ".vocabulary_entries"
                + " (language, text, type, status, match_key, lemma, sort_key) VALUES (?, ?, 'word', 'memorizing', ?, NULL, ?)";
        try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, language);
            statement.setString(2, text);
            statement.setString(3, key);
            // 日文的 sort_key 為 NULL，其他語言同 match_key
            statement.setString(4, "ja".equals(language) ? null : key);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                keys.next();
                return keys.getLong(1);
            }
        }
    }

    public void writeEntry(String language, String text) throws SQLException {
        long[] id = new long[1];
        database.write(connection -> id[0] = insertEntry(connection, language, text));
        entryIds.putIfAbsent(text, id[0]);
    }

    /** 再寫入同一語言的單字：先讀該語言的列數，預期被資料庫拒絕。 */
    public void attemptRejectedEntry(String language, String text) throws SQLException {
        database.attemptRejectedWrite(
                () -> database.queryLong(
                        "SELECT COUNT(*) FROM " + database.userSchema() + ".vocabulary_entries WHERE language = ?",
                        language),
                connection -> insertEntry(connection, language, text));
    }

    public void writeExample(String entryText, String original) throws SQLException {
        database.write(connection -> insertExample(connection, entryId(entryText), original));
    }

    /** 再寫入同一項目的例句：先讀該項目的例句列數，預期被資料庫拒絕。 */
    public void attemptRejectedExample(String entryText, String original) throws SQLException {
        long entryId = entryId(entryText);
        database.attemptRejectedWrite(
                () -> database.queryLong(
                        "SELECT COUNT(*) FROM " + database.userSchema() + ".example_sentences WHERE entry_id = ?",
                        entryId),
                connection -> insertExample(connection, entryId, original));
    }

    /** 直接刪除項目那一列（不刪例句）：先確認它有例句，保存項目 id 與刪除前的例句列數。 */
    public void deleteEntryDirectly(String text) throws SQLException {
        long id = entryId(text);
        long before = database.queryLong(
                "SELECT COUNT(*) FROM " + database.userSchema() + ".example_sentences WHERE entry_id = ?", id);
        if (before <= 0) {
            throw new IllegalStateException("刪除前項目 " + text + " 必須有例句");
        }
        examplesBeforeDelete.put(text, before);
        database.write(connection -> {
            try (PreparedStatement statement = connection.prepareStatement(
                    "DELETE FROM " + database.userSchema() + ".vocabulary_entries WHERE id = ?")) {
                statement.setLong(1, id);
                statement.executeUpdate();
            }
        });
    }

    public long examplesBeforeDelete(String text) {
        Long before = examplesBeforeDelete.get(text);
        if (before == null) {
            throw new IllegalStateException("這個 Example 還沒有直接刪除過單字庫項目 " + text);
        }
        return before;
    }

    public boolean entryExists(String text) throws SQLException {
        return database.queryLong(
                "SELECT COUNT(*) FROM " + database.userSchema() + ".vocabulary_entries WHERE id = ?", entryId(text)) > 0;
    }

    public long exampleCount(String text) throws SQLException {
        return database.queryLong(
                "SELECT COUNT(*) FROM " + database.userSchema() + ".example_sentences WHERE entry_id = ?",
                entryId(text));
    }

    private void insertExample(Connection connection, long entryId, String original) throws SQLException {
        String sql = "INSERT INTO " + database.userSchema() + ".example_sentences (entry_id, original, created_at)"
                + " VALUES (?, ?, ?)";
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, entryId);
            statement.setString(2, original);
            statement.setTimestamp(3, Timestamp.from(Instant.now()));
            statement.executeUpdate();
        }
    }

    /** 這個 Example 寫入的項目識別。 */
    public long entryId(String text) {
        Long id = entryIds.get(text);
        if (id == null) {
            throw new IllegalStateException("單字庫項目 " + text + " 必須已在這個 Example 寫入");
        }
        return id;
    }
}
