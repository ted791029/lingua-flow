package linguaflow.database.drivers.modules.學習時間;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.shared.DatabaseDriver;

/** 學習時間紀錄資料表的寫入與查證。 */
@TestComponent
@ScenarioScope
public class StudyTimeTableDriver {

    private static final LocalDate WATCHED_ON = LocalDate.of(2026, 11, 27);
    private static final long TEN_MINUTES_MS = 10L * 60 * 1000;

    private final DatabaseDriver database;
    /** 這個 Example 寫入的紀錄名稱對應的固定 UUID。 */
    private final Map<String, UUID> recordIds = new HashMap<>();

    public StudyTimeTableDriver(DatabaseDriver database) {
        this.database = database;
    }

    /** 起點句：寫入一筆英文的紀錄，觀看當天 2026-11-27，計入 10 分鐘。 */
    public void writeRecord(String name) throws SQLException {
        UUID id = recordId(name);
        database.write(connection -> insertRecord(connection, id));
    }

    /** 同一筆紀錄重送：先讀列數與時間總和，預期被資料庫拒絕。 */
    public void attemptDuplicate(String name) throws SQLException {
        UUID id = recordId(name);
        database.attemptRejectedWrite(this::fingerprint, connection -> insertRecord(connection, id));
    }

    /** 列數與 duration_ms 總和合成的一個數字，兩者任一改變都會不同。 */
    private long fingerprint() throws SQLException {
        return database.queryLong("SELECT COUNT(*) * 1000000000000 + COALESCE(SUM(duration_ms), 0) FROM "
                + database.userSchema() + ".study_time_records");
    }

    private UUID recordId(String name) {
        return recordIds.computeIfAbsent(name, key -> UUID.nameUUIDFromBytes(key.getBytes(StandardCharsets.UTF_8)));
    }

    private void insertRecord(Connection connection, UUID id) throws SQLException {
        String sql = "INSERT INTO " + database.userSchema()
                + ".study_time_records (id, language, local_date, started_at, duration_ms) VALUES (?, 'en', ?, ?, ?)";
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setBytes(1, ByteBuffer.allocate(16).putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array());
            statement.setObject(2, WATCHED_ON);
            statement.setTimestamp(3, Timestamp.valueOf(LocalDateTime.of(WATCHED_ON, java.time.LocalTime.NOON)));
            statement.setLong(4, TEN_MINUTES_MS);
            statement.executeUpdate();
        }
    }
}
