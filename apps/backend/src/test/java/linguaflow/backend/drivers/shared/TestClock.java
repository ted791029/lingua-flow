package linguaflow.backend.drivers.shared;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;

/**
 * 測試時鐘：本端點送出 {@code now} 與 {@code answeredAt} 時唯一的時刻來源（backend/dsl.md 句型
 * 「今天是 {日期}，電腦的時間是 {時刻}」）。停在同一個時刻，只由句型往後移；不更改後端與測試主機的時鐘。
 */
@TestComponent
@ScenarioScope
public class TestClock {

    private static final DateTimeFormatter WITH_OFFSET = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ssxxx");
    private static final DateTimeFormatter WITHOUT_OFFSET = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ss");

    private ZoneOffset offset = ZoneOffset.ofHours(8);
    private OffsetDateTime now;
    private String problem;

    public void setOffset(ZoneOffset newOffset) {
        if (now != null) {
            throw new IllegalStateException("時區必須在設定今天之前指定");
        }
        offset = newOffset;
    }

    public void set(LocalDateTime local) {
        now = OffsetDateTime.of(local, offset);
    }

    /** 第一次用到時設為測試主機今天的 10:00。 */
    public OffsetDateTime now() {
        if (now == null) {
            set(LocalDate.now().atTime(10, 0));
        }
        return now;
    }

    public LocalDate today() {
        return now().toLocalDate();
    }

    public void advance(Duration duration) {
        now = now().plus(duration);
    }

    /** 某一天 10:00、時區位移與測試時鐘相同的時刻。 */
    public OffsetDateTime at(LocalDate date) {
        return OffsetDateTime.of(date.atTime(10, 0), now().getOffset());
    }

    public void breakRequestTimes(String 問題) {
        if (!"沒有時區".equals(問題) && !"沒有附上".equals(問題)) {
            throw new IllegalArgumentException("未知的時刻問題：" + 問題);
        }
        problem = 問題;
    }

    public static String format(OffsetDateTime time) {
        return WITH_OFFSET.format(time);
    }

    /** 要送出的時刻，受「之後送出的時刻 {問題}」影響；null 表示請求不含這個欄位。 */
    public String requestValue() {
        if ("沒有附上".equals(problem)) {
            return null;
        }
        return "沒有時區".equals(problem) ? WITHOUT_OFFSET.format(now()) : format(now());
    }
}
