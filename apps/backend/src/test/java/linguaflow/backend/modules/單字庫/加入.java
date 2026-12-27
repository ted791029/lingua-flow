package linguaflow.backend.modules.單字庫;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;
import linguaflow.backend.drivers.modules.查詢解釋.DictionaryDriver;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestClock;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 加入 {

    private final VocabularyDriver vocabulary;
    private final DictionaryDriver dictionary;
    private final ApiDriver api;
    private final TestClock clock;
    private final TestDatabaseDriver database;

    public 加入(VocabularyDriver vocabulary, DictionaryDriver dictionary, ApiDriver api, TestClock clock,
            TestDatabaseDriver database) {
        this.database = database;
        this.clock = clock;
        this.vocabulary = vocabulary;
        this.dictionary = dictionary;
        this.api = api;
    }

    @Given("以 {string} 加入 {string} 單字 {string}，例句 {string}")
    public void 以狀態加入單字(String 狀態, String 語言, String 文字, String 句子) {
        add(狀態, 語言, 文字, "word", 句子);
    }

    @When("以 {string} 加入 {string} 片語 {string}，例句 {string}")
    public void 以狀態加入片語(String 狀態, String 語言, String 文字, String 句子) {
        add(狀態, 語言, 文字, "phrase", 句子);
    }

    private void add(String 狀態, String 語言, String 文字, String type, String 句子) {
        ApiResponse response = vocabulary.add(文字, type, LanguageTags.of(語言), 狀態, 句子, clock.requestValue());
        vocabulary.record(Kind.ADD, response);
    }

    @Given("以 {string} 另外加入 {int} 個 {string} 單字")
    public void 以狀態另外加入個單字(String 狀態, int 數量, String 語言) {
        for (int i = 1; i <= 數量; i++) {
            String text = String.format("testword%02d", i);
            ApiResponse response = vocabulary.add(text, "word", LanguageTags.of(語言), 狀態, "This is " + text + ".",
                    clock.requestValue());
            assertThat(response.status()).as("加入 %s 的回應（本文：%s）", text, response.body()).isEqualTo(201);
        }
    }

    @Then("當天加入的個數為 {int}")
    public void 當天加入的個數為(int 個數) {
        var operation = vocabulary.lastOperation();
        assertThat(operation.kind()).isEqualTo(Kind.ADD);
        ApiResponse response = operation.responses()[0];
        assertThat(response.status()).as("加入的回應（本文：%s）", response.body()).isEqualTo(201);
        assertThat(response.json().path("addedTodayCount").asInt(-1)).as("addedTodayCount").isEqualTo(個數);
        assertThat(database.freshAddedOnCount(response.json().path("language").asText(), clock.today()))
                .as("當天加入且仍是記憶中的列數").isEqualTo(個數);
    }

    @Then("辭典回覆將存的翻譯為 {string}")
    public void 辭典回覆將存的翻譯為(String 翻譯) {
        // 回應斷言
        ApiResponse lookup = dictionary.lastLookup();
        assertThat(lookup.status()).as("辭典查詢的回應（本文：%s）", lookup.body()).isEqualTo(200);
        assertThat(lookup.json().path("translationToSave").asText(null)).as("translationToSave").isEqualTo(翻譯);
        // 再讀確認：以同一個選取內容加入，加入時存的翻譯與將存的翻譯出自同一個規則
        DictionaryDriver.Selection selection = dictionary.selection();
        ApiResponse added = vocabulary.add(selection.text(), selection.type(), selection.language(), "記憶中",
                selection.sentence(), TestClock.format(clock.now()));
        assertThat(added.status()).as("再讀確認加入的回應（本文：%s）", added.body()).isEqualTo(201);
        ApiResponse page = api.get(ApiDriver.withQuery("/api/vocabulary",
                Map.of("type", selection.type(), "search", selection.text())));
        assertThat(page.status()).isEqualTo(200);
        JsonNode stored = null;
        for (JsonNode item : page.json().path("items")) {
            if (item.path("text").asText().equalsIgnoreCase(selection.text())) {
                stored = item;
            }
        }
        assertThat(stored).as("單字庫列表有 %s", selection.text()).isNotNull();
        assertThat(stored.path("translation").asText(null)).as("加入時存的翻譯").isEqualTo(翻譯);
    }
}
