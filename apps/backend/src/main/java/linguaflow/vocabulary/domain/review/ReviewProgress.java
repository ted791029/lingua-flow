package linguaflow.vocabulary.domain.review;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

/** 一個單字庫項目的複習進度；沒有進度的就是新卡（20261225-153844/FR-005～FR-009）。 */
public final class ReviewProgress {

    /** 連續記得第 1 次起的間隔天數，最後一個也用於之後的每一次（20261225-153844/FR-005）。 */
    private static final int[] INTERVAL_DAYS = {1, 3, 7, 14, 30, 60};

    /** 按「忘記」之後要等多久才優先再出現（20261225-153844/FR-006）。 */
    private static final Duration WAIT_AFTER_FORGOTTEN = Duration.ofMinutes(10);

    /** 連續記得幾次起詢問要不要改成已熟練（20261225-153844/FR-020）。 */
    private static final int MASTERING_STREAK = 6;

    private final long entryId;
    private int streak;
    private LocalDate dueDate;
    private Instant forgottenAt;
    private final LocalDate firstReviewedOn;
    private int answerCount;
    private UUID lastAnswerId;

    /** 由保存的內容重建。 */
    public ReviewProgress(long entryId, int streak, LocalDate dueDate, Instant forgottenAt,
            LocalDate firstReviewedOn, int answerCount, UUID lastAnswerId) {
        this.entryId = entryId;
        this.streak = streak;
        this.dueDate = dueDate;
        this.forgottenAt = forgottenAt;
        this.firstReviewedOn = firstReviewedOn;
        this.answerCount = answerCount;
        this.lastAnswerId = lastAnswerId;
    }

    /** 新卡第一次選擇之前的進度，記下第一次複習的日子。 */
    static ReviewProgress startFor(long entryId, ReviewAnswer first) {
        return new ReviewProgress(entryId, 0, null, null, first.getAnsweredAt().toLocalDate(), 0, null);
    }

    /** 記下一次選擇：日期一律以按下當時的當地日期起算。 */
    public void record(ReviewAnswer answer) {
        LocalDate today = answer.getAnsweredAt().toLocalDate();
        if (answer.isRemembered()) {
            streak++;
            dueDate = today.plusDays(intervalDays());
            forgottenAt = null;
        } else {
            streak = 0;
            dueDate = today;
            forgottenAt = answer.getAnsweredAt().toInstant();
        }
        answerCount++;
        lastAnswerId = answer.getId();
    }

    /** 是不是最近一次選擇的重試。 */
    public boolean isRepeat(ReviewAnswer answer) {
        return answer.getId().equals(lastAnswerId);
    }

    /** 取得卡片之後是不是已在別處選過。 */
    public boolean isOutdated(ReviewAnswer answer) {
        return answer.getAnswerCount() != answerCount;
    }

    public boolean isDue(LocalDate today) {
        return !dueDate.isAfter(today);
    }

    /** 按過「忘記」而還沒再按「記得」。 */
    public boolean isForgotten() {
        return forgottenAt != null;
    }

    /** 按「忘記」之後還沒滿等待時間。 */
    public boolean isWaiting(OffsetDateTime now) {
        return isForgotten() && now.toInstant().isBefore(forgottenAt.plus(WAIT_AFTER_FORGOTTEN));
    }

    public boolean isWorthMastering() {
        return streak >= MASTERING_STREAK;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public Instant getForgottenAt() {
        return forgottenAt;
    }

    public long entryId() {
        return entryId;
    }

    public int streak() {
        return streak;
    }

    public LocalDate firstReviewedOn() {
        return firstReviewedOn;
    }

    public int answerCount() {
        return answerCount;
    }

    public UUID lastAnswerId() {
        return lastAnswerId;
    }

    private int intervalDays() {
        return INTERVAL_DAYS[Math.min(streak, INTERVAL_DAYS.length) - 1];
    }
}
