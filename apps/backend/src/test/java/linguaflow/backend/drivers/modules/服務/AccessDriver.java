package linguaflow.backend.drivers.modules.服務;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.TestComponent;

import io.cucumber.spring.ScenarioScope;
import linguaflow.backend.drivers.shared.ApiDriver;
import linguaflow.backend.drivers.shared.ApiResponse;
import linguaflow.backend.drivers.shared.TestClock;

/**
 * 以另一台裝置的主機與來源讀取資料。{@code HttpClient} 不允許改 {@code Host}，因此直接以 socket 送出 HTTP 請求。
 * 另一台裝置的位址是測試資料，不在允許的主機與來源中。
 */
@TestComponent
@ScenarioScope
public class AccessDriver {

    private static final String OTHER_DEVICE = "192.168.0.10:8080";

    private final int port;
    private ApiResponse last;
    private String path;

    public AccessDriver(@Value("${local.server.port}") int port) {
        this.port = port;
    }

    /** 資料名稱對應的讀取 API 路徑。 */
    public static String pathOf(String data) {
        LocalDate today = LocalDate.now();
        return switch (data) {
            case "設定" -> "/api/settings";
            case "單字庫" -> ApiDriver.withQuery("/api/vocabulary", Map.of("type", "word"));
            case "學習時間" -> ApiDriver.withQuery("/api/study-time", Map.of("from", today.toString(), "to", today.toString()));
            case "詞彙量" -> "/api/vocabulary-counts";
            case "跟讀句數" -> ApiDriver.withQuery("/api/shadowing", Map.of("from", today.toString(), "to", today.toString()));
            case "介面文字" -> "/api/interface-texts";
            case "複習進度" -> ApiDriver.withQuery("/api/review",
                    Map.of("now", TestClock.format(OffsetDateTime.now())));
            default -> throw new IllegalArgumentException("尚未支援的資料：" + data);
        };
    }

    public void readFromOtherDevice(String data) {
        path = pathOf(data);
        last = send(path, OTHER_DEVICE, "http://" + OTHER_DEVICE);
    }

    public ApiResponse last() {
        if (last == null) {
            throw new IllegalStateException("本情境尚未從其他裝置連線");
        }
        return last;
    }

    /** 以本機網站的主機與來源再讀一次同一支 API（不改變保存的回應）。 */
    public ApiResponse readFromThisComputer() {
        String host = "127.0.0.1:" + port;
        return send(path, host, "http://" + host);
    }

    private ApiResponse send(String requestPath, String host, String origin) {
        try (Socket socket = new Socket(InetAddress.getByName("127.0.0.1"), port)) {
            socket.setSoTimeout(10_000);
            String request = "GET " + requestPath + " HTTP/1.0\r\nHost: " + host + "\r\nOrigin: " + origin
                    + "\r\n\r\n";
            socket.getOutputStream().write(request.getBytes(StandardCharsets.UTF_8));
            socket.getOutputStream().flush();
            return parse(socket.getInputStream());
        } catch (IOException e) {
            throw new IllegalStateException("呼叫 GET " + requestPath + " 失敗", e);
        }
    }

    private static ApiResponse parse(InputStream in) throws IOException {
        ByteArrayOutputStream raw = new ByteArrayOutputStream();
        in.transferTo(raw);
        String text = raw.toString(StandardCharsets.UTF_8);
        int status = Integer.parseInt(text.substring(9, 12));
        int split = text.indexOf("\r\n\r\n");
        String body = text.substring(split + 4);
        return new ApiResponse(status, body);
    }
}
