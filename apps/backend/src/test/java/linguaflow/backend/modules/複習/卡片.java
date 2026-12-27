package linguaflow.backend.modules.複習;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.複習.ReviewDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestClock;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 卡片 {

    private final ReviewDriver review;
    private final TestDatabaseDriver database;
    private final TestClock clock;

    public 卡片(ReviewDriver review, TestDatabaseDriver database, TestClock clock) {
        this.review = review;
        this.database = database;
        this.clock = clock;
    }

    @Given("進入複習")
    public void 進入複習() {
        review.enter();
    }

    @Then("下一張卡片是 {string}")
    public void 下一張卡片是(String 原文) {
        JsonNode entry = nextEntry();
        assertThat(entry.path("text").asText()).isEqualTo(原文);
        var stored = database.freshCardEntry(entry.path("id").asLong());
        assertThat(stored.text()).isEqualTo(原文);
        assertThat(stored.language()).isEqualTo(database.freshLearningLanguage());
        assertThat(stored.status()).isEqualTo("memorizing");
    }

    @Then("沒有下一張卡片")
    public void 沒有下一張卡片() {
        JsonNode body = ok();
        assertThat(body.path("nextCard").isNull()).as("nextCard 為 null（%s）", body).isTrue();
        assertThat(body.path("status").path("dueCount").asInt(-1)).isZero();
        assertThat(body.path("status").path("newCount").asInt(-1)).isZero();
        // 權威狀態：有「記憶中」的項目，而且全部都還沒到期
        var cards = database.freshMemorizing(database.freshLearningLanguage());
        assertThat(cards).isNotEmpty();
        assertThat(cards).allSatisfy(card -> assertThat(card.dueDate()).isNotNull().isAfter(clock.today()));
    }

    @Then("下一張卡片附上下列內容：")
    public void 下一張卡片附上下列內容(DataTable table) {
        List<Map<String, String>> rows = table.asMaps();
        String text = rows.get(0).get("原文");
        String translation = blankToNull(rows.get(0).get("翻譯"));
        List<String> examples = rows.stream().map(row -> row.get("例句")).toList();
        JsonNode entry = nextEntry();
        assertThat(entry.path("text").asText()).isEqualTo(text);
        assertThat(entry.path("translation").isNull() ? null : entry.path("translation").asText())
                .isEqualTo(translation);
        List<String> returned = new ArrayList<>();
        entry.path("examples").forEach(example -> returned.add(example.path("original").asText()));
        assertThat(returned).containsExactlyElementsOf(examples);
        var stored = database.freshCardEntry(entry.path("id").asLong());
        assertThat(stored.text()).isEqualTo(text);
        assertThat(stored.translation()).isEqualTo(translation);
        assertThat(database.freshExamples(entry.path("id").asLong())).containsExactlyElementsOf(examples);
    }

    @Then("下一張卡片的讀音是 {string}")
    public void 下一張卡片的讀音是(String 讀音) {
        JsonNode card = ok().path("nextCard");
        assertThat(card.path("reading").asText(null)).isEqualTo(讀音);
        assertThat(database.freshCardEntry(card.path("entry").path("id").asLong()).sortKey()).isEqualTo(讀音);
    }

    @Then("複習回覆尚未選擇學習語言")
    public void 複習回覆尚未選擇學習語言() {
        JsonNode body = assertNothing();
        assertThat(body.path("status").path("language").isNull()).as("language 為 null").isTrue();
        assertThat(database.freshLearningLanguage()).isNull();
    }

    @Then("複習回覆沒有可複習的內容")
    public void 複習回覆沒有可複習的內容() {
        JsonNode body = assertNothing();
        String language = body.path("status").path("language").asText(null);
        assertThat(body.path("status").path("language").isNull()).as("language 不為 null").isFalse();
        assertThat(database.freshLearningLanguage()).isEqualTo(language);
        assertThat(database.freshMemorizing(language)).isEmpty();
    }

    private JsonNode assertNothing() {
        JsonNode body = ok();
        assertThat(body.path("nextCard").isNull()).as("nextCard 為 null（%s）", body).isTrue();
        assertThat(body.path("status").path("dueCount").asInt(-1)).isZero();
        assertThat(body.path("status").path("newCount").asInt(-1)).isZero();
        assertThat(body.path("status").path("hasMemorizingEntries").isBoolean()).isTrue();
        assertThat(body.path("status").path("hasMemorizingEntries").asBoolean()).isFalse();
        return body;
    }

    private JsonNode ok() {
        ApiResponse response = review.latest();
        assertThat(response.status()).as("複習回應（本文：%s）", response.body()).isEqualTo(200);
        return response.json();
    }

    private JsonNode nextEntry() {
        JsonNode body = ok();
        assertThat(body.path("nextCard").path("entry").isObject()).as("有下一張卡片（%s）", body).isTrue();
        return body.path("nextCard").path("entry");
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}
