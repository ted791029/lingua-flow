package linguaflow.backend.drivers.modules.學習時間;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.PeriodViews;

/** 學習時間模組的 API 呼叫，並保存最近一次查看的起訖日期與回應。 */
@TestComponent
@ScenarioScope
public class StudyTimeDriver {

    private final ApiDriver api;
    private final PeriodViews periodViews;
    private LocalDate from;
    private LocalDate to;
    private ApiResponse last;
    /** 這個 Example 送出過的紀錄：名稱 → 整筆內容（識別碼同一名稱固定）。 */
    private final Map<String, Map<String, Object>> submitted = new LinkedHashMap<>();
    private int nextOffsetSeconds;

    public StudyTimeDriver(ApiDriver api, PeriodViews periodViews) {
        this.api = api;
        this.periodViews = periodViews;
    }

    /** 每天為今天，每週為本週（星期一到星期日），日期以測試主機的當地日期為準。 */
    public void view(String 統計期間) {
        LocalDate today = LocalDate.now();
        switch (統計期間) {
            case "每天" -> {
                from = today;
                to = today;
            }
            case "每週" -> {
                from = today.with(DayOfWeek.MONDAY);
                to = today.with(DayOfWeek.SUNDAY);
            }
            default -> throw new IllegalArgumentException("尚未支援的統計期間：" + 統計期間);
        }
        Map<String, String> query = new LinkedHashMap<>();
        query.put("from", from.toString());
        query.put("to", to.toString());
        last = api.get(ApiDriver.withQuery("/api/study-time", query));
        periodViews.viewed(this::viewPrevious);
    }

    /** 插件送出一批紀錄：每列一筆，名稱沒寫時產生新的識別碼，開始時間為當地日期 09:00 起依列的順序接續。 */
    public void submit(List<Map<String, String>> rows) {
        List<Map<String, Object>> records = new java.util.ArrayList<>();
        for (Map<String, String> row : rows) {
            String name = row.getOrDefault("紀錄", null);
            UUID id = name == null || name.isBlank()
                    ? UUID.randomUUID()
                    : UUID.nameUUIDFromBytes(name.getBytes(StandardCharsets.UTF_8));
            LocalDate day = switch (row.get("日期")) {
                case "今天" -> LocalDate.now();
                case "昨天" -> LocalDate.now().minusDays(1);
                default -> throw new IllegalArgumentException("尚未支援的日期：" + row.get("日期"));
            };
            long durationMs = durationMs(row.get("時間"));
            ZonedDateTime startedAt = ZonedDateTime.of(day, LocalTime.of(9, 0), ZoneId.systemDefault())
                    .plusSeconds(nextOffsetSeconds);
            nextOffsetSeconds += (int) Math.ceil(durationMs / 1000.0);
            Map<String, Object> record = new LinkedHashMap<>();
            record.put("id", id.toString());
            record.put("language", LanguageTags.of(row.get("語言")));
            record.put("localDate", day.toString());
            record.put("startedAt", startedAt.toOffsetDateTime().toString());
            record.put("durationMs", durationMs);
            records.add(record);
            if (name != null && !name.isBlank()) {
                submitted.put(name, record);
            }
        }
        last = api.post("/api/study-time/records", Map.of("records", records));
    }

    /** 「N 分鐘」或「N 秒」換算為毫秒。 */
    public static long durationMs(String text) {
        String trimmed = text.trim();
        if (trimmed.endsWith("分鐘")) {
            return Long.parseLong(trimmed.replace("分鐘", "").trim()) * 60_000;
        }
        if (trimmed.endsWith("秒")) {
            return Long.parseLong(trimmed.replace("秒", "").trim()) * 1_000;
        }
        throw new IllegalArgumentException("尚未支援的時間：" + text);
    }

    /** 取最近一次查看學習時間的起訖日期，兩者都往前移動這個期間的天數，再查一次。 */
    public void viewPrevious() {
        if (from == null || to == null) {
            throw new IllegalStateException("先前沒有查看過學習時間");
        }
        long days = java.time.temporal.ChronoUnit.DAYS.between(from, to) + 1;
        from = from.minusDays(days);
        to = to.minusDays(days);
        Map<String, String> query = new LinkedHashMap<>();
        query.put("from", from.toString());
        query.put("to", to.toString());
        last = api.get(ApiDriver.withQuery("/api/study-time", query));
    }

    /** 以名稱保存的同一個識別碼與完全相同的內容再送出一次，只有這一筆。 */
    public void resend(String name) {
        last = api.post("/api/study-time/records", Map.of("records", List.of(record(name))));
    }

    public Map<String, Object> record(String name) {
        Map<String, Object> record = submitted.get(name);
        if (record == null) {
            throw new IllegalStateException("這個 Example 沒有送出過紀錄 " + name);
        }
        return record;
    }

    /** 讀某一天的學習時間（再讀確認用，不改變保存的最近一次回應）。 */
    public ApiResponse read(LocalDate day) {
        return api.get(ApiDriver.withQuery("/api/study-time", Map.of("from", day.toString(), "to", day.toString())));
    }

    public LocalDate from() {
        return from;
    }

    public LocalDate to() {
        return to;
    }

    public ApiResponse last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未查看學習時間");
        }
        return last;
    }
}
