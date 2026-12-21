package linguaflow.backend.drivers.modules.查詢解釋;

import java.util.Map;

import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.databind.JsonNode;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;

/** 查詢解釋模組的辭典查詢：保存最近一次點選或選取的內容與回應，給「請 AI 解釋」與 Then 使用。 */
@TestComponent
@ScenarioScope
public class DictionaryDriver {

    /** 最近一次點選或選取：文字、類型、語言標籤、所在原句與當時取得的母語。 */
    public record Selection(String text, String type, String language, String sentence, String nativeLanguage) {
    }

    private final ApiDriver api;
    private Selection selection;
    private ApiResponse lastLookup;
    private JsonNode entry;
    private String entryNativeLanguage;

    public DictionaryDriver(ApiDriver api) {
        this.api = api;
    }

    /** 插件以最近一次取得的母語查詢辭典；句子只保存，不送到辭典查詢。 */
    public void lookUp(String sentence, String languageTag, String text, String type) {
        String nativeLanguage = api.get("/api/settings").json().path("nativeLanguage").asText(null);
        selection = new Selection(text, type, languageTag, sentence, nativeLanguage);
        lastLookup = api.get(ApiDriver.withQuery("/api/dictionary", Map.of(
                "text", text, "type", type, "language", languageTag, "nativeLanguage", String.valueOf(nativeLanguage))));
    }

    /** 在單字庫查看解釋時，保存該筆項目與母語，給「在單字庫依例句 {句子} 請 AI 解釋」。 */
    public void rememberEntry(JsonNode entry, String nativeLanguage) {
        this.entry = entry;
        this.entryNativeLanguage = nativeLanguage;
    }

    public JsonNode entry() {
        if (entry == null) {
            throw new IllegalStateException("本情境尚未在單字庫查看任何項目的解釋");
        }
        return entry;
    }

    public String entryNativeLanguage() {
        return entryNativeLanguage;
    }

    /** 保存單字庫項目的辭典查詢回應。 */
    public void recordVocabularyLookup(ApiResponse response) {
        lastLookup = response;
    }

    public Selection selection() {
        if (selection == null) {
            throw new IllegalStateException("本情境尚未點選或選取任何內容");
        }
        return selection;
    }

    public ApiResponse lastLookup() {
        if (lastLookup == null) {
            throw new IllegalStateException("本情境尚未查詢辭典");
        }
        return lastLookup;
    }
}
