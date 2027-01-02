package linguaflow.settings;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.sql.Connection;
import java.sql.Statement;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import javax.sql.DataSource;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import linguaflow.LinguaFlowApplication;

/** 同一種語言同時第一次選語音（20261230-233556/FR-017、data-correctness 動作 1）。只使用測試用的資料庫。 */
@SpringBootTest(classes = LinguaFlowApplication.class, webEnvironment = WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class VoiceChoiceConcurrencyTest {

    private static final String TABLE = "linguaflow_test.voice_choices";

    private final HttpClient client = HttpClient.newHttpClient();

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private DataSource dataSource;

    @Value("${local.server.port}")
    private int port;

    @BeforeEach
    void noChoiceYet() {
        jdbc.update("DELETE FROM " + TABLE);
    }

    @Test
    void simultaneousFirstChoicesBothSucceedAndLeaveOneCompleteChoice() throws Exception {
        CompletableFuture<HttpResponse<String>> first;
        CompletableFuture<HttpResponse<String>> second;
        // 先鎖住空的範圍，讓兩個請求都讀完、停在寫入的地方，放開後才同時寫
        try (Connection gate = dataSource.getConnection()) {
            gate.setAutoCommit(false);
            try (Statement statement = gate.createStatement()) {
                statement.executeQuery("SELECT * FROM " + TABLE + " WHERE language = 'en' FOR UPDATE").close();
                first = choose("voice-a", "Voice A");
                second = choose("voice-b", "Voice B");
                Thread.sleep(2000);
                assertThat(first).isNotDone();
                assertThat(second).isNotDone();
            } finally {
                gate.rollback();
                gate.setAutoCommit(true);
            }
        }

        assertSucceeded(first);
        assertSucceeded(second);
        assertThat(choices()).singleElement()
                .isIn(Map.of("language", "en", "voice_id", "voice-a", "voice_name", "Voice A"),
                        Map.of("language", "en", "voice_id", "voice-b", "voice_name", "Voice B"));
    }

    @Test
    void repeatingTheSameChoiceChangesNothing() throws Exception {
        assertSucceeded(choose("voice-a", "Voice A"));
        List<Map<String, Object>> once = choices();

        assertSucceeded(choose("voice-a", "Voice A"));

        assertThat(choices()).hasSize(1).isEqualTo(once);
    }

    private List<Map<String, Object>> choices() {
        return jdbc.queryForList("SELECT language, voice_id, voice_name FROM " + TABLE);
    }

    private static void assertSucceeded(CompletableFuture<HttpResponse<String>> request) throws Exception {
        HttpResponse<String> response = request.get(30, TimeUnit.SECONDS);
        assertThat(response.statusCode()).as(response.body()).isEqualTo(200);
    }

    private CompletableFuture<HttpResponse<String>> choose(String id, String name) throws JsonProcessingException {
        String origin = "http://127.0.0.1:" + port;
        HttpRequest request = HttpRequest.newBuilder(URI.create(origin + "/api/settings/voice"))
                .timeout(Duration.ofSeconds(30))
                .header("Origin", origin)
                .header("Content-Type", "application/json")
                .PUT(BodyPublishers.ofString(new ObjectMapper().writeValueAsString(
                        Map.of("language", "en", "voice", Map.of("id", id, "name", name)))))
                .build();
        return client.sendAsync(request, BodyHandlers.ofString());
    }
}
