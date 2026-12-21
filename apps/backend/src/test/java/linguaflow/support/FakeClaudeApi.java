package linguaflow.support;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;

/** 測試啟動的假 Claude API：可切換成功、錯誤與逾時，並保留收到的呼叫紀錄。 */
public class FakeClaudeApi implements AutoCloseable {

    public enum Mode {
        SUCCESS,
        ERROR,
        TIMEOUT
    }

    /** 收到的一次呼叫。 */
    public record Call(String method, String path, String body) {
    }

    private static final long TIMEOUT_MILLIS = 60_000;

    private final HttpServer server;
    private final List<Call> calls = new CopyOnWriteArrayList<>();
    private volatile Mode mode = Mode.SUCCESS;
    private volatile String successText = "這是假的 AI 解釋";

    public FakeClaudeApi(int port) throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 0);
        server.setExecutor(Executors.newCachedThreadPool());
        server.createContext("/", this::handle);
        server.start();
    }

    public int port() {
        return server.getAddress().getPort();
    }

    public String baseUrl() {
        return "http://127.0.0.1:" + port();
    }

    public void succeedWith(String text) {
        this.successText = text;
        this.mode = Mode.SUCCESS;
    }

    public void fail() {
        this.mode = Mode.ERROR;
    }

    public void timeout() {
        this.mode = Mode.TIMEOUT;
    }

    public String successText() {
        return successText;
    }

    public List<Call> calls() {
        return List.copyOf(calls);
    }

    public void reset() {
        calls.clear();
        mode = Mode.SUCCESS;
    }

    private void handle(HttpExchange exchange) throws IOException {
        String body;
        try (InputStream in = exchange.getRequestBody()) {
            body = new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
        calls.add(new Call(exchange.getRequestMethod(), exchange.getRequestURI().getPath(), body));
        switch (mode) {
            case SUCCESS -> respond(exchange, 200, successBody());
            case ERROR -> respond(exchange, 500,
                    "{\"type\":\"error\",\"error\":{\"type\":\"api_error\",\"message\":\"fake error\"}}");
            case TIMEOUT -> {
                try {
                    Thread.sleep(TIMEOUT_MILLIS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                exchange.close();
            }
        }
    }

    private String successBody() {
        String escaped = successText.replace("\\", "\\\\").replace("\"", "\\\"");
        return "{\"id\":\"msg_fake\",\"type\":\"message\",\"role\":\"assistant\",\"model\":\"fake\","
                + "\"content\":[{\"type\":\"text\",\"text\":\"" + escaped + "\"}],"
                + "\"stop_reason\":\"end_turn\",\"stop_sequence\":null,"
                + "\"usage\":{\"input_tokens\":1,\"output_tokens\":1}}";
    }

    private void respond(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    @Override
    public void close() {
        server.stop(0);
    }
}
