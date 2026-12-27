package linguaflow.vocabulary.adapter;

import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;

/** 請求帶來的使用者電腦時刻（20261225-153844/R-01）。 */
public final class RequestTime {

    private RequestTime() {
    }

    /** @throws IllegalArgumentException 沒有附上，或不是帶時區位移的 ISO 8601 */
    public static OffsetDateTime parse(String value) {
        if (value == null) {
            throw new IllegalArgumentException("缺少時刻");
        }
        try {
            return OffsetDateTime.parse(value);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("時刻不是帶時區位移的 ISO 8601：" + value, e);
        }
    }
}
