package linguaflow.shadowing.adapter;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.shadowing.application.port.ShadowingHistory;

@Repository
class JdbcShadowingHistory implements ShadowingHistory {

    private final JdbcTemplate jdbc;
    private final String schema;

    JdbcShadowingHistory(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.schema = schema;
    }

    @Override
    public long totalCount(String language) {
        Long count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM " + schema + ".shadowing_records WHERE language = ?", Long.class, language);
        return count == null ? 0 : count;
    }

    @Override
    public long countIn(String language, LocalDate from, LocalDate to) {
        Long count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM " + schema
                        + ".shadowing_records WHERE language = ? AND local_date BETWEEN ? AND ?",
                Long.class, language, java.sql.Date.valueOf(from), java.sql.Date.valueOf(to));
        return count == null ? 0 : count;
    }
}
