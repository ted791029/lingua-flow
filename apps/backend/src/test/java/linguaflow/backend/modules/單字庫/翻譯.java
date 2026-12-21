package linguaflow.backend.modules.單字庫;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.java.en.Given;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver;
import linguaflow.backend.drivers.modules.單字庫.VocabularyDriver.Kind;

public class 翻譯 {

    private final VocabularyDriver vocabulary;

    public 翻譯(VocabularyDriver vocabulary) {
        this.vocabulary = vocabulary;
    }

    @Given("把 {string} 的翻譯改為 {string}")
    public void 把的翻譯改為(String 文字, String 翻譯) {
        JsonNode entry = vocabulary.find(文字);
        vocabulary.record(Kind.TRANSLATE, vocabulary.setTranslation(entry, 翻譯));
    }
}
