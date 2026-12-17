package linguaflow.backend.drivers.modules.查詢解釋;

import java.util.List;
import java.util.Map;

import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.support.FakeClaudeApi;

/** 查詢解釋模組的 AI 解釋：控制假的 AI 服務、送出請 AI 解釋並保存送出的內容與回應。 */
@TestComponent
@ScenarioScope
public class AiExplanationDriver {

    /** 一次請 AI 解釋送出的內容。 */
    public record Request(String text, String sentence, String language, String nativeLanguage) {
    }

    private static final ObjectMapper JSON = new ObjectMapper();

    private final ApiDriver api;
    private final FakeClaudeApi fakeClaude;
    private boolean available = true;
    private Request lastRequest;
    private ApiResponse lastResponse;
    private int callsBeforeLastRequest;

    public AiExplanationDriver(ApiDriver api, FakeClaudeApi fakeClaude) {
        this.api = api;
        this.fakeClaude = fakeClaude;
    }

    /** AI 解釋暫時無法使用：假的 AI 服務每次呼叫都回應伺服器錯誤。 */
    public void makeUnavailable() {
        fakeClaude.fail();
        available = false;
    }

    /** AI 解釋恢復可用：假的 AI 服務回應一段固定的解釋文字，並記下收到的呼叫內容。 */
    public void makeAvailable() {
        fakeClaude.succeedWith("這是依原句寫的解釋：蘋果在這一句裡指水果。");
        available = true;
    }

    public String expectedExplanation() {
        return fakeClaude.successText();
    }

    /** 送出請 AI 解釋；回應必須符合目前假 AI 服務的設定（可用時 200、暫時無法使用時 502）。 */
    public ApiResponse request(Request request) {
        callsBeforeLastRequest = fakeClaude.calls().size();
        lastRequest = request;
        lastResponse = api.post("/api/explanations", Map.of(
                "text", request.text(), "sentence", request.sentence(),
                "language", request.language(), "nativeLanguage", request.nativeLanguage()));
        int expected = available ? 200 : 502;
        if (lastResponse.status() != expected) {
            throw new IllegalStateException("請 AI 解釋應回應 " + expected + "，實際 " + lastResponse.status()
                    + "：" + lastResponse.body());
        }
        return lastResponse;
    }

    /** 以最近一次送出的相同內容再請一次。 */
    public ApiResponse retry() {
        return request(lastRequest());
    }

    public Request lastRequest() {
        if (lastRequest == null) {
            throw new IllegalStateException("本情境尚未請 AI 解釋");
        }
        return lastRequest;
    }

    public ApiResponse lastResponse() {
        if (lastResponse == null) {
            throw new IllegalStateException("本情境尚未請 AI 解釋");
        }
        return lastResponse;
    }

    /** 這個情境中假的 AI 服務收到的全部呼叫。 */
    public List<FakeClaudeApi.Call> calls() {
        return fakeClaude.calls();
    }

    /** 最近一次請 AI 解釋之後，假的 AI 服務新收到的呼叫。 */
    public List<FakeClaudeApi.Call> callsOfLastRequest() {
        return fakeClaude.calls().subList(callsBeforeLastRequest, fakeClaude.calls().size());
    }

    /** 假的 AI 服務收到的最後一次呼叫的提示文字（請求本文中所有字串值接起來）。 */
    public String lastPrompt() {
        var calls = fakeClaude.calls();
        if (calls.isEmpty()) {
            throw new IllegalStateException("假的 AI 服務沒有收到任何呼叫");
        }
        StringBuilder text = new StringBuilder();
        collectText(parse(calls.get(calls.size() - 1).body()), text);
        return text.toString();
    }

    private static JsonNode parse(String body) {
        try {
            return JSON.readTree(body);
        } catch (java.io.IOException e) {
            throw new IllegalStateException("假的 AI 服務收到的本文不是 JSON：" + body, e);
        }
    }

    private static void collectText(JsonNode node, StringBuilder out) {
        if (node.isTextual()) {
            out.append(node.asText()).append('\n');
        } else {
            node.forEach(child -> collectText(child, out));
        }
    }
}
