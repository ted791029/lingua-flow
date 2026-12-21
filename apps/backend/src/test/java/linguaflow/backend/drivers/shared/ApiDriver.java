package linguaflow.backend.drivers.shared;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.TestComponent;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.cucumber.spring.ScenarioScope;

/**
 * 呼叫實際啟動的 LinguaFlow 後端 API。所有請求都帶本機網站的主機與來源
 * （{@code Host} 為 {@code 127.0.0.1} 加測試埠，{@code Origin} 為 {@code http://127.0.0.1} 加同一個測試埠，
 * 依 {@code openapi.yaml} 的 info.description）。
 */
@TestComponent
@ScenarioScope
public class ApiDriver {

    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(5);

    private final HttpClient client = HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build();
    private final ObjectMapper json = new ObjectMapper();
    private final int port;

    public ApiDriver(@Value("${local.server.port}") int port) {
        this.port = port;
    }

    public ApiResponse get(String path) {
        return send(request(path).GET().build());
    }

    public ApiResponse put(String path, Map<String, ?> body) {
        return send(request(path).header("Content-Type", "application/json").PUT(jsonBody(body)).build());
    }

    public ApiResponse post(String path, Object body) {
        return send(request(path).header("Content-Type", "application/json").POST(jsonBody(body)).build());
    }

    public ApiResponse delete(String path) {
        return send(request(path).DELETE().build());
    }

    /** 組出帶查詢參數的路徑，參數值以 UTF-8 編碼。 */
    public static String withQuery(String path, Map<String, String> query) {
        StringBuilder url = new StringBuilder(path);
        char separator = '?';
        for (var parameter : query.entrySet()) {
            url.append(separator).append(parameter.getKey()).append('=')
                    .append(java.net.URLEncoder.encode(parameter.getValue(), java.nio.charset.StandardCharsets.UTF_8));
            separator = '&';
        }
        return url.toString();
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .timeout(REQUEST_TIMEOUT)
                .header("Origin", "http://127.0.0.1:" + port);
    }

    private HttpRequest.BodyPublisher jsonBody(Object body) {
        try {
            return BodyPublishers.ofString(json.writeValueAsString(body));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("無法把請求內容轉成 JSON", e);
        }
    }

    private ApiResponse send(HttpRequest request) {
        try {
            var response = client.send(request, BodyHandlers.ofString());
            return new ApiResponse(response.statusCode(), response.body());
        } catch (IOException e) {
            throw new IllegalStateException("呼叫 " + request.method() + " " + request.uri() + " 失敗", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("呼叫被中斷：" + request.uri(), e);
        }
    }
}
