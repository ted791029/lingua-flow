package linguaflow.backend.modules.設定;

import static org.assertj.core.api.Assertions.assertThat;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;

public class 母語 {

    private final SettingsDriver settings;
    private final TestDatabaseDriver database;
    private final VocabularyDriver vocabulary;

    public 母語(SettingsDriver settings, TestDatabaseDriver database, VocabularyDriver vocabulary) {
        this.vocabulary = vocabulary;
        this.settings = settings;
        this.database = database;
    }

    @Given("在網站把母語改為 {string}")
    public void 在網站把母語改為(String 語言) {
        settings.changeNativeLanguage(tag(語言));
    }

    @Then("插件取得的母語為 {string}")
    public void 插件取得的母語為(String 語言) {
        String tag = tag(語言);
        var response = settings.lastSettings();
        assertThat(response.status()).as("設定 API 的回應狀態").isEqualTo(200);
        assertThat(response.json().path("nativeLanguage").asText(null)).as("回應的母語").isEqualTo(tag);
        assertThat(database.freshNativeLanguage()).as("資料庫 settings 的母語").isEqualTo(tag);
    }

    @Then("插件取得的母語尚未設定")
    public void 插件取得的母語尚未設定() {
        var response = vocabulary.lastOperation().responses()[0];
        assertThat(response.status()).as("設定 API 的回應狀態").isEqualTo(200);
        assertThat(response.json().path("nativeLanguage").isNull()).as("回應的母語為 null：%s", response.body()).isTrue();
        assertThat(database.freshNativeLanguage()).as("資料庫 settings 的母語").isNull();
    }

    private static String tag(String 語言) {
        return LanguageTags.of(語言);
    }
}
