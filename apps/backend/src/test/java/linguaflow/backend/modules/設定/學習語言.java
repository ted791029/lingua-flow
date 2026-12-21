package linguaflow.backend.modules.設定;

import static org.assertj.core.api.Assertions.assertThat;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 學習語言 {

    private final SettingsDriver settings;
    private final TestDatabaseDriver database;

    public 學習語言(SettingsDriver settings, TestDatabaseDriver database) {
        this.settings = settings;
        this.database = database;
    }

    @Given("在網站選擇當前學習語言 {string}")
    public void 在網站選擇當前學習語言(String 語言) {
        settings.chooseLearningLanguageInWebsite(LanguageTags.of(語言));
    }

    @Given("在網站把當前學習語言改回沒有學習語言")
    public void 在網站把當前學習語言改回沒有學習語言() {
        settings.clearLearningLanguage();
    }

    @When("查看設定")
    public void 查看設定() {
        settings.fetchSettings();
    }

    @Then("設定的當前學習語言為 {string}")
    public void 設定的當前學習語言為(String 語言) {
        // 回應斷言
        String primary = LanguageTags.of(語言).split("-")[0];
        ApiResponse response = settings.lastSettings();
        assertThat(response.status()).as("設定的回應（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("learningLanguage").asText(null)).as("回應的當前學習語言").isEqualTo(primary);
        // 查證斷言：權威狀態
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的當前學習語言").isEqualTo(primary);
    }

    @Then("設定的當前學習語言尚未選擇")
    public void 設定的當前學習語言尚未選擇() {
        // 回應斷言
        ApiResponse response = settings.lastSettings();
        assertThat(response.status()).as("設定的回應（本文：%s）", response.body()).isEqualTo(200);
        assertThat(response.json().path("learningLanguage").isNull()).as("回應的當前學習語言為 null：%s", response.body())
                .isTrue();
        // 查證斷言：權威狀態
        assertThat(database.freshLearningLanguage()).as("資料庫 settings 的當前學習語言").isNull();
    }
}
