package linguaflow.backend.drivers.modules.標音;

import java.util.Map;

import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;

/** 取得標音的 API 呼叫，並保存本情境最近一次送出的文字、語言與回應。 */
@TestComponent
@ScenarioScope
public class TranscriptionDriver {

    /** 一次取得標音：送出的文字與語言標籤，以及回應。 */
    public record Lookup(String text, String language, ApiResponse response) {
    }

    private final ApiDriver api;
    private Lookup last;

    public TranscriptionDriver(ApiDriver api) {
        this.api = api;
    }

    /** 取得標音並保存給 Then。 */
    public void find(String text, String languageTag) {
        last = new Lookup(text, languageTag, fetch(text, languageTag));
    }

    /** 再讀確認用：不取代保存的回應。 */
    public ApiResponse fetch(String text, String languageTag) {
        return api.get(ApiDriver.withQuery("/api/transcription", Map.of("text", text, "language", languageTag)));
    }

    public Lookup last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未取得標音");
        }
        return last;
    }
}
