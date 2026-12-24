package linguaflow.backend.drivers.modules.跟讀句數;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.PeriodViews;

/** 跟讀句數模組的 API 呼叫，並保存送出過的紀錄與最近一次查看的起訖日期與回應。 */
@TestComponent
@ScenarioScope
public class ShadowingDriver {

    private final ApiDriver api;
    private final PeriodViews periodViews;
    private LocalDate from;
    private LocalDate to;
    private ApiResponse last;
    private ApiResponse lastResend;
    /** 這個 Example 送出過的每一筆紀錄內容。 */
    private final List<Map<String, Object>> sent = new ArrayList<>();
    /** 有名稱的紀錄：名稱 → 整筆內容（同一名稱的識別碼固定）。 */
    private final Map<String, Map<String, Object>> named = new LinkedHashMap<>();

    public ShadowingDriver(ApiDriver api, PeriodViews periodViews) {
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
        query();
        periodViews.viewed(this::viewPrevious);
    }

    /** 插件送出一批紀錄：每列一筆；回應必須 200 且每一筆都收下，否則直接失敗。 */
    public void submit(List<Map<String, String>> rows) {
        List<Map<String, Object>> records = new ArrayList<>();
        for (Map<String, String> row : rows) {
            String name = row.get("紀錄");
            boolean isNamed = name != null && !name.isBlank();
            UUID id = isNamed && named.containsKey(name)
                    ? UUID.fromString((String) named.get(name).get("id"))
                    : UUID.randomUUID();
            LocalDate day = switch (row.get("跟讀當天")) {
                case "今天" -> LocalDate.now();
                case "昨天" -> LocalDate.now().minusDays(1);
                default -> throw new IllegalArgumentException("尚未支援的跟讀當天：" + row.get("跟讀當天"));
            };
            Map<String, Object> record = new LinkedHashMap<>();
            record.put("id", id.toString());
            record.put("language", LanguageTags.of(row.get("語言")));
            record.put("localDate", day.toString());
            records.add(record);
            if (isNamed) {
                named.put(name, record);
            }
        }
        ApiResponse response = api.post("/api/shadowing/records", Map.of("records", records));
        if (response.status() != 200 || !allAccepted(response, records.size())) {
            throw new IllegalStateException("送出跟讀紀錄沒有全部收下：" + response.status() + " " + response.body());
        }
        sent.addAll(records);
    }

    private static boolean allAccepted(ApiResponse response, int expected) {
        var receipts = response.json().path("receipts");
        if (receipts.size() != expected) {
            return false;
        }
        for (var receipt : receipts) {
            if (!receipt.path("accepted").asBoolean(false)) {
                return false;
            }
        }
        return true;
    }

    /** 以名稱保存的同一個識別碼與完全相同的內容再送出一次，只有這一筆。 */
    public void resend(String name) {
        lastResend = api.post("/api/shadowing/records", Map.of("records", List.of(record(name))));
    }

    public ApiResponse lastResend() {
        if (lastResend == null) {
            throw new IllegalStateException("本情境尚未重送跟讀紀錄");
        }
        return lastResend;
    }

    public Map<String, Object> record(String name) {
        Map<String, Object> record = named.get(name);
        if (record == null) {
            throw new IllegalStateException("這個 Example 沒有送出過紀錄 " + name);
        }
        return record;
    }

    /** 這個 Example 送出過、語言與跟讀當天都和某筆紀錄相同的不同識別碼數。 */
    public long distinctSent(Map<String, Object> record) {
        Set<Object> ids = new HashSet<>();
        for (Map<String, Object> other : sent) {
            if (other.get("language").equals(record.get("language"))
                    && other.get("localDate").equals(record.get("localDate"))) {
                ids.add(other.get("id"));
            }
        }
        return ids.size();
    }

    /** 讀某一天的跟讀句數（再讀確認用，不改變保存的最近一次回應）。 */
    public ApiResponse read(LocalDate day) {
        return api.get(ApiDriver.withQuery("/api/shadowing", Map.of("from", day.toString(), "to", day.toString())));
    }

    private void viewPrevious() {
        long days = ChronoUnit.DAYS.between(from, to) + 1;
        from = from.minusDays(days);
        to = to.minusDays(days);
        query();
    }

    private void query() {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("from", from.toString());
        query.put("to", to.toString());
        last = api.get(ApiDriver.withQuery("/api/shadowing", query));
    }

    public LocalDate from() {
        return from;
    }

    public LocalDate to() {
        return to;
    }

    public ApiResponse last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未查看跟讀句數");
        }
        return last;
    }
}
