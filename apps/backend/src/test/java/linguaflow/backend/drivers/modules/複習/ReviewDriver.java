package linguaflow.backend.drivers.modules.複習;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestClock;

/** 複習的 API 呼叫，並保存本情境最近一次的複習回應與最近一次送出（或準備送出）的選擇。 */
@TestComponent
@ScenarioScope
public class ReviewDriver {

    /** 一次選擇：送出的內容、卡片的文字，以及回應（沒有送出時為 null）。 */
    public record Choice(Map<String, Object> body, String text, ApiResponse response) {

        public UUID id() {
            return UUID.fromString((String) body.get("id"));
        }

        public long entryId() {
            return (Long) body.get("entryId");
        }

        public int answerCount() {
            return (Integer) body.get("answerCount");
        }
    }

    private final ApiDriver api;
    private final TestClock clock;
    private ApiResponse latest;
    private Choice choice;
    private boolean offline;

    public ReviewDriver(ApiDriver api, TestClock clock) {
        this.api = api;
        this.clock = clock;
    }

    public void enter() {
        assertPreviousChoiceCounted();
        latest = api.get(ApiDriver.withQuery("/api/review", Map.of("now", TestClock.format(clock.now()))));
    }

    public void goOffline() {
        offline = true;
    }

    public void goOnline() {
        offline = false;
    }

    /** 對最近一次複習回應的下一張卡片做選擇。 */
    public void choose(String 文字, String 選擇) {
        assertPreviousChoiceCounted();
        JsonNode card = shownCard(文字);
        Map<String, Object> body = body(card.path("entry").path("id").asLong(), 選擇, card.path("answerCount").asInt(),
                clock.requestValue(), clock.requestValue());
        String text = card.path("entry").path("text").asText();
        if (offline) {
            choice = new Choice(body, text, null);
            return;
        }
        ApiResponse response = post(body);
        choice = new Choice(body, text, response);
        latest = response;
    }

    /** 以同一份內容重試，只有 {@code now} 改為現在的時刻。 */
    public void retry() {
        Choice previous = choice();
        Map<String, Object> body = new LinkedHashMap<>(previous.body());
        body.put("now", clock.requestValue());
        ApiResponse response = post(body);
        choice = new Choice(body, previous.text(), response);
        latest = response;
    }

    /** 另一個分頁對同一張卡片做選擇；不取代這個分頁保存的回應。 */
    public void chooseInAnotherTab(String 文字, String 選擇) {
        JsonNode card = shownCard(文字);
        ApiResponse response = post(body(card.path("entry").path("id").asLong(), 選擇, card.path("answerCount").asInt(),
                TestClock.format(clock.now()), TestClock.format(clock.now())));
        assertCounted(response);
    }

    /** 送出一次選擇並回傳回應，不改變保存的內容；供建立複習進度使用。 */
    public ApiResponse post(Map<String, Object> body) {
        return api.post("/api/review/answers", body);
    }

    public Map<String, Object> body(long entryId, String 選擇, int answerCount, String answeredAt, String now) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", UUID.randomUUID().toString());
        body.put("entryId", entryId);
        body.put("remembered", switch (選擇) {
            case "記得" -> true;
            case "忘記" -> false;
            default -> throw new IllegalArgumentException("未知的選擇：" + 選擇);
        });
        body.put("answerCount", answerCount);
        if (answeredAt != null) {
            body.put("answeredAt", answeredAt);
        }
        if (now != null) {
            body.put("now", now);
        }
        return body;
    }

    /** 最近一次複習回應（進入複習、選擇或重試）。 */
    public ApiResponse latest() {
        if (latest == null) {
            throw new IllegalStateException("本情境尚未取得複習回應");
        }
        return latest;
    }

    public Choice choice() {
        if (choice == null) {
            throw new IllegalStateException("本情境尚未做過選擇");
        }
        return choice;
    }

    public boolean hasChoice() {
        return choice != null;
    }

    private JsonNode shownCard(String 文字) {
        JsonNode card = latest().json().path("nextCard");
        assertThat(card.path("entry").path("text").asText(null)).as("正在看的卡片（回應：%s）", latest().body())
                .isEqualTo(文字);
        return card;
    }

    /** 後面還有動作的選擇是建立情境用的（寫在 Given），有送出時必須已計入。 */
    private void assertPreviousChoiceCounted() {
        if (choice != null && choice.response() != null) {
            assertCounted(choice.response());
        }
    }

    private static void assertCounted(ApiResponse response) {
        assertThat(response.status()).as("保存選擇的回應（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("counted").asBoolean()).as("counted（本文：%s）", response.body()).isTrue();
    }
}
