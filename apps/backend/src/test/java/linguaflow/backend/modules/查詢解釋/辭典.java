package linguaflow.backend.modules.查詢解釋;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.Map;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.查詢解釋.AiExplanationDriver;
import linguaflow.backend.drivers.modules.查詢解釋.DictionaryDriver;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 辭典 {

    private final DictionaryDriver dictionary;
    private final VocabularyDriver vocabulary;
    private final SettingsDriver settings;
    private final AiExplanationDriver ai;
    private final TestDatabaseDriver database;

    public 辭典(DictionaryDriver dictionary, VocabularyDriver vocabulary, SettingsDriver settings,
            AiExplanationDriver ai, TestDatabaseDriver database) {
        this.dictionary = dictionary;
        this.vocabulary = vocabulary;
        this.settings = settings;
        this.ai = ai;
        this.database = database;
    }

    @Given("{string} 辭典另外收錄下列詞條：")
    public void 辭典另外收錄下列詞條(String 語言, DataTable table) {
        String language = LanguageTags.of(語言).split("-")[0];
        for (Map<String, String> row : table.asMaps()) {
            database.addDictionaryEntry(language, row.get("詞條"), row.get("解釋"));
        }
    }

    @When("在句子 {string} 點選 {string} 單字 {string}")
    public void 在句子點選單字(String 句子, String 語言, String 文字) {
        dictionary.lookUp(句子, LanguageTags.of(語言), 文字, "word");
    }

    @When("在句子 {string} 選取 {string} 片語 {string}")
    public void 在句子選取片語(String 句子, String 語言, String 文字) {
        dictionary.lookUp(句子, LanguageTags.of(語言), 文字, "phrase");
    }

    @When("在單字庫查看 {string} 的解釋")
    public void 在單字庫查看的解釋(String 文字) {
        settings.fetchSettings();
        String nativeLanguage = settings.lastSettings().json().path("nativeLanguage").asText(null);
        JsonNode entry = vocabulary.find(文字);
        dictionary.recordVocabularyLookup(vocabulary.dictionaryOf(entry.path("id").asLong(), nativeLanguage));
        dictionary.rememberEntry(entry, nativeLanguage);
    }

    @Then("辭典解釋為 {string}")
    public void 辭典解釋為(String 解釋) {
        JsonNode body = found(dictionary.lastLookup());
        assertThat(body.path("lemma").isNull()).as("解釋屬於查詢的文字本身，lemma 應為 null：%s", body).isTrue();
        assertHasDefinition(body, 解釋);
        assertNoAiCall();
    }

    @Then("辭典解釋為原形 {string} 的 {string}")
    public void 辭典解釋為原形的(String 原形, String 解釋) {
        JsonNode body = found(dictionary.lastLookup());
        assertThat(body.path("lemma").asText(null)).as("原形").isEqualTo(原形);
        assertHasDefinition(body, 解釋);
        assertNoAiCall();
    }

    @Then("辭典回覆沒有收錄")
    public void 辭典回覆沒有收錄() {
        JsonNode body = ok(dictionary.lastLookup());
        assertThat(body.path("result").asText()).as("result").isEqualTo("not_found");
        assertThat(body.path("senses").isArray() && body.path("senses").isEmpty()).as("senses 為空陣列").isTrue();
        assertThat(body.path("lemma").isNull()).as("lemma 為 null").isTrue();
        assertNoAiCall();
    }

    @Then("辭典回覆沒有可用的辭典")
    public void 辭典回覆沒有可用的辭典() {
        JsonNode body = ok(dictionary.lastLookup());
        assertThat(body.path("result").asText()).as("result").isEqualTo("no_dictionary");
        assertThat(body.path("senses").isArray() && body.path("senses").isEmpty()).as("senses 為空陣列").isTrue();
        assertNoAiCall();
    }

    private static JsonNode ok(ApiResponse response) {
        assertThat(response.status()).as("辭典 API 的回應狀態（本文：%s）", response.body()).isEqualTo(200);
        return response.json();
    }

    private static JsonNode found(ApiResponse response) {
        JsonNode body = ok(response);
        assertThat(body.path("result").asText()).as("result").isEqualTo("found");
        return body;
    }

    private static void assertHasDefinition(JsonNode body, String 解釋) {
        boolean has = false;
        for (JsonNode sense : body.path("senses")) {
            has |= 解釋.equals(sense.path("definition").asText());
        }
        assertThat(has).as("senses 有一項 definition 等於「%s」：%s", 解釋, body.path("senses")).isTrue();
    }

    private void assertNoAiCall() {
        assertThat(ai.calls()).as("解釋來自辭典，不得自動請 AI").isEmpty();
    }
}
