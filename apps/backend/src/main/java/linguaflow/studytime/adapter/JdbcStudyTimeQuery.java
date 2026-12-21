package linguaflow.studytime.adapter;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.studytime.application.port.StudyTimeQuery;

@Repository
class JdbcStudyTimeQuery implements StudyTimeQuery {

    private final JdbcTemplate jdbc;
    private final String schema;

    JdbcStudyTimeQuery(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.schema = schema;
    }

    @Override
    public long total(String language) {
        Long total = jdbc.queryForObject(
                "SELECT COALESCE(SUM(duration_ms), 0) FROM " + schema + ".study_time_records WHERE language = ?",
                Long.class, language);
        return total == null ? 0 : total;
    }

    @Override
    public Summary summarize(String language, LocalDate from, LocalDate to) {
        return jdbc.queryForObject(
                "SELECT COUNT(*) AS records, COALESCE(SUM(duration_ms), 0) AS total FROM " + schema
                        + ".study_time_records WHERE language = ? AND local_date BETWEEN ? AND ?",
                (rows, index) -> new Summary(rows.getLong("records") > 0, rows.getLong("total")),
                language, java.sql.Date.valueOf(from), java.sql.Date.valueOf(to));
    }
}
