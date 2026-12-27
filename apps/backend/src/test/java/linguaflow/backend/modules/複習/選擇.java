package linguaflow.backend.modules.複習;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.複習.ReviewDriver;
import linguaflow.backend.drivers.modules.複習.ReviewDriver.Choice;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 選擇 {

    private final ReviewDriver review;
    private final TestDatabaseDriver database;

    public 選擇(ReviewDriver review, TestDatabaseDriver database) {
        this.review = review;
        this.database = database;
    }

    @Given("對 {string} 選擇 {string}")
    public void 對選擇(String 文字, String 選擇) {
        review.choose(文字, 選擇);
    }

    @Given("重試保存複習結果")
    public void 重試保存複習結果() {
        review.retry();
    }

    @Given("LinguaFlow 服務無法連線")
    public void 服務無法連線() {
        review.goOffline();
    }

    @Given("LinguaFlow 服務恢復連線")
    public void 服務恢復連線() {
        review.goOnline();
    }

    @Given("在另一個分頁對 {string} 選擇 {string}")
    public void 在另一個分頁選擇(String 文字, String 選擇) {
        review.chooseInAnotherTab(文字, 選擇);
    }

    @Then("這次選擇沒有計入")
    public void 這次選擇沒有計入() {
        Choice choice = review.choice();
        JsonNode body = ok(choice);
        assertThat(body.path("counted").asBoolean(true)).as("counted").isFalse();
        assertThat(body.path("streak").isNull()).as("streak 為 null").isTrue();
        assertThat(body.path("worthMastering").asBoolean(true)).as("worthMastering").isFalse();
        // 權威狀態：沒有這次的識別碼；項目還有進度時只有另一個分頁的那一次計入
        assertThat(database.freshAnswerIdCount(choice.id())).isZero();
        database.freshProgress(choice.entryId()).ifPresent(progress -> assertThat(progress.answerCount())
                .as("answer_count").isEqualTo(choice.answerCount() + 1));
    }

    @Then("系統建議把 {string} 改成已熟練")
    public void 系統建議改成已熟練(String 原文) {
        Choice choice = review.choice();
        JsonNode body = assertSaved(原文, choice, true);
        // 權威狀態：建議時選擇已保存，項目仍是記憶中
        assertThat(database.freshEntryStatus(choice.entryId())).isEqualTo("memorizing");
        assertProgress(choice, body);
    }

    @Then("系統沒有建議把 {string} 改成已熟練")
    public void 系統沒有建議改成已熟練(String 原文) {
        Choice choice = review.choice();
        assertProgress(choice, assertSaved(原文, choice, false));
    }

    private JsonNode assertSaved(String 原文, Choice choice, boolean worthMastering) {
        JsonNode body = ok(choice);
        assertThat(body.path("counted").asBoolean()).as("counted").isTrue();
        assertThat(body.path("worthMastering").isBoolean()).as("有 worthMastering").isTrue();
        assertThat(body.path("worthMastering").asBoolean()).as("worthMastering").isEqualTo(worthMastering);
        assertThat(choice.text()).as("這次選擇的卡片").isEqualTo(原文);
        return body;
    }

    private void assertProgress(Choice choice, JsonNode body) {
        var progress = database.freshProgress(choice.entryId()).orElseThrow();
        assertThat(progress.streak()).isEqualTo(body.path("streak").asInt());
        assertThat(progress.lastAnswerId()).isEqualTo(choice.id());
    }

    private static JsonNode ok(Choice choice) {
        ApiResponse response = choice.response();
        assertThat(response).as("選擇有送出").isNotNull();
        assertThat(response.status()).as("保存選擇的回應（本文：%s）", response.body()).isEqualTo(200);
        return response.json();
    }
}
