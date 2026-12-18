package linguaflow.backend.modules.設定;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.LanguageTags;

public class 學習語言 {

    private final SettingsDriver settings;

    public 學習語言(SettingsDriver settings) {
        this.settings = settings;
    }

    @Given("在網站選擇當前學習語言 {string}")
    public void 在網站選擇當前學習語言(String 語言) {
        settings.chooseLearningLanguageInWebsite(LanguageTags.of(語言));
    }

    @Given("在網站把當前學習語言改回沒有學習語言")
    public void 在網站把當前學習語言改回沒有學習語言() {
        settings.clearLearningLanguage();
    }
}
