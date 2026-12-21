package linguaflow.backend.modules.單字庫;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 刪除 {

    private final VocabularyDriver vocabulary;
    private final ApiDriver api;
    private final TestDatabaseDriver database;

    public 刪除(VocabularyDriver vocabulary, ApiDriver api, TestDatabaseDriver database) {
        this.vocabulary = vocabulary;
        this.api = api;
        this.database = database;
    }

    @Given("確認刪除單字庫項目 {string}")
    public void 確認刪除單字庫項目(String 文字) {
        long id = vocabulary.idOf(文字);
        vocabulary.deletedId(id);
        vocabulary.record(Kind.DELETE, vocabulary.delete(id));
    }

    @Then("單字庫沒有 {string}")
    public void 單字庫沒有(String 文字) {
        var operation = vocabulary.lastOperation();
        assertThat(operation.kind()).isEqualTo(Kind.DELETE);
        ApiResponse response = operation.responses()[0];
        assertThat(response.status()).as("刪除的回應（本文：%s）", response.body()).isEqualTo(204);
        // 再讀確認：單字與片語兩個分頁搜尋該文字都沒有同一個文字的項目
        for (String type : new String[] {"word", "phrase"}) {
            ApiResponse page = api.get(ApiDriver.withQuery("/api/vocabulary", Map.of("type", type, "search", 文字)));
            assertThat(page.status()).isEqualTo(200);
            page.json().path("items").forEach(item -> assertThat(item.path("text").asText())
                    .as("%s 分頁仍有項目", type).isNotEqualToIgnoringCase(文字));
        }
        // 權威狀態：項目與它的例句都已不在資料庫
        long id = vocabulary.lastDeletedId();
        assertThat(database.freshEntryExists(id)).as("vocabulary_entries 仍有 id %s", id).isFalse();
        assertThat(database.freshExampleCount(id)).as("example_sentences 仍有 entry_id %s 的列", id).isZero();
    }
}
