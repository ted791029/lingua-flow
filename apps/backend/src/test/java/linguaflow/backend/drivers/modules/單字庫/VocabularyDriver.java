package linguaflow.backend.drivers.modules.單字庫;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;

/** 單字庫模組的 API 呼叫，並保存本情境最近一次取得的完整單字庫回應與最近一次修改翻譯的回應。 */
@TestComponent
@ScenarioScope
public class VocabularyDriver {

    /** 這個 Example 最近一次對單字庫的操作種類，Then 句型依它判定要斷言哪個回應。 */
    public enum Kind {
        ADD, SWITCH_STATUS, LIST, PAGE, RELOAD, DELETE, TRANSLATE
    }

    /** 最近一次操作：種類與它的回應（列表為單字與片語兩個回應，重新取得為設定與整份單字庫）。 */
    public record Operation(Kind kind, ApiResponse... responses) {
    }

    /** 單字庫列表保存的查詢條件：狀態（請求的 status 值）與搜尋文字，沒有時為 null。 */
    public record Conditions(String status, String search) {
    }

    /** 最近一次查看單字庫某分頁某一頁：分頁的 type 與頁次。 */
    public record PageView(String type, int page) {
    }

    /** 最近一次修改翻譯：項目的文字、類型、動作前的翻譯與這次的回應。 */
    public record TranslationAttempt(String text, String type, String before, ApiResponse response) {
    }

    /** 最近一次加入請求的文字與語言標籤。 */
    public record AddAttempt(String text, String language) {
    }

    private final ApiDriver api;
    private AddAttempt lastAddAttempt;
    private Conditions conditions = new Conditions(null, null);
    private PageView lastPage;
    private TranslationAttempt lastTranslationAttempt;
    private long lastDeletedId = -1;
    private Operation lastOperation;
    private ApiResponse lastAll;
    private ApiResponse lastTranslation;

    public VocabularyDriver(ApiDriver api) {
        this.api = api;
    }

    /** 插件取得整份單字庫，保存回應。 */
    public void fetchAll() {
        lastAll = api.get("/api/vocabulary/all");
    }

    public void record(Kind kind, ApiResponse... responses) {
        lastOperation = new Operation(kind, responses);
    }

    public Operation lastOperation() {
        if (lastOperation == null) {
            throw new IllegalStateException("本情境尚未對單字庫操作");
        }
        return lastOperation;
    }

    /** 切換單字庫項目的狀態（PUT /api/vocabulary/{id}/status）。 */
    public ApiResponse switchStatus(long entryId, String 狀態) {
        return api.put("/api/vocabulary/" + entryId + "/status", Map.of("status", statusValue(狀態)));
    }

    /** 在解釋面板切換單字庫項目的狀態：不論切換方向都帶這次的顯示句與是否為自動翻譯的字幕，是否存為例句由服務決定。 */
    public ApiResponse switchStatus(long entryId, String 狀態, String 句子, boolean autoTranslated) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", statusValue(狀態));
        body.put("example", Map.of("original", 句子));
        body.put("autoTranslated", autoTranslated);
        return api.put("/api/vocabulary/" + entryId + "/status", body);
    }

    /** 刪除單字庫項目（DELETE /api/vocabulary/{id}）。 */
    public ApiResponse delete(long entryId) {
        return api.delete("/api/vocabulary/" + entryId);
    }

    /** 單字庫列表一個分頁的第一頁（GET /api/vocabulary，帶保存的查詢條件）。 */
    public ApiResponse list(String type) {
        return page(type, 1);
    }

    /** 單字庫列表一個分頁的某一頁（GET /api/vocabulary，帶保存的查詢條件）。 */
    public ApiResponse page(String type, int page) {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("type", type);
        if (conditions.status() != null) {
            query.put("status", conditions.status());
        }
        if (conditions.search() != null) {
            query.put("search", conditions.search());
        }
        query.put("page", String.valueOf(page));
        return api.get(ApiDriver.withQuery("/api/vocabulary", query));
    }

    public Conditions conditions() {
        return conditions;
    }

    public void clearConditions() {
        conditions = new Conditions(null, null);
    }

    public void filterStatus(String 狀態) {
        conditions = new Conditions(statusValue(狀態), conditions.search());
    }

    public void search(String text) {
        conditions = new Conditions(conditions.status(), text);
    }

    public void viewedPage(String type, int page) {
        lastPage = new PageView(type, page);
    }

    public PageView lastPage() {
        if (lastPage == null) {
            throw new IllegalStateException("本情境尚未查看單字庫的某一頁");
        }
        return lastPage;
    }

    public void deletedId(long id) {
        lastDeletedId = id;
    }

    public long lastDeletedId() {
        if (lastDeletedId < 0) {
            throw new IllegalStateException("本情境尚未刪除過單字庫項目");
        }
        return lastDeletedId;
    }

    public TranslationAttempt lastTranslationAttempt() {
        if (lastTranslationAttempt == null) {
            throw new IllegalStateException("本情境尚未修改過翻譯");
        }
        return lastTranslationAttempt;
    }

    /** 取得設定（插件重新取得設定時的第一個請求）。 */
    public ApiResponse fetchSettings() {
        return api.get("/api/settings");
    }

    /** 整份單字庫中 text 相同（不分大小寫）那一筆的 id。 */
    public long idOf(String text) {
        ApiResponse all = api.get("/api/vocabulary/all");
        expect(all, 200, "取得整份單字庫");
        for (JsonNode item : all.json().path("items")) {
            if (item.path("text").asText().equalsIgnoreCase(text)) {
                return item.path("id").asLong();
            }
        }
        throw new IllegalStateException("單字庫沒有：" + text);
    }

    public ApiResponse lastAll() {
        if (lastAll == null) {
            throw new IllegalStateException("本情境尚未取得單字庫回應");
        }
        return lastAll;
    }

    /** 業務狀態名稱換成請求的 status 值（依 MasteryStatus）。 */
    public static String statusValue(String 狀態) {
        return switch (狀態) {
            case "記憶中" -> "memorizing";
            case "已熟練" -> "mastered";
            default -> throw new IllegalArgumentException("未知的單字庫狀態：" + 狀態);
        };
    }

    /** 加入單字或片語（POST /api/vocabulary），請求不帶翻譯。 */
    public ApiResponse add(String text, String type, String languageTag, String 狀態, String original, String now) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("text", text);
        body.put("type", type);
        body.put("language", languageTag);
        body.put("status", statusValue(狀態));
        body.put("example", Map.of("original", original));
        if (now != null) {
            body.put("now", now);
        }
        lastAddAttempt = new AddAttempt(text, languageTag);
        return api.post("/api/vocabulary", body);
    }

    public AddAttempt lastAddAttempt() {
        if (lastAddAttempt == null) {
            throw new IllegalStateException("本情境尚未加入過單字");
        }
        return lastAddAttempt;
    }

    /** 以「取整份單字庫 → 依文字找 id 與類型 → 依類型與搜尋文字取項目」找到一筆單字庫項目（含例句）。 */
    public JsonNode find(String text) {
        ApiResponse all = api.get("/api/vocabulary/all");
        expect(all, 200, "取得整份單字庫");
        JsonNode summary = null;
        for (JsonNode item : all.json().path("items")) {
            if (item.path("text").asText().equalsIgnoreCase(text)) {
                summary = item;
            }
        }
        if (summary == null) {
            throw new IllegalStateException("單字庫沒有：" + text);
        }
        ApiResponse page = api.get(ApiDriver.withQuery("/api/vocabulary",
                Map.of("type", summary.path("type").asText(), "search", text)));
        expect(page, 200, "查詢單字庫項目");
        for (JsonNode item : page.json().path("items")) {
            if (item.path("id").asLong() == summary.path("id").asLong()) {
                return item;
            }
        }
        throw new IllegalStateException("單字庫列表找不到 id " + summary.path("id").asLong());
    }

    /** 修改單字的翻譯，保存回應與動作前的翻譯。 */
    public ApiResponse setTranslation(JsonNode entry, String translation) {
        lastTranslation = api.put("/api/vocabulary/" + entry.path("id").asLong() + "/translation",
                Map.of("translation", translation));
        lastTranslationAttempt = new TranslationAttempt(entry.path("text").asText(), entry.path("type").asText(),
                entry.path("translation").isNull() ? null : entry.path("translation").asText(), lastTranslation);
        return lastTranslation;
    }

    public ApiResponse lastTranslation() {
        if (lastTranslation == null) {
            throw new IllegalStateException("本情境尚未修改過翻譯");
        }
        return lastTranslation;
    }

    /** 查詢單字庫項目的辭典解釋（只帶母語，查哪個詞由服務依項目記下的原形決定）。 */
    public ApiResponse dictionaryOf(long entryId, String nativeTag) {
        return api.get(ApiDriver.withQuery("/api/vocabulary/" + entryId + "/dictionary",
                Map.of("nativeLanguage", nativeTag)));
    }

    private static void expect(ApiResponse response, int status, String action) {
        if (response.status() != status) {
            throw new IllegalStateException(action + "回應 " + response.status() + "：" + response.body());
        }
    }
}
