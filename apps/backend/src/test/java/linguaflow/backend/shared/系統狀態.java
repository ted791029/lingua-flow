package linguaflow.backend.shared;

import java.time.OffsetDateTime;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestClock;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import linguaflow.support.FakeClaudeApi;

public class 系統狀態 {

    // 預設值來源：specs/truth/features/backend/dsl.md 句型「系統處於 {前置狀態}」與各 feature 的 `# 預設值：` 註解。
    private static final String DEFAULT_NATIVE_LANGUAGE = "zh-Hant";
    private static final String DEFAULT_LEARNING_LANGUAGE = "en";

    private final TestDatabaseDriver database;
    private final SettingsDriver settings;
    private final VocabularyDriver vocabulary;
    private final FakeClaudeApi fakeClaude;

    public 系統狀態(TestDatabaseDriver database, SettingsDriver settings, VocabularyDriver vocabulary,
            FakeClaudeApi fakeClaude) {
        this.database = database;
        this.settings = settings;
        this.vocabulary = vocabulary;
        this.fakeClaude = fakeClaude;
    }

    @Given("系統處於 {string}")
    public void 系統處於(String 前置狀態) {
        switch (前置狀態) {
            case "設定完成", "觀看英文影片" -> reset();
            case "尚未選擇學習語言" -> {
                resetData();
                settings.configureNativeOnly(DEFAULT_NATIVE_LANGUAGE);
            }
            case "尚未設定母語" -> resetData();
            case "已有單字" -> {
                reset();
                addVocabulary();
            }
            default -> throw new IllegalArgumentException("尚未支援的前置狀態：" + 前置狀態);
        }
    }

    private void resetData() {
        database.restoreInterfaceTexts();
        database.resetUserData();
        database.seedDictionary();
        fakeClaude.reset();
    }

    private void reset() {
        resetData();
        settings.configure(DEFAULT_NATIVE_LANGUAGE, DEFAULT_LEARNING_LANGUAGE);
    }

    /** 「已有單字」的單字庫（查詢解釋 feature 的 `# 預設值：` 註解）；加入的語言必須是當前學習語言，所以先加日文再回到英文。 */
    private void addVocabulary() {
        settings.chooseLearningLanguage("ja");
        add("行きました", "word", "ja", "記憶中", "映画を見に行きました。");
        settings.chooseLearningLanguage(DEFAULT_LEARNING_LANGUAGE);
        add("home", "word", "en", "已熟練", "So long story short, we stayed home.");
        add("call it a day", "phrase", "en", "記憶中", "Let's call it a day.");
        add("apple", "word", "en", "記憶中", "I ate an apple this morning.");
    }

    private void add(String text, String type, String language, String status, String sentence) {
        // 起點加入的項目以測試主機的現在時刻為加入時刻
        ApiResponse response = vocabulary.add(text, type, language, status, sentence,
                TestClock.format(OffsetDateTime.now()));
        if (response.status() != 201) {
            throw new IllegalStateException("建立起點時加入 " + text + " 回應 " + response.status() + "：" + response.body());
        }
    }
}
