package linguaflow.backend.modules.查詢解釋;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.查詢解釋.AiExplanationDriver;
import linguaflow.backend.drivers.modules.查詢解釋.AiExplanationDriver.Request;
import linguaflow.backend.drivers.modules.查詢解釋.DictionaryDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;

public class AI解釋 {

    private final AiExplanationDriver ai;
    private final DictionaryDriver dictionary;

    public AI解釋(AiExplanationDriver ai, DictionaryDriver dictionary) {
        this.ai = ai;
        this.dictionary = dictionary;
    }

    @Given("AI 解釋暫時無法使用")
    public void AI解釋暫時無法使用() {
        ai.makeUnavailable();
    }

    @Given("AI 解釋恢復可用")
    public void AI解釋恢復可用() {
        ai.makeAvailable();
    }

    @When("請 AI 解釋")
    public void 請AI解釋() {
        var selection = dictionary.selection();
        ai.request(new Request(selection.text(), selection.sentence(), selection.language(),
                selection.nativeLanguage()));
    }

    @When("重試 AI 解釋")
    public void 重試AI解釋() {
        ai.retry();
    }

    @When("在單字庫依例句 {string} 請 AI 解釋")
    public void 在單字庫依例句請AI解釋(String 句子) {
        JsonNode entry = dictionary.entry();
        boolean hasExample = false;
        for (JsonNode example : entry.path("examples")) {
            hasExample |= 句子.equals(example.path("original").asText());
        }
        assertThat(hasExample).as("單字庫項目的例句有「%s」：%s", 句子, entry.path("examples")).isTrue();
        ai.request(new Request(entry.path("text").asText(), 句子, entry.path("language").asText(),
                dictionary.entryNativeLanguage()));
    }

    @Then("回傳 AI 依原句寫的 {string} 解釋")
    public void 回傳AI依原句寫的解釋(String 語言) {
        ApiResponse response = ai.lastResponse();
        assertThat(response.status()).as("請 AI 解釋的回應狀態（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("explanation").asText()).as("explanation")
                .isEqualTo(ai.expectedExplanation());
        Request request = ai.lastRequest();
        String prompt = ai.lastPrompt();
        assertThat(prompt).as("AI 服務收到的提示包含選取內容").contains(request.text());
        assertThat(prompt).as("AI 服務收到的提示包含原句").contains(request.sentence());
        assertThat(prompt).as("AI 服務收到的提示要求以 %s 解釋", 語言)
                .satisfiesAnyOf(p -> assertThat(p).contains(語言), p -> assertThat(p).contains(LanguageTags.of(語言)));
    }

    @Then("系統回覆 AI 解釋失敗")
    public void 系統回覆AI解釋失敗() {
        ApiResponse response = ai.lastResponse();
        assertThat(response.status()).as("請 AI 解釋的回應狀態（本文：%s）", response.body()).isEqualTo(502);
        assertThat(response.json().path("code").asText()).as("code").isEqualTo("ai_explanation_failed");
        assertThat(ai.callsOfLastRequest()).as("假的 AI 服務收到這次送出的呼叫").isNotEmpty();
    }
}
