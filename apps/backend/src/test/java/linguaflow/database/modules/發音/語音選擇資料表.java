package linguaflow.database.modules.發音;

import java.sql.SQLException;

import io.cucumber.java.en.When;
import linguaflow.backend.drivers.shared.LanguageTags;
import linguaflow.database.drivers.modules.發音.VoiceChoiceTableDriver;

public class 語音選擇資料表 {

    private final VoiceChoiceTableDriver voiceChoices;

    public 語音選擇資料表(VoiceChoiceTableDriver voiceChoices) {
        this.voiceChoices = voiceChoices;
    }

    @When("再寫入 {string} 的語音選擇 {string}")
    public void 再寫入語音選擇(String 語言, String 語音) throws SQLException {
        voiceChoices.attemptRejectedChoice(LanguageTags.of(語言), 語音);
    }
}
