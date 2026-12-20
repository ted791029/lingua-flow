package linguaflow.backend.modules.單字庫;

import io.cucumber.java.en.When;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;

public class 狀態 {

    private final VocabularyDriver vocabulary;

    public 狀態(VocabularyDriver vocabulary) {
        this.vocabulary = vocabulary;
    }

    @When("在單字庫把 {string} 切換為 {string}")
    public void 在單字庫把切換為(String 文字, String 狀態) {
        vocabulary.record(Kind.SWITCH_STATUS, vocabulary.switchStatus(vocabulary.idOf(文字), 狀態));
    }

    @When("在解釋面板把 {string} 切換為 {string}，例句 {string}")
    public void 在解釋面板把切換為例句(String 文字, String 狀態, String 句子) {
        vocabulary.record(Kind.SWITCH_STATUS, vocabulary.switchStatus(vocabulary.idOf(文字), 狀態, 句子, false));
    }

    @When("在自動翻譯字幕的解釋面板把 {string} 切換為 {string}，例句 {string}")
    public void 在自動翻譯字幕的解釋面板把切換為例句(String 文字, String 狀態, String 句子) {
        vocabulary.record(Kind.SWITCH_STATUS, vocabulary.switchStatus(vocabulary.idOf(文字), 狀態, 句子, true));
    }
}
