package linguaflow.lookup;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import javax.sql.DataSource;

import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.TypeExcludeFilter;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.core.type.classreading.MetadataReader;
import org.springframework.core.type.classreading.MetadataReaderFactory;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import linguaflow.LinguaFlowApplication;
import linguaflow.lookup.application.Transcriptions;
import linguaflow.lookup.domain.Transcription;
import linguaflow.lookup.domain.TranscriptionSource;
import linguaflow.shared.domain.Language;

/**
 * 標音取得或寫入失敗、兩個服務同時第一次寫入時的行為（20261230-233556/NFR-004、data-correctness 動作 3）。
 * 每個案例自行啟動實際的服務，只使用測試用的資料庫。
 */
class TranscriptionFailureTest {

    private static final String TRANSCRIPTIONS = "linguaflow_dict_test.transcriptions";
    private static final String RELEASES = "linguaflow_dict_test.transcription_releases";

    /** 查詢標音一律丟出例外的服務。 */
    static class ThrowingSource {

        @Bean
        @Primary
        Transcriptions failingTranscriptions() {
            return new Transcriptions(List.of(new TranscriptionSource() {
                @Override
                public Language language() {
                    return Language.of("en");
                }

                @Override
                public Optional<Transcription> find(String text) {
                    throw new IllegalStateException("標音來源故障");
                }
            }));
        }
    }

    /** 寫入一部分標音後失敗。 */
    static class FailingWrite {

        static final AtomicInteger FAILED = new AtomicInteger();

        @Bean
        @Primary
        JdbcTemplate failingJdbcTemplate(DataSource dataSource) {
            return new JdbcTemplate(dataSource) {
                @Override
                public int[] batchUpdate(String sql, List<Object[]> arguments) {
                    if (!sql.contains(TRANSCRIPTIONS + " ")) {
                        return super.batchUpdate(sql, arguments);
                    }
                    super.batchUpdate(sql, arguments.subList(0, arguments.size() / 2));
                    FAILED.incrementAndGet();
                    throw new DataAccessResourceFailureException("寫到一半失敗");
                }
            };
        }
    }

    /** 兩個服務在更新標音前互相等待，並拉長刪除到寫入之間的時間，讓兩邊的交易重疊。 */
    static class SimultaneousWrite {

        static final CyclicBarrier BOTH_UPDATING = new CyclicBarrier(2);
        static final AtomicInteger WRITTEN = new AtomicInteger();
        static final AtomicInteger FAILED = new AtomicInteger();

        @Bean
        @Primary
        JdbcTemplate waitingJdbcTemplate(DataSource dataSource) {
            return new JdbcTemplate(dataSource) {
                private boolean waited;

                private synchronized void waitForTheOther(String sql) {
                    if (waited || !sql.contains(RELEASES)) {
                        return;
                    }
                    waited = true;
                    try {
                        BOTH_UPDATING.await(90, TimeUnit.SECONDS);
                    } catch (Exception e) {
                        throw new IllegalStateException("另一個服務沒有開始更新", e);
                    }
                }

                @Override
                public int update(String sql, Object... arguments) {
                    waitForTheOther(sql);
                    int rows = super.update(sql, arguments);
                    if (sql.startsWith("DELETE FROM " + TRANSCRIPTIONS)) {
                        pause();
                    }
                    return rows;
                }

                @Override
                public <T> T queryForObject(String sql, Class<T> type, Object... arguments) {
                    waitForTheOther(sql);
                    return super.queryForObject(sql, type, arguments);
                }

                @Override
                public int[] batchUpdate(String sql, List<Object[]> arguments) {
                    if (!sql.contains(TRANSCRIPTIONS + " ")) {
                        return super.batchUpdate(sql, arguments);
                    }
                    try {
                        int[] rows = super.batchUpdate(sql, arguments);
                        WRITTEN.incrementAndGet();
                        return rows;
                    } catch (RuntimeException e) {
                        FAILED.incrementAndGet();
                        throw e;
                    }
                }
            };
        }

        private static void pause() {
            try {
                Thread.sleep(1500);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(e);
            }
        }
    }

    /** 啟動服務時只掃描產品的類別，不掃到測試的元件。 */
    private static class ProductClassesOnly extends TypeExcludeFilter {

        @Override
        public boolean match(MetadataReader reader, MetadataReaderFactory factory) throws IOException {
            return reader.getResource().getURL().toString().contains("/test-classes/");
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof ProductClassesOnly;
        }

        @Override
        public int hashCode() {
            return ProductClassesOnly.class.hashCode();
        }
    }

    @Test
    void failingSourceDoesNotBlockVocabularyAndReview() throws Exception {
        try (ConfigurableApplicationContext service = start(ThrowingSource.class)) {
            assertThat(service.getBean(Transcriptions.class).find("apple", Language.of("en"))).isEmpty();

            JdbcTemplate jdbc = service.getBean(JdbcTemplate.class);
            jdbc.update("DELETE FROM linguaflow_test.example_sentences");
            jdbc.update("DELETE FROM linguaflow_test.vocabulary_entries");
            Api api = new Api(service);
            api.send("PUT", "/api/settings/learning-language", Map.of("learningLanguage", "en"), 200);
            api.send("PUT", "/api/settings/native-language", Map.of("nativeLanguage", "zh-Hant"), 200);

            JsonNode added = api.send("POST", "/api/vocabulary", Map.of("text", "apple", "type", "word", "language",
                    "en", "status", "memorizing", "example", Map.of("original", "I ate an apple."), "now",
                    "2027-01-01T10:00:00+08:00"), 201);
            JsonNode explanation = api.send("GET",
                    "/api/vocabulary/" + added.get("id").asLong() + "/dictionary?nativeLanguage=zh-Hant", null, 200);
            assertThat(explanation.hasNonNull("result")).isTrue();
            assertThat(explanation.hasNonNull("transcription")).isFalse();
            JsonNode review = api.send("GET", "/api/review?now=2027-01-10T10%3A00%3A00%2B08%3A00", null, 200);
            assertThat(review.at("/nextCard/entry/text").asText()).isEqualTo("apple");
            assertThat(review.at("/nextCard").hasNonNull("transcription")).isFalse();
        }
    }

    @Test
    void halfWrittenUpdateKeepsThePreviousContent() {
        try (ConfigurableApplicationContext service = start()) {
            JdbcTemplate jdbc = service.getBean(JdbcTemplate.class);
            jdbc.update("UPDATE " + TRANSCRIPTIONS + " SET reading = '舊標音' WHERE match_key = 'apple'");
            jdbc.update("UPDATE " + RELEASES + " SET imported_release = 'old' WHERE language = 'en'");
            List<Map<String, Object>> before = rows(jdbc);

            FailingWrite.FAILED.set(0);
            try (ConfigurableApplicationContext failing = start(FailingWrite.class)) {
                assertThat(failing.isRunning()).isTrue();
            }

            assertThat(FailingWrite.FAILED).hasValue(1);
            assertThat(rows(jdbc)).isEqualTo(before);
            assertThat(releases(jdbc)).containsExactly("old");
        }
    }

    @Test
    void failedFirstWriteLeavesNothingAndTheNextStartRetries() {
        try (ConfigurableApplicationContext service = start()) {
            JdbcTemplate jdbc = service.getBean(JdbcTemplate.class);
            clear(jdbc);

            FailingWrite.FAILED.set(0);
            try (ConfigurableApplicationContext failing = start(FailingWrite.class)) {
                assertThat(failing.isRunning()).isTrue();
            }
            assertThat(FailingWrite.FAILED).hasValue(1);
            assertThat(rows(jdbc)).isEmpty();
            assertThat(releases(jdbc)).isEmpty();

            try (ConfigurableApplicationContext next = start()) {
                assertThat(rows(jdbc)).isNotEmpty();
                assertThat(releases(jdbc)).singleElement().asString().startsWith("kk-2:");
            }
        }
    }

    @Test
    void twoServicesWritingForTheFirstTimeProduceOneCopy() throws Exception {
        try (ConfigurableApplicationContext service = start()) {
            JdbcTemplate jdbc = service.getBean(JdbcTemplate.class);
            List<Map<String, Object>> expected = rows(jdbc);
            List<String> release = releases(jdbc);
            clear(jdbc);
            SimultaneousWrite.BOTH_UPDATING.reset();
            SimultaneousWrite.WRITTEN.set(0);
            SimultaneousWrite.FAILED.set(0);

            CompletableFuture<ConfigurableApplicationContext> first =
                    CompletableFuture.supplyAsync(() -> start(SimultaneousWrite.class));
            CompletableFuture<ConfigurableApplicationContext> second =
                    CompletableFuture.supplyAsync(() -> start(SimultaneousWrite.class));

            try (ConfigurableApplicationContext one = first.get(3, TimeUnit.MINUTES);
                    ConfigurableApplicationContext two = second.get(3, TimeUnit.MINUTES)) {
                assertThat(one.isRunning()).isTrue();
                assertThat(two.isRunning()).isTrue();
            }
            assertThat(SimultaneousWrite.FAILED).hasValue(0);
            assertThat(SimultaneousWrite.WRITTEN).hasValue(1);
            assertThat(rows(jdbc)).isNotEmpty().isEqualTo(expected);
            assertThat(releases(jdbc)).isEqualTo(release);
        }
    }

    private static ConfigurableApplicationContext start(Class<?>... replacements) {
        Class<?>[] sources = new Class<?>[replacements.length + 1];
        sources[0] = LinguaFlowApplication.class;
        System.arraycopy(replacements, 0, sources, 1, replacements.length);
        return new SpringApplicationBuilder(sources)
                .profiles("test")
                .initializers(context -> context.getBeanFactory()
                        .registerSingleton("productClassesOnly", new ProductClassesOnly()))
                .run("--server.port=0");
    }

    private static void clear(JdbcTemplate jdbc) {
        jdbc.update("DELETE FROM " + TRANSCRIPTIONS);
        jdbc.update("DELETE FROM " + RELEASES);
    }

    private static List<Map<String, Object>> rows(JdbcTemplate jdbc) {
        return jdbc.queryForList("SELECT * FROM " + TRANSCRIPTIONS + " ORDER BY language, match_key, position");
    }

    private static List<String> releases(JdbcTemplate jdbc) {
        return jdbc.queryForList("SELECT imported_release FROM " + RELEASES, String.class);
    }

    private static class Api {

        private final HttpClient client = HttpClient.newHttpClient();
        private final ObjectMapper json = new ObjectMapper();
        private final String origin;

        Api(ConfigurableApplicationContext service) {
            origin = "http://127.0.0.1:" + service.getEnvironment().getProperty("local.server.port");
        }

        JsonNode send(String method, String path, Object body, int status) throws IOException, InterruptedException {
            HttpRequest request = HttpRequest.newBuilder(URI.create(origin + path))
                    .timeout(Duration.ofSeconds(20))
                    .header("Origin", origin)
                    .header("Content-Type", "application/json")
                    .method(method, body == null ? BodyPublishers.noBody()
                            : BodyPublishers.ofString(json.writeValueAsString(body)))
                    .build();
            HttpResponse<String> response = client.send(request, BodyHandlers.ofString());
            assertThat(response.statusCode()).as(method + " " + path + " " + response.body()).isEqualTo(status);
            return json.readTree(response.body());
        }
    }
}
