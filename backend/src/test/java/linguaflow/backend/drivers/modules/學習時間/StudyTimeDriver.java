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

/** 學習時間模組的 API 呼叫，並保存最近一次查看的起訖日期與回應。 */
@TestComponent
@ScenarioScope
public class StudyTimeDriver {

    private final ApiDriver api;
    private LocalDate from;
    private LocalDate to;
    private ApiResponse last;
    /** 這個 Example 送出過的紀錄：名稱 → 整筆內容（識別碼同一名稱固定）。 */
    private final Map<String, Map<String, Object>> submitted = new LinkedHashMap<>();
    private int nextOffsetMinutes;

    public StudyTimeDriver(ApiDriver api) {
        this.api = api;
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
    }

    /** 插件送出一批紀錄：每列一筆，名稱沒寫時產生新的識別碼，開始時間為當地日期 09:00 起依列的順序接續。 */
    public void submit(List<Map<String, String>> rows) {
        List<Map<String, Object>> records = new java.util.ArrayList<>();
        for (Map<String, String> row : rows) {
            String name = row.getOrDefault("紀錄", null);
            UUID id = name == null || name.isBlank()
                    ? UUID.randomUUID()
                    : UUID.nameUUIDFromBytes(name.getBytes(StandardCharsets.UTF_8));
            if (!"今天".equals(row.get("日期"))) {
                throw new IllegalArgumentException("尚未支援的日期：" + row.get("日期"));
            }
            long minutes = Long.parseLong(row.get("時間").replace("分鐘", "").trim());
            LocalDate today = LocalDate.now();
            ZonedDateTime startedAt = ZonedDateTime.of(today, LocalTime.of(9, 0), ZoneId.systemDefault())
                    .plusMinutes(nextOffsetMinutes);
            nextOffsetMinutes += (int) minutes;
            Map<String, Object> record = new LinkedHashMap<>();
            record.put("id", id.toString());
            record.put("language", LanguageTags.of(row.get("語言")));
            record.put("localDate", today.toString());
            record.put("startedAt", startedAt.toOffsetDateTime().toString());
            record.put("durationMs", minutes * 60_000);
            records.add(record);
            if (name != null && !name.isBlank()) {
                submitted.put(name, record);
            }
        }
        last = api.post("/api/study-time/records", Map.of("records", records));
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
