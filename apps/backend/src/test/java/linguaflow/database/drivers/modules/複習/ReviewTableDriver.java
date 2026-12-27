package linguaflow.database.drivers.modules.複習;

import java.nio.ByteBuffer;
import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.modules.單字庫.VocabularyTableDriver;
import linguaflow.database.drivers.shared.DatabaseDriver;

/** 複習進度資料表的寫入與查證（20261225-153844/R-02、R-05）。 */
@TestComponent
@ScenarioScope
public class ReviewTableDriver {

    private final DatabaseDriver database;
    private final VocabularyTableDriver vocabulary;

    public ReviewTableDriver(DatabaseDriver database, VocabularyTableDriver vocabulary) {
        this.database = database;
        this.vocabulary = vocabulary;
    }

    /** 新增一筆合法的進度：2026-12-24 第一次複習並選擇「記得」，1 天後再出現。 */
    public void writeProgress(String entryText) throws SQLException {
        long entryId = vocabulary.entryId(entryText);
        database.write(connection -> {
            int inserted = insert(connection, entryId);
            if (inserted != 1) {
                throw new IllegalStateException("新增複習進度應恰好一列，實際 " + inserted);
            }
        });
    }

    /** 再寫入一份進度：先確認已有一份，預期被資料庫拒絕。 */
    public void attemptRejectedProgress(String entryText) throws SQLException {
        long entryId = vocabulary.entryId(entryText);
        if (progressCount(entryText) != 1) {
            throw new IllegalStateException(entryText + " 必須已有一份複習進度");
        }
        database.attemptRejectedWrite(() -> progressCount(entryText), connection -> insert(connection, entryId));
    }

    /** 把連續次數改成指定的值並清掉忘記的時刻，預期被資料庫拒絕；查證的值是寫入前的連續次數。 */
    public void attemptRejectedStreak(String entryText, int streak) throws SQLException {
        long entryId = vocabulary.entryId(entryText);
        if (streak(entryId) == streak) {
            throw new IllegalStateException("要寫入的次數和目前相同：" + streak);
        }
        database.attemptRejectedWrite(() -> streak(entryId), connection -> {
            try (PreparedStatement statement = connection.prepareStatement("UPDATE " + database.userSchema()
                    + ".review_progress SET streak = ?, forgotten_at = NULL WHERE entry_id = ?")) {
                statement.setInt(1, streak);
                statement.setLong(2, entryId);
                statement.executeUpdate();
            }
        });
    }

    public long progressCount(String entryText) throws SQLException {
        return database.queryLong(
                "SELECT COUNT(*) FROM " + database.userSchema() + ".review_progress WHERE entry_id = ?",
                vocabulary.entryId(entryText));
    }

    private long streak(long entryId) throws SQLException {
        return database.queryLong(
                "SELECT streak FROM " + database.userSchema() + ".review_progress WHERE entry_id = ?", entryId);
    }

    private int insert(Connection connection, long entryId) throws SQLException {
        String sql = "INSERT INTO " + database.userSchema() + ".review_progress"
                + " (entry_id, streak, due_date, forgotten_at, first_reviewed_on, answer_count, last_answer_id)"
                + " VALUES (?, 1, ?, NULL, ?, 1, ?)";
        UUID answerId = UUID.randomUUID();
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, entryId);
            statement.setDate(2, Date.valueOf(LocalDate.of(2026, 12, 25)));
            statement.setDate(3, Date.valueOf(LocalDate.of(2026, 12, 24)));
            statement.setBytes(4, ByteBuffer.allocate(16).putLong(answerId.getMostSignificantBits())
                    .putLong(answerId.getLeastSignificantBits()).array());
            return statement.executeUpdate();
        }
    }
}
