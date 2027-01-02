package linguaflow.backend.shared;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.服務.AccessDriver;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import linguaflow.backend.drivers.modules.複習.ReviewDriver;
import linguaflow.shared.domain.Language;

/** 「系統拒絕這次操作，因為 {原因}」：各原因對應的狀態碼與 code 依 dsl.md；原因隨各 feature 的任務逐步支援。 */
public class 拒絕 {

    private final SettingsDriver settings;
    private final VocabularyDriver vocabulary;
    private final ApiDriver api;
    private final AccessDriver access;

    private final ReviewDriver review;
    private final TestDatabaseDriver database;

    public 拒絕(SettingsDriver settings, VocabularyDriver vocabulary, ApiDriver api, AccessDriver access,
            ReviewDriver review, TestDatabaseDriver database) {
        this.review = review;
        this.database = database;
        this.access = access;
        this.settings = settings;
        this.vocabulary = vocabulary;
        this.api = api;
    }

    @Then("系統拒絕這次操作，因為 {string}")
    public void 系統拒絕這次操作因為(String 原因) {
        switch (原因) {
            case "學習語言不能與母語相同" -> assertSettingsRejected(409, "language_conflict");
            case "不能改回沒有學習語言" -> assertSettingsRejected(400, "invalid_request");
            case "翻譯不能是空白" -> assertTranslationRejected();
            case "只能從這台電腦使用" -> assertOriginRejected();
            case "時刻不正確" -> assertTimeRejected();
            case "語音不正確" -> assertVoiceRejected();
            default -> throw new IllegalArgumentException("尚未支援的拒絕原因：" + 原因);
        }
    }

    /** 回應斷言：400 與 invalid_request；查證斷言：這次的選擇或加入沒有寫入資料庫。 */
    private void assertTimeRejected() {
        if (review.hasChoice()) {
            var choice = review.choice();
            assertInvalidRequest(choice.response());
            assertThat(database.freshAnswerIdCount(choice.id())).as("這次的選擇沒有保存").isZero();
            return;
        }
        assertInvalidRequest(vocabulary.lastOperation().responses()[0]);
        var attempt = vocabulary.lastAddAttempt();
        assertThat(database.freshTextCount(Language.of(attempt.language()).primary(), attempt.text()))
                .as("單字庫沒有 %s", attempt.text()).isZero();
    }

    private static void assertInvalidRequest(ApiResponse response) {
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(400);
        assertThat(response.json().path("code").asText()).as("回應的 code").isEqualTo("invalid_request");
    }

    /** 回應斷言：403 與 forbidden_origin，只有 code 與 message；查證斷言：以本機的主機與來源讀同一支 API 回 200。 */
    private void assertOriginRejected() {
        ApiResponse response = access.last();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(403);
        assertThat(response.json().path("code").asText()).as("回應的 code").isEqualTo("forbidden_origin");
        var fields = new java.util.TreeSet<String>();
        response.json().fieldNames().forEachRemaining(fields::add);
        assertThat(fields).as("被拒絕的回應不含任何資料欄位").containsExactly("code", "message");
        assertThat(access.readFromThisComputer().status()).as("以本機的主機與來源讀同一支 API").isEqualTo(200);
    }

    /** 回應斷言：400 與 blank_translation；查證斷言：再讀該筆項目，翻譯與動作前相同。 */
    private void assertTranslationRejected() {
        var attempt = vocabulary.lastTranslationAttempt();
        ApiResponse response = attempt.response();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(400);
        assertThat(response.json().path("code").asText()).as("回應的 code").isEqualTo("blank_translation");
        ApiResponse page = api.get(ApiDriver.withQuery("/api/vocabulary",
                Map.of("type", attempt.type(), "search", attempt.text())));
        assertThat(page.status()).isEqualTo(200);
        String after = null;
        for (var item : page.json().path("items")) {
            if (item.path("text").asText().equals(attempt.text())) {
                after = item.path("translation").isNull() ? null : item.path("translation").asText();
            }
        }
        assertThat(after).as("翻譯沒有改變").isEqualTo(attempt.before());
    }

    /** 回應斷言：400 與 invalid_request；查證斷言：再讀設定，語音的選擇與動作前相同。 */
    private void assertVoiceRejected() {
        assertInvalidRequest(settings.lastChange());
        var after = settings.currentSettings();
        assertThat(after.status()).isEqualTo(200);
        assertThat(after.json().path("voiceChoices").isArray()).as("設定附上語音的選擇：%s", after.body()).isTrue();
        assertThat(after.json().path("voiceChoices")).as("語音的選擇沒有改變")
                .isEqualTo(settings.settingsBefore().path("voiceChoices"));
    }

    /** 回應斷言：狀態碼與 code；查證斷言：再讀設定，與動作前的設定相同。 */
    private void assertSettingsRejected(int status, String code) {
        ApiResponse response = settings.lastChange();
        assertThat(response.status()).as("回應狀態（本文：%s）", response.body()).isEqualTo(status);
        assertThat(response.json().path("code").asText()).as("回應的 code").isEqualTo(code);
        var after = settings.currentSettings();
        assertThat(after.status()).isEqualTo(200);
        var before = settings.settingsBefore();
        assertThat(after.json().path("nativeLanguage")).as("母語沒有改變").isEqualTo(before.path("nativeLanguage"));
        assertThat(after.json().path("learningLanguage")).as("學習語言沒有改變").isEqualTo(before.path("learningLanguage"));
    }
}
