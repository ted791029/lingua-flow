package linguaflow.shadowing.adapter;

import java.nio.ByteBuffer;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.shadowing.domain.ShadowingRecord;
import linguaflow.shadowing.domain.ShadowingRecordRepository;

@Repository
class JdbcShadowingRecordRepository implements ShadowingRecordRepository {

    private final JdbcTemplate jdbc;
    private final String schema;

    JdbcShadowingRecordRepository(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.schema = schema;
    }

    @Override
    public void saveIfAbsent(ShadowingRecord record) {
        // 主鍵是紀錄識別碼：重送同一筆時 INSERT IGNORE 不寫入，也不報錯
        jdbc.update("INSERT IGNORE INTO " + schema + ".shadowing_records (id, language, local_date) VALUES (?, ?, ?)",
                bytes(record.getId()), record.getLanguage().primary(), java.sql.Date.valueOf(record.getDate()));
    }

    private static byte[] bytes(UUID id) {
        return ByteBuffer.allocate(16).putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
    }
}
