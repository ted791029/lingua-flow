package linguaflow.backend.modules.發音;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.設定.SettingsDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.backend.drivers.shared.TestDatabaseDriver;
import linguaflow.backend.drivers.shared.TestDatabaseDriver.StoredVoice;

public class 語音選擇 {

    // 語音名稱對應的完整名稱（backend/dsl.md 句型「為 {語言} 選擇語音 {語音}」，Hazel 為 ChosenVoice 的範例）。
    private static final Map<String, String> VOICES = Map.of(
            "Hazel", "Microsoft Hazel - English (United Kingdom)",
            "Ayumi", "Microsoft Ayumi - Japanese (Japan)");
    // 和已選的語音不同，才看得出被拒絕的選擇有沒有改掉原本的語音
    private static final String OTHER_VOICE_ID = "Microsoft Zira - English (United States)";
    private static final String AUTOMATIC = "自動";

    private final SettingsDriver settings;
    private final TestDatabaseDriver database;

    public 語音選擇(SettingsDriver settings, TestDatabaseDriver database) {
        this.settings = settings;
        this.database = database;
    }

    @When("為 {string} 選擇語音 {string}")
    public void 選擇語音(String 語言, String 語音) {
        String voice = fullName(語音);
        ApiResponse response = settings.chooseVoice(LanguageTags.of(語言), Map.of("id", voice, "name", voice));
        // 這句也寫在 Given，選擇合格的語音必須成功
        assertThat(response.status()).as("選擇語音的回應（本文：%s）", response.body()).isEqualTo(200);
    }

    @When("為 {string} 選擇沒有名稱的語音")
    public void 選擇沒有名稱的語音(String 語言) {
        settings.chooseVoice(LanguageTags.of(語言), Map.of("id", OTHER_VOICE_ID, "name", ""));
    }

    @When("為 {string} 把語音改回自動")
    public void 把語音改回自動(String 語言) {
        settings.chooseVoice(LanguageTags.of(語言), null);
    }

    @Then("設定中 {string} 的語音為 {string}")
    public void 設定中的語音為(String 語言, String 語音) {
        String primary = LanguageTags.of(語言).split("-")[0];
        // 回應斷言
        ApiResponse response = settings.lastSettings();
        assertThat(response.status()).as("設定的回應（本文：%s）", response.body()).isEqualTo(200);
        JsonNode choices = response.json().path("voiceChoices");
        assertThat(choices.isArray()).as("回應附上語音的選擇：%s", response.body()).isTrue();
        List<JsonNode> matching = new ArrayList<>();
        for (JsonNode choice : choices) {
            if (choice.path("language").asText().equals(primary)) {
                matching.add(choice);
            }
        }
        // 查證斷言：權威狀態
        List<StoredVoice> stored = database.freshVoiceChoices(primary);
        if (AUTOMATIC.equals(語音)) {
            assertThat(matching).as("回應沒有 %s 的語音選擇", primary).isEmpty();
            assertThat(stored).as("voice_choices 沒有 %s 的列", primary).isEmpty();
            return;
        }
        String voice = fullName(語音);
        assertThat(matching).as("回應中 %s 的語音選擇", primary).hasSize(1);
        assertThat(matching.get(0).path("voice").path("id").asText()).isEqualTo(voice);
        assertThat(matching.get(0).path("voice").path("name").asText()).isEqualTo(voice);
        assertThat(stored).as("voice_choices 中 %s 的列", primary).containsExactly(new StoredVoice(voice, voice));
    }

    private static String fullName(String 語音) {
        String name = VOICES.get(語音);
        if (name == null) {
            throw new IllegalArgumentException("沒有對照的語音：" + 語音);
        }
        return name;
    }
}
