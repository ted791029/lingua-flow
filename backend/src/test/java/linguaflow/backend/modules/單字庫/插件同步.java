package linguaflow.backend.modules.單字庫;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Operation;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import linguaflow.backend.drivers.shared.TestDatabaseDriver.StoredEntry;

public class 插件同步 {

    private final VocabularyDriver vocabulary;
    private final TestDatabaseDriver database;

    public 插件同步(VocabularyDriver vocabulary, TestDatabaseDriver database) {
        this.vocabulary = vocabulary;
        this.database = database;
    }

    @When("插件重新取得設定與單字庫")
    public void 插件重新取得設定與單字庫() {
        ApiResponse settings = vocabulary.fetchSettings();
        vocabulary.fetchAll();
        vocabulary.record(Kind.RELOAD, settings, vocabulary.lastAll());
    }

    @Then("插件取得的單字庫有下列內容：")
    public void 插件取得的單字庫有下列內容(DataTable table) {
        List<Map<String, String>> rows = table.asMaps();
        Operation operation = vocabulary.lastOperation();
        // 回應斷言：依這次的動作
        switch (operation.kind()) {
            case ADD -> {
                ApiResponse response = operation.responses()[0];
                assertThat(response.status()).as("加入的回應（本文：%s）", response.body()).isIn(200, 201);
                assertSameEntry(response.json(), rows);
            }
            case SWITCH_STATUS -> {
                ApiResponse response = operation.responses()[0];
                assertThat(response.status()).as("切換狀態的回應（本文：%s）", response.body()).isEqualTo(200);
                assertSameEntry(response.json(), rows);
            }
            case RELOAD -> {
                ApiResponse all = operation.responses()[1];
                assertThat(all.status()).as("整份單字庫的回應").isEqualTo(200);
                for (Map<String, String> row : rows) {
                    List<JsonNode> matches = itemsNamed(all.json(), row.get("文字"));
                    assertThat(matches).as("整份單字庫中的 %s", row.get("文字")).hasSize(1);
                    assertThat(matches.get(0).path("status").asText()).isEqualTo(VocabularyDriver.statusValue(row.get("狀態")));
                }
            }
            default -> throw new IllegalStateException("這次的動作不能斷言單字庫內容：" + operation.kind());
        }
        // 查證斷言：開新的資料庫連線，只查當前學習語言的列
        List<StoredEntry> stored = database.freshEntries(database.freshLearningLanguage());
        for (Map<String, String> row : rows) {
            List<StoredEntry> matches = stored.stream().filter(entry -> entry.text().equalsIgnoreCase(row.get("文字")))
                    .toList();
            assertThat(matches).as("資料庫中的 %s", row.get("文字")).hasSize(1);
            assertThat(matches.get(0).status()).isEqualTo(VocabularyDriver.statusValue(row.get("狀態")));
        }
    }

    @Then("插件取得的單字庫沒有 {string}")
    public void 插件取得的單字庫沒有(String 文字) {
        ApiResponse all = vocabulary.lastOperation().responses()[1];
        assertThat(all.status()).as("整份單字庫的回應").isEqualTo(200);
        assertThat(itemsNamed(all.json(), 文字)).as("整份單字庫中沒有 %s", 文字).isEmpty();
        List<StoredEntry> stored = database.freshEntries(database.freshLearningLanguage());
        assertThat(stored.stream().filter(entry -> entry.text().equalsIgnoreCase(文字)).toList())
                .as("資料庫中沒有 %s", 文字).isEmpty();
    }

    private static void assertSameEntry(JsonNode item, List<Map<String, String>> rows) {
        Map<String, String> row = rows.stream()
                .filter(candidate -> candidate.get("文字").equalsIgnoreCase(item.path("text").asText())).findFirst()
                .orElseThrow(() -> new AssertionError("表格沒有回應項目的文字：" + item.path("text").asText()));
        assertThat(item.path("status").asText()).isEqualTo(VocabularyDriver.statusValue(row.get("狀態")));
    }

    private static List<JsonNode> itemsNamed(JsonNode all, String text) {
        java.util.ArrayList<JsonNode> matches = new java.util.ArrayList<>();
        for (JsonNode item : all.path("items")) {
            if (item.path("text").asText().equalsIgnoreCase(text)) {
                matches.add(item);
            }
        }
        return matches;
    }
}
