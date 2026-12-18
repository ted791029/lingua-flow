package linguaflow.studytime.adapter;

import java.nio.ByteBuffer;
import java.sql.Timestamp;
import java.time.ZoneOffset;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.studytime.domain.StudyTimeRecord;
import linguaflow.studytime.domain.StudyTimeRecordRepository;

@Repository
class JdbcStudyTimeRecordRepository implements StudyTimeRecordRepository {

    private final JdbcTemplate jdbc;
    private final String schema;

    JdbcStudyTimeRecordRepository(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.schema = schema;
    }

    @Override
    public void saveIfAbsent(StudyTimeRecord record) {
        // 主鍵是紀錄識別碼：重送同一筆時 INSERT IGNORE 不寫入，也不報錯
        jdbc.update("INSERT IGNORE INTO " + schema
                + ".study_time_records (id, language, local_date, started_at, duration_ms) VALUES (?, ?, ?, ?, ?)",
                bytes(record.id()), record.language().primary(), java.sql.Date.valueOf(record.localDate()),
                Timestamp.valueOf(record.startedAt().atOffset(ZoneOffset.UTC).toLocalDateTime()), record.durationMs());
    }

    private static byte[] bytes(UUID id) {
        return ByteBuffer.allocate(16).putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
    }
}
