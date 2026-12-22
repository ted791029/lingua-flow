package linguaflow.database.drivers.modules.跟讀句數;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.database.drivers.shared.DatabaseDriver;

/** 跟讀紀錄資料表的寫入與查證。 */
@TestComponent
@ScenarioScope
public class ShadowingTableDriver {

    private static final LocalDate SHADOWED_ON = LocalDate.of(2026, 12, 21);

    private final DatabaseDriver database;
    /** 這個 Example 寫入的紀錄名稱對應的固定 UUID。 */
    private final Map<String, UUID> recordIds = new HashMap<>();

    public ShadowingTableDriver(DatabaseDriver database) {
        this.database = database;
    }

    /** 起點句：寫入一筆英文、跟讀當天 2026-12-21 的紀錄。 */
    public void writeRecord(String name) throws SQLException {
        UUID id = recordId(name);
        database.write(connection -> insertRecord(connection, id));
    }

    /** 同一筆紀錄重送：先讀列數，預期被資料庫拒絕。 */
    public void attemptDuplicate(String name) throws SQLException {
        UUID id = recordId(name);
        database.attemptRejectedWrite(
                () -> database.queryLong("SELECT COUNT(*) FROM " + database.userSchema() + ".shadowing_records"),
                connection -> insertRecord(connection, id));
    }

    private UUID recordId(String name) {
        return recordIds.computeIfAbsent(name, key -> UUID.nameUUIDFromBytes(key.getBytes(StandardCharsets.UTF_8)));
    }

    private void insertRecord(Connection connection, UUID id) throws SQLException {
        String sql = "INSERT INTO " + database.userSchema()
                + ".shadowing_records (id, language, local_date) VALUES (?, 'en', ?)";
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setBytes(1, ByteBuffer.allocate(16)
                    .putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array());
            statement.setObject(2, SHADOWED_ON);
            statement.executeUpdate();
        }
    }
}
