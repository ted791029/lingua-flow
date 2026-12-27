package linguaflow.vocabulary.adapter.review;

import java.nio.ByteBuffer;
import java.sql.Date;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import linguaflow.vocabulary.domain.review.ReviewProgress;
import linguaflow.vocabulary.domain.review.ReviewProgressRepository;

/** 資料表 {@code review_progress}；{@code forgotten_at} 以 UTC 保存（20261225-153844/R-01）。 */
@Repository
class JdbcReviewProgressRepository implements ReviewProgressRepository {

    private static final String COLUMNS =
            "entry_id, streak, due_date, forgotten_at, first_reviewed_on, answer_count, last_answer_id";

    private final JdbcTemplate jdbc;
    private final String table;

    JdbcReviewProgressRepository(JdbcTemplate jdbc, @Value("${spring.flyway.placeholders.user_schema}") String schema) {
        this.jdbc = jdbc;
        this.table = schema + ".review_progress";
    }

    @Override
    public Optional<ReviewProgress> findByEntryId(long entryId) {
        return jdbc.query("SELECT " + COLUMNS + " FROM " + table + " WHERE entry_id = ?",
                (rows, index) -> toDomain(rows), entryId).stream().findFirst();
    }

    @Override
    public Map<Long, ReviewProgress> findByEntryIds(Collection<Long> entryIds) {
        if (entryIds.isEmpty()) {
            return Map.of();
        }
        String marks = String.join(", ", Collections.nCopies(entryIds.size(), "?"));
        return jdbc.query("SELECT " + COLUMNS + " FROM " + table + " WHERE entry_id IN (" + marks + ")",
                (rows, index) -> toDomain(rows), entryIds.toArray()).stream()
                .collect(Collectors.toMap(ReviewProgress::entryId, Function.identity()));
    }

    @Override
    public void save(ReviewProgress progress) {
        Timestamp forgottenAt = progress.getForgottenAt() == null ? null
                : Timestamp.valueOf(LocalDateTime.ofInstant(progress.getForgottenAt(), ZoneOffset.UTC));
        jdbc.update("INSERT INTO " + table + " (" + COLUMNS + ") VALUES (?, ?, ?, ?, ?, ?, ?) AS saved"
                + " ON DUPLICATE KEY UPDATE streak = saved.streak, due_date = saved.due_date,"
                + " forgotten_at = saved.forgotten_at, answer_count = saved.answer_count,"
                + " last_answer_id = saved.last_answer_id",
                progress.entryId(), progress.streak(), Date.valueOf(progress.getDueDate()), forgottenAt,
                Date.valueOf(progress.firstReviewedOn()), progress.answerCount(), bytes(progress.lastAnswerId()));
    }

    @Override
    public void deleteByEntryId(long entryId) {
        jdbc.update("DELETE FROM " + table + " WHERE entry_id = ?", entryId);
    }

    private static ReviewProgress toDomain(ResultSet rows) throws SQLException {
        Timestamp forgottenAt = rows.getTimestamp("forgotten_at");
        Instant forgotten = forgottenAt == null ? null : forgottenAt.toLocalDateTime().toInstant(ZoneOffset.UTC);
        ByteBuffer id = ByteBuffer.wrap(rows.getBytes("last_answer_id"));
        return new ReviewProgress(rows.getLong("entry_id"), rows.getInt("streak"),
                rows.getDate("due_date").toLocalDate(), forgotten, rows.getDate("first_reviewed_on").toLocalDate(),
                rows.getInt("answer_count"), new UUID(id.getLong(), id.getLong()));
    }

    private static byte[] bytes(UUID id) {
        return ByteBuffer.allocate(16).putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits()).array();
    }
}
