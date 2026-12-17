package linguaflow.backend.drivers.shared;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** 一次 API 呼叫的回應：狀態碼與回應本文。 */
public record ApiResponse(int status, String body) {

    private static final ObjectMapper JSON = new ObjectMapper();

    /** 回應本文的 JSON；本文為空（例如 204）時回傳 null。 */
    public JsonNode json() {
        if (body == null || body.isBlank()) {
            return null;
        }
        try {
            return JSON.readTree(body);
        } catch (java.io.IOException e) {
            throw new IllegalStateException("回應本文不是 JSON：" + body, e);
        }
    }
}
